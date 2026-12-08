import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { api } from '../lib/api';
interface User { id: number; email: string; role: 'admin' }
interface AuthValue {
  user: User | null; loading: boolean; error: string; login: (email:string,password:string)=>Promise<void>; signOut: ()=>Promise<void>; retry: ()=>Promise<void>;
}
const AuthContext = createContext<AuthValue>({user:null,loading:true,error:'',login:async()=>{},signOut:async()=>{},retry:async()=>{}});
export function AuthProvider({children}:{children:ReactNode}) {
  const [user,setUser]=useState<User|null>(null);
  const [loading,setLoading]=useState(true);
  const [error,setError]=useState('');
  const retry=useCallback(async()=>{
    setLoading(true);setError('');
    try {const data=await api.get<{user:User|null}>('/api/auth/session');setUser(data.user?.role==='admin'?data.user:null);}
    catch(err){setUser(null);setError(err instanceof Error?err.message:'Gagal memeriksa sesi.');}
    finally{setLoading(false);}
  },[]);
  useEffect(()=>{const timer=window.setTimeout(()=>void retry(),0);return()=>window.clearTimeout(timer);},[retry]);
  useEffect(()=>{const expire=()=>{setUser(null);setError('Sesi berakhir. Silakan masuk kembali.');};window.addEventListener('portfolio:unauthorized',expire);return()=>window.removeEventListener('portfolio:unauthorized',expire);},[]);
  const login=async(email:string,password:string)=>{
    const data=await api.post<{user:User}>('/api/auth/login',{email,password});
    if(data.user?.role!=='admin')throw new Error('Akun tidak diizinkan.');setError('');setUser(data.user);
  };
  const signOut=async()=>{await api.post('/api/auth/logout',{});setUser(null);setError('');};
  return <AuthContext.Provider value={{user,loading,error,login,signOut,retry}}>{children}</AuthContext.Provider>;
}
// eslint-disable-next-line react-refresh/only-export-components
export const useAuth=()=>useContext(AuthContext);
