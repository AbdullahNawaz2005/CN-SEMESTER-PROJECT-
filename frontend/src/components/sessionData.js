import { useEffect, useState } from 'react';
import { getSessions } from '../api/client';
export const control = 'rounded-lg border border-outline-variant px-4 py-3 bg-surface-container-lowest disabled:opacity-50';
export function useSessions() {
  const [state,setState]=useState({loading:true,rows:[],error:''});
  const [revision,reload]=useState(0);
  useEffect(()=>{let active=true;getSessions().then(rows=>{if(active)setState({rows,loading:false,error:''});}).catch(e=>{if(active)setState({rows:[],loading:false,error:e.message});});return()=>{active=false;};},[revision]);
  return {...state,retry:()=>{setState(s=>({...s,loading:true,error:''}));reload(n=>n+1);}};
}
