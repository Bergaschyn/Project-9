import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { api } from '../lib/api';
import type { Certification,Education,Experience,Organization,Profile,Project,Skill } from '../lib/types';
interface PortfolioData {profile:Profile|null;skills:Skill[];experiences:Experience[];projects:Project[];education:Education[];organizations:Organization[];certifications:Certification[];}
interface PortfolioValue extends PortfolioData {loading:boolean;error:string|null;failed:string[];refresh:()=>Promise<boolean>;}
const empty:PortfolioData={profile:null,skills:[],experiences:[],projects:[],education:[],organizations:[],certifications:[]};
const keys=Object.keys(empty) as (keyof PortfolioData)[];
const PortfolioContext=createContext<PortfolioValue>({...empty,loading:true,error:null,failed:[],refresh:async()=>false});
export function PortfolioProvider({children}:{children:ReactNode}){
  const [data,setData]=useState<PortfolioData>(empty);
  const [loading,setLoading]=useState(true);
  const [failed,setFailed]=useState<string[]>([]);
  const generation=useRef(0);
  const refresh=useCallback(async()=>{
    const id=++generation.current;setLoading(true);
    const results=await Promise.allSettled(keys.map(key=>api.get(`/api/${key}`)));
    if(id!==generation.current)return false;
    const errors=keys.filter((_,i)=>results[i].status==='rejected');
    const patch=Object.fromEntries(keys.flatMap((key,i)=>{const r=results[i];return r.status==='fulfilled'?[[key,r.value]]:[];})) as unknown as Partial<PortfolioData>;
    setData(prev=>({...prev,...patch}));setFailed(errors);setLoading(false);return errors.length===0;
  },[]);
  useEffect(()=>{const timer=window.setTimeout(()=>void refresh(),0);return()=>{window.clearTimeout(timer);generation.current++;};},[refresh]);
  const error=failed.length?`Gagal memuat: ${failed.join(', ')}.`:null;
  return <PortfolioContext.Provider value={{...data,loading,error,failed,refresh}}>{children}</PortfolioContext.Provider>;
}
// eslint-disable-next-line react-refresh/only-export-components
export const usePortfolio=()=>useContext(PortfolioContext);
