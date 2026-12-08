import { db, verifyDatabase } from '../server/db.js';
try {
  await verifyDatabase();
  const [[admins]] = await db.query("SELECT COUNT(*) AS total FROM admins WHERE role='admin' AND active=1");
  if (!Number(admins.total)) throw new Error('Belum ada admin aktif. Jalankan npm run admin:create.');
  console.log('MySQL siap; 12 tabel tersedia dan admin aktif ditemukan.');
} catch (error) {
  console.error('Pemeriksaan database gagal:',error.code||error.message);
  process.exitCode=1;
} finally { await db.end(); }
