import test from 'node:test';
import assert from 'node:assert/strict';
import {setAccessToken,getAuthUser,getSessions,login,getMe,logout} from '../src/api/client.js';
globalThis.sessionStorage={getItem:()=> 'guest-token'};
globalThis.window=new EventTarget();
test('JWT takes precedence, logout restores guest scope, expiry clears user',async()=>{
 const requests=[];
 globalThis.fetch=async(url,options)=>{requests.push(options.headers);return {ok:true,json:async()=>url.endsWith('/login')?{access_token:'jwt',user:{id:'account'},expires_in:1800}:[]};};
 await login('test@example.com','password');await getMe();await getSessions();
 assert.equal(requests.at(-1).Authorization,'Bearer jwt');assert.equal(requests.at(-1)['X-Guest-Token'],undefined);
 await logout();await getSessions();assert.equal(requests.at(-1)['X-Guest-Token'],'guest-token');
 const expired=new Promise(resolve=>window.addEventListener('nethelp:expired',resolve,{once:true}));
 setAccessToken('short',{id:'account'},0.001);await expired;assert.equal(getAuthUser(),null);
});
