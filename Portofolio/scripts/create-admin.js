import { createInterface } from 'node:readline/promises';
import { Writable } from 'node:stream';
import { db,transaction } from '../server/db.js';
import { hashPassword } from '../server/password.js';
let muted=false;
const output=new Writable({write(chunk,_encoding,callback){if(!muted)process.stdout.write(chunk);callback();}});
const rl=createInterface({input:process.stdin,output,terminal:true});
async function hidden(label){process.stdout.write(label);muted=true;try{return await rl.question('');}finally{muted=false;process.stdout.write('\n');}}
try {
  if(!process.stdin.isTTY)throw new Error('Jalankan dari terminal interaktif.');
  const email=(await rl.question('Email admin: ')).trim().toLowerCase();
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||email.length>254)throw new Error('Email tidak valid.');
  const password=await hidden('Password (minimal 12 karakter): ');
  const confirm=await hidden('Ulangi password: ');
  if(password!==confirm)throw new Error('Password tidak sama.');
  const hash=await hashPassword(password);
  await transaction(async conn=>{
    const [rows]=await conn.execute('SELECT id FROM admins WHERE email=? FOR UPDATE',[email]);
    if(rows[0]){
      await conn.execute("UPDATE admins SET password_hash=?,role='admin',active=1 WHERE id=?",[hash,rows[0].id]);
      await conn.execute('DELETE FROM admin_sessions WHERE admin_id=?',[rows[0].id]);
    }else await conn.execute("INSERT INTO admins(email,password_hash,role) VALUES(?,?,'admin')",[email,hash]);
  });
  console.log('Admin siap. Sesi lama (jika ada) sudah dicabut.');
}catch(error){console.error(error.message);process.exitCode=1;}finally{rl.close();await db.end();}
