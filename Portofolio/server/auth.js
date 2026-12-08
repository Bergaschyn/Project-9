import { Router } from 'express';
import { createHash } from 'node:crypto';
import { OAuth2Client } from 'google-auth-library';
import { db, transaction } from './db.js';
import { google, googleEnabled } from './config.js';
import { HttpError, objectBody } from './fields.js';
import { passwordValid, verifyPassword, hashPassword } from './password.js';
import { cookie, cookieOptions, randomToken, digest, createSession, currentUser, endSession, rateLimit } from './security.js';
export const auth = Router();
const oauth = new OAuth2Client();
const stateCookie = 'portfolio_oauth';
const stateOptions = {...cookieOptions, path:'/api/auth/google'};
const dummyHash = await hashPassword(randomToken());
auth.get('/config', (_req,res) => res.json({googleEnabled}));
auth.get('/session', async (req,res) => res.json({user:await currentUser(req)}));
auth.post('/login',rateLimit('login-ip',10,900),rateLimit('login-email',20,900,req => String(req.body?.email || '').trim().toLowerCase().slice(0,254)),async (req,res) => {
  const {email,password} = objectBody(req.body);
  if (typeof email !== 'string' || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) || !passwordValid(password)) throw new HttpError(400,'Email atau format password tidak valid.');
  const [rows] = await db.execute("SELECT id,email,role,password_hash FROM admins WHERE email=? AND active=1 AND role='admin'",[email.trim().toLowerCase()]);
  const user = rows[0];
  const valid = await verifyPassword(password,user?.password_hash || dummyHash);
  if (!user || !valid) throw new HttpError(401,'Email atau password salah.');
  await createSession(req,res,user.id);
  res.json({user:{id:user.id,email:user.email,role:user.role}});
});
auth.post('/logout',async (req,res) => {await endSession(req,res);res.json({ok:true});});
auth.get('/google/start',rateLimit('oauth-start',15,900),async (_req,res) => {
  if (!googleEnabled) return res.redirect('/admin?authError=google_disabled');
  const state=randomToken(), nonce=randomToken(), verifier=randomToken();
  await db.execute('INSERT INTO oauth_states(state_hash,nonce,verifier,expires_at) VALUES(?,?,?,UTC_TIMESTAMP()+INTERVAL 10 MINUTE)',[digest(state),nonce,verifier]);
  res.cookie(stateCookie,state,{...stateOptions,maxAge:600000});
  const params=new URLSearchParams({client_id:google.clientId,redirect_uri:google.redirectUri,response_type:'code',scope:'openid email',state,nonce,code_challenge:createHash('sha256').update(verifier).digest('base64url'),code_challenge_method:'S256',prompt:'select_account',login_hint:google.adminEmail});
  res.redirect(`https://accounts.google.com/o/oauth2/v2/auth?${params}`);
});
auth.get('/google/callback',rateLimit('oauth-callback',20,900),async (req,res) => {
  const stored=cookie(req,stateCookie); res.clearCookie(stateCookie,stateOptions);
  try {
    if (!googleEnabled || !stored || req.query.state !== stored || typeof req.query.code !== 'string') throw new Error('Invalid OAuth state.');
    const record=await transaction(async conn => {
      const [rows]=await conn.execute('SELECT nonce,verifier FROM oauth_states WHERE state_hash=? AND expires_at>UTC_TIMESTAMP() FOR UPDATE',[digest(stored)]);
      await conn.execute('DELETE FROM oauth_states WHERE state_hash=?',[digest(stored)]);return rows[0];
    });
    if (!record) throw new Error('State expired.');
    const response=await fetch('https://oauth2.googleapis.com/token',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams({code:req.query.code,client_id:google.clientId,client_secret:google.clientSecret,redirect_uri:google.redirectUri,grant_type:'authorization_code',code_verifier:record.verifier}),signal:AbortSignal.timeout(15000)});
    if (!response.ok) throw new Error('OAuth exchange failed.');
    const tokens=await response.json();
    const ticket=await oauth.verifyIdToken({idToken:tokens.id_token,audience:google.clientId});
    const p=ticket.getPayload();
    if (!p || p.nonce!==record.nonce || p.email_verified!==true || p.email?.toLowerCase()!==google.adminEmail || typeof p.sub!=='string') throw new Error('Google account not allowed.');
    // Google is authoritative for Gmail and managed Workspace email only.
    if (!p.email.toLowerCase().endsWith('@gmail.com') && !p.hd) throw new Error('Use Gmail or managed Workspace account.');
    const user=await transaction(async conn => {
      const [rows]=await conn.execute("SELECT id,google_sub FROM admins WHERE email=? AND role='admin' AND active=1 FOR UPDATE",[google.adminEmail]);
      const admin=rows[0];
      if (!admin || (admin.google_sub && admin.google_sub!==p.sub)) throw new Error('Admin not allowed.');
      if (!admin.google_sub) await conn.execute('UPDATE admins SET google_sub=? WHERE id=?',[p.sub,admin.id]);
      return admin;
    });
    await createSession(req,res,user.id);
    res.redirect('/admin');
  } catch { res.redirect('/admin?authError=google_failed'); }
});
