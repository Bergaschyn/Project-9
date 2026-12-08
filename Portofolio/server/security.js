import { randomBytes, createHash } from 'node:crypto';
import { db } from './db.js';
import { origin, secure } from './config.js';
import { HttpError } from './fields.js';
export const randomToken = () => randomBytes(32).toString('base64url');
export const digest = value => createHash('sha256').update(value).digest('hex');
const name = secure ? '__Host-portfolio_session' : 'portfolio_session';
export const cookieOptions = { httpOnly:true, secure, sameSite:'lax', path:'/' };
export function cookie(req,key) {
  for (const part of (req.headers.cookie || '').split(';')) {
    const [k,...rest] = part.trim().split('=');
    if (k === key) { const v = rest.join('='); return /^[A-Za-z0-9_-]{43}$/.test(v) ? v : null; }
  }
  return null;
}
export function sameOrigin(req,res,next) {
  if (['GET','HEAD','OPTIONS'].includes(req.method)) return next();
  if (req.get('Origin') !== origin || !req.is('application/json')) return next(new HttpError(403,'Origin atau Content-Type tidak diizinkan.'));
  next();
}
export async function currentUser(req) {
  const token = cookie(req,name);
  if (!token) return null;
  const [rows] = await db.execute(`SELECT a.id,a.email,a.role FROM admin_sessions s JOIN admins a ON a.id=s.admin_id WHERE s.token_hash=? AND s.expires_at>UTC_TIMESTAMP() AND a.role='admin' AND a.active=1`,[digest(token)]);
  return rows[0] || null;
}
export async function requireAdmin(req,res,next) {
  const user = await currentUser(req);
  if (!user) throw new HttpError(401,'Sesi tidak valid. Silakan masuk kembali.');
  req.admin = user;
  next();
}
export async function endSession(req,res) {
  const old = cookie(req,name);
  if (old) await db.execute('DELETE FROM admin_sessions WHERE token_hash=?',[digest(old)]);
  res.clearCookie(name,cookieOptions);
}
export async function createSession(req,res,adminId) {
  await endSession(req,res);
  const token = randomToken();
  await db.execute('INSERT INTO admin_sessions(token_hash,admin_id,expires_at) VALUES(?,?,UTC_TIMESTAMP()+INTERVAL 8 HOUR)',[digest(token),adminId]);
  res.cookie(name,token,{...cookieOptions,maxAge:8*60*60*1000});
}
export function rateLimit(scope,max,seconds,key = req => req.ip || 'unknown') {
  return async (req,res,next) => {
    const bucket = Math.floor(Date.now()/1000/seconds)*seconds;
    const k = digest(`${scope}:${key(req)}`);
    await db.execute('INSERT INTO rate_limits(bucket_key,window_start,hits) VALUES(?,?,1) ON DUPLICATE KEY UPDATE hits=hits+1',[k,bucket]);
    const [rows] = await db.execute('SELECT hits FROM rate_limits WHERE bucket_key=? AND window_start=?',[k,bucket]);
    if (rows[0].hits > max) { res.set('Retry-After',String(bucket+seconds-Math.floor(Date.now()/1000))); throw new HttpError(429,'Terlalu banyak permintaan. Coba lagi nanti.'); }
    next();
  };
}
