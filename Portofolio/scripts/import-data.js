import { readFile } from 'node:fs/promises';
import { db,transaction } from '../server/db.js';
import { tables,fields,validateRecord,idValue } from '../server/fields.js';
import { insertRow,quote } from '../server/repository.js';
function oldArray(value){
  if(value==null)return [];
  if(Array.isArray(value))return value;
  if(typeof value==='object'&&Array.isArray(value.item))return value.item;
  if(typeof value==='string'){
    if(value.trim().startsWith('[')){const parsed=JSON.parse(value);if(!Array.isArray(parsed))throw new Error('Array lama tidak valid.');return parsed;}
    return value.split('\n');
  }
  throw new Error('Array lama tidak valid.');
}
function convert(table,row){
  const payload={};
  for(const [key,rule] of Object.entries(fields[table])){
    const value=row[key];
    if(rule.type==='list')payload[key]=oldArray(value);
    else if(rule.type==='boolean'){
      if(value==null)payload[key]=false;
      else if([true,1,'1','true'].includes(value))payload[key]=true;
      else if([false,0,'0','false'].includes(value))payload[key]=false;
      else throw new Error(`Boolean ${key} tidak valid.`);
    }else if(rule.type==='number')payload[key]=value==null?0:Number(value);
    else if(value==null)payload[key]=rule.nullable?null:'';
    else payload[key]=String(value);
  }
  const id=typeof row.id==='string'&&/^\d+$/.test(row.id)?Number(row.id):row.id;
  const data={id:table==='profile'?1:idValue(id),...validateRecord(table,payload)};
  for(const key of table==='messages'?['created_at']:table==='profile'?['updated_at']:[]){
    if(row[key]){const date=new Date(row[key]);if(!Number.isFinite(date.getTime()))throw new Error(`Tanggal ${key} tidak valid.`);data[key]=date;}
  }
  return data;
}
try{
  const path=process.argv[2];if(!path)throw new Error('Gunakan npm run db:import -- "backup/nama-file.json"');
  const backup=JSON.parse(await readFile(path,'utf8'));
  const converted={};
  for(const table of tables){
    if(!Array.isArray(backup[table]))throw new Error(`Tabel ${table} tidak ada/invalid.`);
    if(table==='profile'&&backup[table].length>1)throw new Error('Profile lebih dari satu baris. Pilih satu sebelum impor.');
    converted[table]=backup[table].map((row,i)=>{try{return convert(table,row);}catch(error){throw new Error(`${table} baris ${i+1}: ${error.message}`);}});
  }
  await transaction(async conn=>{
    // Jalankan hanya pada database baru, API harus berhenti.
    for(const table of tables){const [[r]]=await conn.query(`SELECT COUNT(*) AS n FROM ${quote(table)}`);if(Number(r.n)!==0)throw new Error(`${table} sudah berisi data. Impor dibatalkan; tidak menimpa data.`);}
    for(const table of tables){for(const row of converted[table])await insertRow(table,row,conn);const [[r]]=await conn.query(`SELECT COUNT(*) AS n FROM ${quote(table)}`);if(Number(r.n)!==converted[table].length)throw new Error(`Jumlah ${table} tidak cocok.`);console.log(`${table}: ${r.n} baris`);}
  });console.log('Impor berhasil dan jumlah baris cocok.');
}catch(error){console.error('Impor gagal:',error.message);process.exitCode=1;}finally{await db.end();}
