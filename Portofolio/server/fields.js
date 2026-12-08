export class HttpError extends Error {
  constructor(status, message) { super(message); this.status = status; }
}
const text = (max = 255, min = 0) => ({ type: 'text', max, min });
const list = { type: 'list' };
const bool = { type: 'boolean' };
const order = { type: 'number', min: -1000000, max: 1000000 };
const url = (relative = false, nullable = false) => ({ type: 'url', relative, nullable });
const email = { type: 'email', max: 254 };
export const fields = Object.freeze({
  profile: { full_name: text(200, 1), tagline: text(500), roles: text(500), status_label: text(255), availability: bool, location: text(255), phone: {type:'phone'}, email, github: url(), linkedin: url(), summary: text(20000), strengths: list, focus_areas: list, cv_url: url(true) },
  skills: { category: { type: 'enum', values: ['technical', 'professional'] }, name: text(200, 1), level: {type:'number',min:0,max:100}, note: text(2000), sort_order: order },
  experiences: { company: text(255, 1), role: text(255, 1), employment_type: text(), location: text(), start_date: text(100), end_date: text(100), is_current: bool, summary: text(20000), highlights: list, sort_order: order },
  projects: { slug: {type:'slug'}, title: text(255,1), subtitle: text(500), category: text(), client: text(), role: text(), year: text(100), description: text(20000), tech: list, features: list, image_url: url(true), demo_url: url(false,true), repo_url: url(false,true), featured: bool, sort_order: order },
  education: { institution: text(255,1), degree: text(255,1), major: text(), start_date: text(100), end_date: text(100), is_current: bool, description: text(20000), sort_order: order },
  organizations: { name: text(255,1), role: text(255,1), focus: text(), period: text(), description: text(20000), sort_order: order },
  certifications: { title: text(255,1), issuer: text(255,1), issue_date: text(100), credential_id: text(), description: text(20000), sort_order: order },
  messages: { name: text(150,2), email: {...email, required:true}, subject: text(200,3), message: text(5000,10), is_read: bool },
});
export const tables = Object.keys(fields);
export const hasTable = (table) => Object.hasOwn(fields, table);
export function idValue(value) {
  if (typeof value !== 'number' || !Number.isSafeInteger(value) || value < 1 || value > 2147483647) throw new HttpError(400, 'ID tidak valid.');
  return value;
}
export function objectBody(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Body JSON harus berupa objek.');
  return body;
}
export function validateValue(key, rule, value) {
  const invalid = () => { throw new HttpError(400, `Kolom ${key} tidak valid.`); };
  if (value == null && rule.nullable) return null;
  switch (rule.type) {
    case 'boolean': if (typeof value !== 'boolean') invalid(); return value ? 1 : 0;
    case 'number': if (typeof value !== 'number' || !Number.isInteger(value) || value < rule.min || value > rule.max) invalid(); return value;
    case 'list': {
      if (!Array.isArray(value) || value.length > 100 || value.some(v => typeof v !== 'string' || v.length > 2000)) invalid();
      return JSON.stringify(value.map(v => v.trim()).filter(Boolean));
    }
    case 'enum': if (!rule.values.includes(value)) invalid(); return value;
  }
  if (typeof value !== 'string') invalid();
  const s = value.trim();
  if (s.includes('\0')) invalid();
  switch (rule.type) {
    case 'text': if (s.length < rule.min || s.length > rule.max) invalid(); return s;
    case 'email': if (s.length > rule.max || ((s || rule.required) && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s)) || /[\r\n?&#]/.test(s)) invalid(); return s.toLowerCase();
    case 'phone': if (s.length > 80 || (s && (!/^[+\d][\d\s().-]*$/.test(s) || !/\d/.test(s)))) invalid(); return s;
    case 'slug': if (s.length > 180 || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(s)) invalid(); return s;
    case 'url': {
      if (!s) return rule.nullable ? null : '';
      if (s.length > 2048 || /[\s\\]/.test(s)) invalid();
      if (rule.relative && /^\/(?!\/)/.test(s)) return s;
      let u; try { u = new URL(s); } catch { invalid(); }
      if (!['https:', 'http:'].includes(u.protocol) || u.username || u.password) invalid();
      return s;
    }
    default: return invalid();
  }
}
export function validateRecord(table, body, { partial = false, allowed = Object.keys(fields[table]) } = {}) {
  objectBody(body);
  for (const key of Object.keys(body)) if (!allowed.includes(key) && key !== 'id') throw new HttpError(400, `Kolom ${key} tidak diizinkan.`);
  const data = {};
  for (const key of allowed) {
    if (partial && !Object.hasOwn(body,key)) continue;
    const rule = fields[table][key];
    let value = body[key];
    if (value === undefined) value = rule.type === 'boolean' ? false : rule.type === 'number' ? 0 : rule.type === 'list' ? [] : '';
    data[key] = validateValue(key, rule, value);
  }
  if (!Object.keys(data).length) throw new HttpError(400, 'Tidak ada data yang diubah.');
  return data;
}
export function normalizeRow(table, row) {
  if (!row) return null;
  const out = {...row};
  for (const [key,rule] of Object.entries(fields[table])) {
    if (rule.type === 'boolean') out[key] = Boolean(out[key]);
    if (rule.type === 'list') {
      const value = typeof out[key] === 'string' ? JSON.parse(out[key]) : out[key];
      if (!Array.isArray(value) || value.some(v => typeof v !== 'string')) throw new Error('Data JSON database tidak valid.');
      out[key] = value;
    }
  }
  return out;
}
