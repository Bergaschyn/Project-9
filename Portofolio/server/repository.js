import { db } from './db.js';
import { fields, hasTable, normalizeRow, HttpError, idValue } from './fields.js';
export const quote = name => `\`${name}\``; // hanya identifier dari whitelist, bukan input pengguna
function check(table, data) {
  if (!hasTable(table)) throw new HttpError(404, 'Endpoint tidak ditemukan.');
  if (data && Object.keys(data).some(k => !Object.hasOwn(fields[table], k) && !['id','created_at','updated_at'].includes(k))) throw new Error('Invalid column.');
}
export async function readRows(table, conn = db) {
  check(table);
  const order = table === 'profile' ? 'id ASC LIMIT 1' : table === 'messages' ? 'created_at DESC, id DESC' : 'sort_order ASC, id ASC';
  const [rows] = await conn.query(`SELECT * FROM ${quote(table)} ORDER BY ${order}`);
  return table === 'profile' ? normalizeRow(table, rows[0]) : rows.map(row => normalizeRow(table,row));
}
export async function readOne(table, id, conn = db) {
  check(table); idValue(id);
  const [rows] = await conn.execute(`SELECT * FROM ${quote(table)} WHERE id = ?`, [id]);
  return normalizeRow(table, rows[0]);
}
export async function insertRow(table, data, conn = db) {
  check(table,data);
  const keys = Object.keys(data);
  const [result] = await conn.execute(`INSERT INTO ${quote(table)} (${keys.map(quote).join(', ')}) VALUES (${keys.map(() => '?').join(', ')})`, Object.values(data));
  return readOne(table, data.id ?? result.insertId, conn);
}
export async function updateRow(table, id, data, conn = db) {
  check(table,data); idValue(id);
  await conn.execute(`UPDATE ${quote(table)} SET ${Object.keys(data).map(k => `${quote(k)} = ?`).join(', ')} WHERE id = ?`, [...Object.values(data),id]);
  const row = await readOne(table,id,conn);
  if (!row) throw new HttpError(404,'Data tidak ditemukan.');
  return row;
}
export async function deleteRow(table,id,conn = db) {
  check(table); idValue(id);
  const [result] = await conn.execute(`DELETE FROM ${quote(table)} WHERE id = ?`,[id]);
  if (!result.affectedRows) throw new HttpError(404,'Data tidak ditemukan.');
  return {ok:true};
}
