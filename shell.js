(()=>{
const $=i=>document.getElementById(i),unhex=s=>Uint8Array.from(s.match(/../g),x=>parseInt(x,16));
let key=null,files=null,salt='',dead=false;const mem=new Map(),MAX=16;
const ver=async()=>{const r=await fetch('version.json?t='+Date.now(),{cache:'no-store'});if(!r.ok)throw Error('net');return r.json()};
async function derive(pw,m){const k=await crypto.subtle.importKey('raw',new TextEncoder().encode(pw),'PBKDF2',false,['deriveKey']);
 return crypto.subtle.deriveKey({name:'PBKDF2',hash:'SHA-256',salt:unhex(m.salt),iterations:m.iter},k,{name:'AES-GCM',length:256},false,['decrypt'])}
async function get(e,k){const r=await fetch(e.f,{cache:'no-store'});if(!r.ok)throw Error(r.status==404?'gone':'net');const b=await r.arrayBuffer();
 let d;try{d=await crypto.subtle.decrypt({name:'AES-GCM',iv:unhex(e.iv)},k,b)}catch{throw Error('pw')}
 return e.z?new Response(new Blob([d]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer():d}
const T={html:'text/html',json:'application/json',js:'text/javascript',webp:'image/webp'};
// 換過密碼或換了新版，舊畫面就不能再載入
function gone(){if(dead)return;dead=true;key=files=null;for(const u of mem.values())URL.revokeObjectURL(u);mem.clear();
 const d=document.createElement('div');d.setAttribute('role','alertdialog');d.style.cssText='position:fixed;inset:0;z-index:99;background:#fff1bd;color:#10203f;display:grid;place-content:center;justify-items:center;gap:14px;padding:24px;text-align:center;font-size:18px';
 d.innerHTML='<b>網站已更新，請重新打開並輸入密碼。</b>';const b=document.createElement('button');b.textContent='重新打開';b.style.cssText='background:#0a6f72;color:#fff;font-weight:700;padding:10px 24px';b.onclick=()=>location.reload();d.append(b);document.body.append(d);b.focus()}
async function load(p){if(dead||!files?.[p])throw Error('gone');
 for(let i=0;;i++)try{return await get(files[p],key)}catch(x){if(x.message=='gone'||x.message=='pw'){gone();throw x}if(i==2)throw x;await new Promise(r=>setTimeout(r,600*(i+1)))}}
const pend=new Map();
window.XT0={fetch:async p=>new Response(await load(p),{headers:{'Content-Type':'application/json'}}),
 url:p=>{if(mem.has(p)){const u=mem.get(p);mem.delete(p);mem.set(p,u);return Promise.resolve(u)}if(pend.has(p))return pend.get(p);
  const q=load(p).then(b=>{const u=URL.createObjectURL(new Blob([b],{type:T[p.split('.').pop()]}));mem.set(p,u);
   if(mem.size>MAX){const[o,v]=mem.entries().next().value;mem.delete(o);URL.revokeObjectURL(v)}return u}).finally(()=>pend.delete(p));pend.set(p,q);return q}};
async function start(){const h=new DOMParser().parseFromString(new TextDecoder().decode(await load('index.html')),'text/html');
 const code=h.querySelector('script');code.remove();$('sh').remove();
 for(const s of h.querySelectorAll('style'))document.head.append(document.importNode(s,true));
 document.title=h.title;document.body.replaceChildren(...[...h.body.childNodes].map(n=>document.importNode(n,true)));scrollTo(0,0);
 const s=document.createElement('script');s.src=URL.createObjectURL(new Blob([code.textContent],{type:'text/javascript'}));document.body.append(s);
 const chk=()=>{if(!dead&&document.visibilityState=='visible')ver().then(m=>{if(m.salt!=salt)gone()},()=>{})};
 document.addEventListener('visibilitychange',chk);setInterval(chk,6e5)}
function count(){try{if(location.hostname=='lan725635.github.io')fetch('https://fenglin-count.goatcounter.com/count?p=open&t='+encodeURIComponent('開啟圖面')+'&ns=true&rnd='+Math.random().toString(36).slice(2,8),{mode:'no-cors',credentials:'omit',referrerPolicy:'no-referrer',cache:'no-store',keepalive:true}).catch(()=>{})}catch{}}
const mask=on=>{$('pw').className=on?'m':'';$('eye').textContent=on?'顯示':'隱藏';$('eye').setAttribute('aria-label',on?'顯示密碼':'隱藏密碼')};
$('eye').onclick=()=>mask($('pw').className!='m');
$('f').onsubmit=async e=>{e.preventDefault();const pw=$('pw').value.replace(/[^A-Za-z0-9]/g,'');if(!pw){$('err').textContent='請先輸入密碼。';return}
 mask(true);$('err').textContent='';$('go').disabled=true;$('go').textContent='開啟中';
 try{const m=await ver(),k=await derive(pw,m);files=JSON.parse(new TextDecoder().decode(await get(m.m,k)));key=k;salt=m.salt;await start();count()}
 catch(x){if(!$('err'))return;$('err').textContent=x.message=='pw'?'密碼不對，或密碼已經更換。':'沒有載入成功，請確認網路後再試一次。';$('go').disabled=false;$('go').textContent='開啟圖面'}};
// 密碼畫面開著放很久再回來，先換成最新的一版
const T0=Date.now();document.addEventListener('visibilitychange',()=>{if(document.visibilityState=='visible'&&$('pw')&&!$('pw').value&&!$('go').disabled&&Date.now()-T0>6e5)location.reload()});
addEventListener('pageshow',e=>{if(e.persisted)location.reload()});
if(!window.crypto?.subtle||!window.DecompressionStream){$('f').hidden=true;$('err').textContent='這個瀏覽器太舊，請更新手機或電腦的瀏覽器後再打開。'}else $('pw').focus({preventScroll:true});
})();
