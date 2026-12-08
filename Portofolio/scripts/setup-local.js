// Interactive first-run setup for local MySQL 8.4. Never overwrites .env or existing admin accounts.
import mysql from 'mysql2/promise';
import { randomBytes } from 'node:crypto';
import { createInterface } from 'node:readline/promises';
import { Writable } from 'node:stream';
import { readFile, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { hashPassword, passwordValid } from '../server/password.js';

if (existsSync('.env')) {
  console.log('.env sudah tersedia. Setup tidak akan menimpanya.');
  process.exit(0);
}
if (!process.stdin.isTTY) throw new Error('Jalankan setup dari terminal interaktif.');
let muted = false;
const output = new Writable({write(chunk, _encoding, done) { if (!muted) process.stdout.write(chunk); done(); }});
const rl = createInterface({input: process.stdin, output, terminal: true});
async function hidden(label) {
  process.stdout.write(label); muted = true;
  try { return await rl.question(''); } finally { muted = false; process.stdout.write('\n'); }
}
let root, app;
const created = [];
let adminId = null;
let envWritten = false;
try {
  console.log('\nSetup MySQL lokal — pastikan service MySQL 8.4 sudah berjalan.');
  const rawPort = (await rl.question('Port MySQL [3306]: ')).trim();
  const port = Number(rawPort || 3306);
  if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error('Port MySQL tidak valid.');
  const rootUser = (await rl.question('User administrator MySQL [root]: ')).trim() || 'root';
  const rootPassword = await hidden('Password administrator MySQL: ');
  // Local setup only: both connections are pinned to IPv4 loopback.
  root = await mysql.createConnection({host:'127.0.0.1',port,allowPublicKeyRetrieval:true,user:rootUser,password:rootPassword,connectTimeout:10000,charset:'utf8mb4'});
  const [[version]] = await root.query('SELECT VERSION() AS version');
  if (!/^8\./.test(version.version) || /MariaDB/i.test(version.version)) throw new Error('Setup otomatis memerlukan MySQL 8.x. Gunakan MySQL 8.4 LTS.');
  const schema = await readFile(new URL('../database/schema.sql',import.meta.url),'utf8');
  // Schema is a trusted bundled SQL file. Only additive CREATE IF NOT EXISTS statements.
  for (const statement of schema.replace(/^\s*--.*$/gm,'').split(';').map(s=>s.trim()).filter(Boolean)) await root.query(statement);
  console.log('Struktur database portfolio_db siap. Data lama tidak dihapus.');
  const email = (await rl.question('Email admin website: ')).trim().toLowerCase();
  if (email.length>254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error('Email admin tidak valid.');
  const [[existing]] = await root.execute('SELECT id FROM admins WHERE email=?',[email]);
  if (existing) throw new Error('Email admin sudah ada. Gunakan konfigurasi .env lama atau pilih email admin lain.');
  const password = await hidden('Password admin website (min. 12 karakter): ');
  const confirm = await hidden('Ulangi password admin website: ');
  if (password!==confirm || !passwordValid(password)) throw new Error('Password tidak sama atau panjang tidak valid.');
  const hash = await hashPassword(password);
  const dbUser = `portfolio_${randomBytes(6).toString('hex')}`;
  const dbPassword = randomBytes(32).toString('hex');
  for (const host of ['localhost','127.0.0.1']) {
    const account = `${root.escape(dbUser)}@${root.escape(host)}`;
    await root.query(`CREATE USER ${account} IDENTIFIED BY ${root.escape(dbPassword)}`);
    created.push(account);
    await root.query(`GRANT SELECT, INSERT, UPDATE, DELETE ON portfolio_db.* TO ${account}`);
  }
  app = await mysql.createConnection({host:'127.0.0.1',port,allowPublicKeyRetrieval:true,user:dbUser,password:dbPassword,database:'portfolio_db',connectTimeout:10000});
  const [result] = await app.execute("INSERT INTO admins(email,password_hash,role) VALUES(?,?,'admin')",[email,hash]);
  adminId = result.insertId;
  const env = [
    'NODE_ENV=development','PORT=3001','APP_ORIGIN=http://localhost:5173','HOST=127.0.0.1',
    'DB_HOST=127.0.0.1',`DB_PORT=${port}`,'DB_NAME=portfolio_db',`DB_USER=${dbUser}`,`DB_PASSWORD=${dbPassword}`,
    'DB_SSL=false','DB_SSL_CA_FILE=','TRUST_PROXY_HOPS=0','GOOGLE_CLIENT_ID=','GOOGLE_CLIENT_SECRET=','GOOGLE_ADMIN_EMAIL=',
    'SUPABASE_URL=','SUPABASE_SERVICE_ROLE_KEY=','',
  ].join('\n');
  await writeFile('.env',env,{flag:'wx',mode:0o600});
  envWritten = true;
  console.log('Setup berhasil. .env dibuat, akun MySQL terbatas dan admin website siap.');
  console.log('Data portofolio lama tidak otomatis tersedia; gunakan backup Supabase atau isi melalui dashboard.');
} catch (error) {
  console.error('Setup gagal:',error.code || error.message);
  if (!envWritten && root) {
    if (adminId!==null) await root.execute('DELETE FROM admins WHERE id=?',[adminId]).catch(()=>{});
    for (const account of created) await root.query(`DROP USER IF EXISTS ${account}`).catch(()=>{});
  }
  process.exitCode = 1;
} finally {
  rl.close();
  if (app) await app.end().catch(()=>{});
  if (root) await root.end().catch(()=>{});
}
