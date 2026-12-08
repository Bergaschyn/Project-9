-- UBAH password di bawah sebelum menjalankan. Jalankan sebagai root/DB admin.
-- Jika user sudah ada, gunakan ALTER USER dengan password yang sama seperti .env.
CREATE USER 'portfolio_app'@'localhost' IDENTIFIED BY 'GANTI_PASSWORD_DATABASE_YANG_KUAT';
GRANT SELECT, INSERT, UPDATE, DELETE ON portfolio_db.* TO 'portfolio_app'@'localhost';
-- Server MySQL yang resolve TCP ke 127.0.0.1 mungkin membutuhkan account host berikut.
CREATE USER 'portfolio_app'@'127.0.0.1' IDENTIFIED BY 'GANTI_PASSWORD_DATABASE_YANG_KUAT';
GRANT SELECT, INSERT, UPDATE, DELETE ON portfolio_db.* TO 'portfolio_app'@'127.0.0.1';
