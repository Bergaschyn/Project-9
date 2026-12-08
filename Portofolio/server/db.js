import mysql from 'mysql2/promise';
import { readFileSync } from 'node:fs';
import { required } from './config.js';
const host = required('DB_HOST');
// Allow RSA key retrieval only for trusted local development, never for remote/production connections.
const localDevelopment = process.env.NODE_ENV === 'development' && host === '127.0.0.1';
const ssl = process.env.DB_SSL === 'true' ? {
  rejectUnauthorized: true,
  ...(process.env.DB_SSL_CA_FILE ? { ca: readFileSync(process.env.DB_SSL_CA_FILE) } : {}),
} : undefined;
export const db = mysql.createPool({
  host, port: Number(process.env.DB_PORT || 3306),
  user: required('DB_USER'), password: required('DB_PASSWORD'), database: required('DB_NAME'),
  charset: 'utf8mb4', timezone: 'Z', dateStrings: false,
  waitForConnections: true, connectionLimit: 8, queueLimit: 40, connectTimeout: 10000,
  ...(ssl ? { ssl } : localDevelopment ? { allowPublicKeyRetrieval: true } : {}),
});
db.on('connection', conn => { conn.query("SET time_zone = '+00:00'"); });
export async function transaction(work) {
  const conn = await db.getConnection();
  try { await conn.beginTransaction(); const result = await work(conn); await conn.commit(); return result; }
  catch (error) { await conn.rollback(); throw error; }
  finally { conn.release(); }
}

// Verify the schema before starting to serve requests.
export async function verifyDatabase() {
  await db.query('SELECT 1');
  for (const table of ['profile','projects','skills','experiences','education','organizations','certifications','messages','admins','admin_sessions','oauth_states','rate_limits']) {
    await db.query(`SELECT * FROM \`${table}\` LIMIT 0`);
  }
}
