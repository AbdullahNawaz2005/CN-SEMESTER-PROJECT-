import { useEffect, useState, useSyncExternalStore } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getAuthUser, subscribeAuth, logout } from '../api/client';
import Icon from './Icon';
export default function AccountControl(){
 const user=useSyncExternalStore(subscribeAuth,getAuthUser);const navigate=useNavigate();
 const [open,setOpen]=useState(false);const [busy,setBusy]=useState(false);const [error,setError]=useState('');
 useEffect(()=>{const expired=()=>navigate('/login',{replace:true,state:{expired:true}});window.addEventListener('nethelp:expired',expired);return()=>window.removeEventListener('nethelp:expired',expired);},[navigate]);
 if(!user)return <Link to="/login" aria-label="Sign in" className="w-8 h-8 rounded-full bg-primary-container flex items-center justify-center"><Icon name="person" size={18} className="text-on-primary"/></Link>;
 return <div className="relative" onKeyDown={e=>{if(e.key==='Escape')setOpen(false);}}><button type="button" aria-label="Account" aria-expanded={open} onClick={()=>setOpen(v=>!v)} className="w-8 h-8 rounded-full bg-primary-container text-on-primary"><Icon name="person" size={18}/></button>{open&&<div className="absolute right-0 top-10 w-56 bg-surface-container-lowest border border-outline-variant rounded-lg p-4 shadow-lg space-y-3"><p className="break-words">{user.name}</p><button type="button" disabled={busy} onClick={async()=>{if(busy)return;setBusy(true);setError('');try{await logout();navigate('/app',{replace:true});}catch(e){setError(e.message);}finally{setBusy(false);}}}>{busy?'Signing out...':'Logout'}</button>{error&&<p role="alert">{error}</p>}</div>}</div>;
}

