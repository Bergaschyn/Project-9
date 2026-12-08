export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {super(message);this.name='ApiError';this.status=status;}
}
const strings: Record<string,string[]> = {
  profile:['full_name','tagline','roles','status_label','location','phone','email','github','linkedin','summary','cv_url','updated_at'],
  skills:['category','name','note'],experiences:['company','role','employment_type','location','start_date','end_date','summary'],
  projects:['slug','title','subtitle','category','client','role','year','description','image_url'],education:['institution','degree','major','start_date','end_date','description'],
  organizations:['name','role','focus','period','description'],certifications:['title','issuer','issue_date','credential_id','description'],messages:['name','email','subject','message','created_at'],
};
const arrays: Record<string,string[]>={profile:['strengths','focus_areas'],projects:['tech','features'],experiences:['highlights']};
const booleans: Record<string,string[]>={profile:['availability'],projects:['featured'],experiences:['is_current'],education:['is_current'],messages:['is_read']};
function validRow(table:string,value:unknown):boolean {
  if(!value||typeof value!=='object'||Array.isArray(value))return false;
  const r=value as Record<string,unknown>;
  return Number.isSafeInteger(r.id)&&strings[table].every(k=>typeof r[k]==='string')&&
    (arrays[table]||[]).every(k=>Array.isArray(r[k])&&(r[k] as unknown[]).every(v=>typeof v==='string'))&&
    (booleans[table]||[]).every(k=>typeof r[k]==='boolean')&&
    (['profile','messages'].includes(table)||Number.isInteger(r.sort_order))&&
    (table!=='skills'||(typeof r.level==='number'&&r.level>=0&&r.level<=100&&['technical','professional'].includes(String(r.category))))&&
    (table!=='projects'||['demo_url','repo_url'].every(k=>r[k]===null||typeof r[k]==='string'));
}
function checkResponse(path:string, method:string, data:unknown){
  const table=path.split('/')[2];
  if(method==='GET'&&Object.hasOwn(strings,table)){
    const valid=table==='profile'?data===null||validRow(table,data):Array.isArray(data)&&data.every(r=>validRow(table,r));
    if(!valid)throw new ApiError('Format data server tidak sesuai.',502);
  }
}
async function request<T>(path:string,init?:RequestInit):Promise<T>{
  let res:Response;
  try{res=await fetch(path,{...init,credentials:'same-origin',signal:init?.signal??AbortSignal.timeout(20000),headers:{'Content-Type':'application/json',...((init?.headers as Record<string,string>)||{})}});}
  catch{throw new ApiError('Tidak dapat terhubung ke server. Periksa koneksi.',0);}
  if(!res.headers.get('content-type')?.includes('application/json'))throw new ApiError(`Respons server bukan JSON (HTTP ${res.status}). Periksa API/proxy.`,res.status);
  let payload:unknown;try{payload=await res.json();}catch{throw new ApiError('Respons JSON tidak valid.',502);}
  if(!res.ok){
    if(res.status===401&&path!=='/api/auth/login')window.dispatchEvent(new Event('portfolio:unauthorized'));
    const message=payload&&typeof payload==='object'&&'error' in payload?String(payload.error):`Permintaan gagal (${res.status})`;
    throw new ApiError(message,res.status);
  }
  checkResponse(path,init?.method||'GET',payload);
  return payload as T;
}
export const api={get:<T,>(path:string,init?:RequestInit)=>request<T>(path,init),post:<T,>(path:string,body:unknown,init?:RequestInit)=>request<T>(path,{...init,method:'POST',body:JSON.stringify(body)}),put:<T,>(path:string,body:unknown,init?:RequestInit)=>request<T>(path,{...init,method:'PUT',body:JSON.stringify(body)}),del:<T,>(path:string,body:unknown,init?:RequestInit)=>request<T>(path,{...init,method:'DELETE',body:JSON.stringify(body)})};
