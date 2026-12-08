import express from 'express';
import { fileURLToPath } from 'node:url';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { db, transaction, verifyDatabase } from './db.js';
import { port, trustProxy, production, secure } from './config.js';
import { auth } from './auth.js';
import { requireAdmin, sameOrigin, rateLimit } from './security.js';
import { hasTable, HttpError, idValue, objectBody, validateRecord } from './fields.js';
import { readRows, insertRow, updateRow, deleteRow } from './repository.js';
const app=express();
app.disable('x-powered-by');
app.set('trust proxy',trustProxy);
app.use((_req,res,next)=>{
  res.set({'X-Content-Type-Options':'nosniff','X-Frame-Options':'DENY','Referrer-Policy':'strict-origin-when-cross-origin','Permissions-Policy':'camera=(), microphone=(), geolocation=()'});
  if (secure) res.set('Strict-Transport-Security','max-age=31536000');
  next();
});
app.use('/api',(_req,res,next)=>{res.set({'Cache-Control':'no-store','X-Robots-Tag':'noindex'});next();});
app.use('/admin',(_req,res,next)=>{res.set({'Cache-Control':'no-store','X-Robots-Tag':'noindex'});next();});
app.use('/api',express.json({limit:'128kb'}),sameOrigin);
app.use('/api/auth',auth);
app.get('/api/health',async (_req,res)=>{await db.query('SELECT 1');res.json({ok:true,database:'mysql'});});
app.post('/api/messages',rateLimit('contact',5,600),async (req,res)=>{
  const data=validateRecord('messages',req.body,{allowed:['name','email','subject','message']});
  await insertRow('messages',{...data,is_read:0});res.status(201).json({ok:true});
});
app.get('/api/messages',requireAdmin,async (_req,res)=>res.json(await readRows('messages')));
app.put('/api/messages',requireAdmin,async (req,res)=>{
  const body=objectBody(req.body);const data=validateRecord('messages',body,{allowed:['is_read'],partial:true});
  res.json(await updateRow('messages',idValue(body.id),data));
});
app.delete('/api/messages',requireAdmin,async(req,res)=>res.json(await deleteRow('messages',idValue(objectBody(req.body).id))));
app.get('/api/:table',async(req,res)=>{
  const table=req.params.table;if(!hasTable(table)||table==='messages')throw new HttpError(404,'Endpoint tidak ditemukan.');
  res.json(await readRows(table));
});
app.put('/api/profile',requireAdmin,async(req,res)=>{
  const body=objectBody(req.body);const data=validateRecord('profile',body);
  const row=await transaction(async conn=>{
    // Singleton id=1; ON DUPLICATE KEY UPDATE aman untuk request bersamaan.
    const keys=Object.keys(data);const q=k=>`\`${k}\``;
    await conn.execute(`INSERT INTO profile (id,${keys.map(q).join(',')}) VALUES (1,${keys.map(()=>'?').join(',')}) ON DUPLICATE KEY UPDATE ${keys.map(k=>`${q(k)}=?`).join(',')}`,[...Object.values(data),...Object.values(data)]);
    return readRows('profile',conn);
  });res.json(row);
});
app.post('/api/:table',requireAdmin,async(req,res)=>{
  const table=req.params.table;if(!hasTable(table)||['profile','messages'].includes(table))throw new HttpError(405,'Metode tidak diizinkan.');
  res.status(201).json(await insertRow(table,validateRecord(table,req.body)));
});
app.put('/api/:table',requireAdmin,async(req,res)=>{
  const table=req.params.table;if(!hasTable(table)||['profile','messages'].includes(table))throw new HttpError(405,'Metode tidak diizinkan.');
  const body=objectBody(req.body);res.json(await updateRow(table,idValue(body.id),validateRecord(table,body,{partial:true})));
});
app.delete('/api/:table',requireAdmin,async(req,res)=>{
  const table=req.params.table;if(!hasTable(table)||['profile','messages'].includes(table))throw new HttpError(405,'Metode tidak diizinkan.');
  res.json(await deleteRow(table,idValue(objectBody(req.body).id)));
});
app.use('/api',(_req,res)=>res.status(404).json({error:'Endpoint tidak ditemukan.'}));
const dist=fileURLToPath(new URL('../dist/',import.meta.url));
if (existsSync(resolve(dist,'index.html'))) {
  app.use(express.static(dist,{index:false,dotfiles:'deny'}));
  app.get('/{*splat}',(req,res)=>{
    if (req.path.split('/').pop()?.includes('.')) return res.sendStatus(404);
    res.set('Cache-Control','no-cache').sendFile(resolve(dist,'index.html'));
  });
} else if(production) throw new Error('Folder dist belum ada. Jalankan npm run build.');
app.use((_req,res)=>res.sendStatus(404));
app.use((err,_req,res,_next)=>{
  if (res.headersSent) return _next(err);
  if(err instanceof HttpError)return res.status(err.status).json({error:err.message});
  if(err.code==='ER_DUP_ENTRY')return res.status(409).json({error:'Data unik sudah digunakan, misalnya slug proyek.'});
  if(err.type==='entity.too.large')return res.status(413).json({error:'Data terlalu besar.'});
  if(err.type==='entity.parse.failed')return res.status(400).json({error:'JSON tidak valid.'});
  console.error('API error:',err.code||err.name||'Unknown');
  res.status(500).json({error:'Server bermasalah. Silakan coba lagi.'});
});
await verifyDatabase();
// Cegah tabel session/rate limit bertambah terus; server satu proses atau beberapa instance aman.
async function cleanup(){try{await db.query('DELETE FROM admin_sessions WHERE expires_at<=UTC_TIMESTAMP()');await db.query('DELETE FROM oauth_states WHERE expires_at<=UTC_TIMESTAMP()');await db.query('DELETE FROM rate_limits WHERE window_start < UNIX_TIMESTAMP()-86400');}catch(error){console.error('Cleanup:',error.code||error.name);}}
await cleanup();const timer=setInterval(cleanup,3600000);timer.unref();
const server=app.listen(port,process.env.HOST||'127.0.0.1',()=>console.log(`API siap di port ${port}`));
for(const signal of ['SIGTERM','SIGINT'])process.once(signal,()=>{clearInterval(timer);server.close(async()=>{await db.end();process.exit(0);});});
