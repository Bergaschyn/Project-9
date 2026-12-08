import { randomBytes, scrypt as rawScrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
const scrypt = promisify(rawScrypt);
const options = { N: 32768, r: 8, p: 3, maxmem: 64 * 1024 * 1024 };
export function passwordValid(password) { return typeof password === 'string' && password.length >= 12 && Buffer.byteLength(password) <= 256; }
export async function hashPassword(password) {
  if (!passwordValid(password)) throw new Error('Password minimal 12 karakter, maksimum 256 byte.');
  const salt = randomBytes(16).toString('hex');
  const key = await scrypt(password, salt, 64, options);
  return `scrypt$${salt}$${key.toString('hex')}`;
}
export async function verifyPassword(password, stored) {
  if (!passwordValid(password) || typeof stored !== 'string' || !/^scrypt\$[a-f0-9]{32}\$[a-f0-9]{128}$/.test(stored)) return false;
  const [,salt,hash] = stored.split('$');
  const key = await scrypt(password,salt,64,options);
  return timingSafeEqual(key,Buffer.from(hash,'hex'));
}
