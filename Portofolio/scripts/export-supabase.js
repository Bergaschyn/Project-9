// Hanya alat migrasi satu kali. Tidak mengimpor library Supabase.
import { mkdir,writeFile } from 'node:fs/promises';
import { tables } from '../server/fields.js';
const url=process.env.SUPABASE_URL, key=process.env.SUPABASE_SERVICE_ROLE_KEY;
try{
  if(!url||!key)throw new Error('Isi SUPABASE_URL dan SUPABASE_SERVICE_ROLE_KEY sementara di .env.');
  if(new URL(url).protocol!=='https:')throw new Error('SUPABASE_URL harus HTTPS.');
  const backup={};
  for(const table of tables){
    const rows=[];let total=null;
    for(let offset=0;;){
      const u=new URL(`/rest/v1/${table}`,url);u.searchParams.set('select','*');u.searchParams.set('order','id.asc');
      const res=await fetch(u,{headers:{apikey:key,Authorization:`Bearer ${key}`,Prefer:'count=exact',Range:`${offset}-${offset+499}`,'Range-Unit':'items'},signal:AbortSignal.timeout(30000)});
      if(!res.ok)throw new Error(`Ekspor ${table} gagal (HTTP ${res.status}).`);
      const page=await res.json();const range=res.headers.get('content-range');const count=Number(range?.split('/').pop());
      if(!Array.isArray(page)||!range||!Number.isSafeInteger(count))throw new Error(`Jumlah ${table} tidak dapat diverifikasi.`);
      if(total!==null&&total!==count)throw new Error(`Data ${table} berubah selama ekspor; hentikan perubahan data dan ulangi.`);
      total=count;rows.push(...page);offset+=page.length;
      if(offset===total)break;if(!page.length||offset>total)throw new Error(`Ekspor ${table} tidak lengkap.`);
    }
    if(new Set(rows.map(r=>r.id)).size!==rows.length)throw new Error(`ID duplikat saat ekspor ${table}.`);
    backup[table]=rows;console.log(`${table}: ${rows.length} baris`);
  }
  await mkdir('backup',{recursive:true});const file=`backup/supabase-${new Date().toISOString().replace(/[:.]/g,'-')}.json`;
  await writeFile(file,JSON.stringify(backup,null,2),{flag:'wx',mode:0o600});console.log(`Backup tersimpan di ${file}`);
}catch(error){console.error(error.message);process.exitCode=1;}
