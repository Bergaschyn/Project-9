export function required(name) {
  const value = process.env[name];
  if (!value) throw new Error(`Environment ${name} belum diisi.`);
  return value;
}
export const origin = required('APP_ORIGIN');
const url = new URL(origin);
if (url.origin !== origin || !['http:', 'https:'].includes(url.protocol)) {
  throw new Error('APP_ORIGIN harus berupa origin tanpa slash akhir.');
}
export const production = process.env.NODE_ENV === 'production';
export const secure = url.protocol === 'https:';
if (production && !secure && !['localhost', '127.0.0.1'].includes(url.hostname)) {
  throw new Error('Production wajib HTTPS.');
}
export const port = Number(process.env.PORT || 3001);
export const trustProxy = Number(process.env.TRUST_PROXY_HOPS || 0);
if (!Number.isInteger(trustProxy) || trustProxy < 0 || trustProxy > 3) throw new Error('TRUST_PROXY_HOPS tidak valid.');
export const google = {
  clientId: process.env.GOOGLE_CLIENT_ID,
  clientSecret: process.env.GOOGLE_CLIENT_SECRET,
  adminEmail: process.env.GOOGLE_ADMIN_EMAIL?.trim().toLowerCase(),
  redirectUri: `${origin}/api/auth/google/callback`,
};
export const googleEnabled = Boolean(google.clientId && google.clientSecret && google.adminEmail);
