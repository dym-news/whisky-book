/* 앱 파일을 휴대폰에 저장해 두고 인터넷 없이 엽니다. 버전이 바뀌면 새 파일을 모두 받은 뒤에만 교체합니다.
   같은 주소를 쓰는 다른 앱이 저장 공간(Cache)을 정리해도 지워지지 않도록 IndexedDB에 따로 둡니다. */
const V='1.4-f5a1717c',FILES=['data.js','icon-192.png','icon-512.png','icon-mask.png','index.html','manifest.webmanifest','p-burn.jpg','p-coop.jpg','p-islay.jpg','p-kavalan.jpg','p-malt.jpg','p-peat.jpg','p-peat2.jpg','p-rack.jpg','p-still.jpg','p-ware.jpg','p-wash.jpg','p-yama.jpg'];
const idb=()=>new Promise((ok,no)=>{const r=indexedDB.open('whisky-files',1);r.onupgradeneeded=()=>r.result.createObjectStore('f');r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
const tx=async(mode,fn)=>{const d=await idb();try{return await new Promise((ok,no)=>{const t=d.transaction('f',mode),q=fn(t.objectStore('f'));t.oncomplete=()=>ok(q&&q.result);t.onerror=t.onabort=()=>no(t.error)})}finally{d.close()}};
const get=k=>tx('readonly',s=>s.get(k));
addEventListener('install',e=>e.waitUntil((async()=>{
 const a=await Promise.all(FILES.map(async f=>{const r=await fetch(f+'?v='+V,{cache:'no-store'});if(!r.ok)throw Error(f+' '+r.status);return[f,{b:await r.arrayBuffer(),t:r.headers.get('content-type')||''}]}));
 await tx('readwrite',s=>{for(const[f,x]of a)s.put(x,V+'/'+f);s.put(V,'cur')});
 await skipWaiting()})()));
addEventListener('activate',e=>e.waitUntil((async()=>{
 await tx('readwrite',s=>{const r=s.getAllKeys();r.onsuccess=()=>r.result.forEach(k=>{if(k!=='cur'&&!String(k).startsWith(V+'/'))s.delete(k)})});
 await clients.claim()})()));
addEventListener('fetch',e=>{
 const u=new URL(e.request.url),base=new URL('./',location.href).pathname;
 if(e.request.method!=='GET'||u.origin!==location.origin||!u.pathname.startsWith(base))return;
 const f=u.pathname.slice(base.length)||'index.html';if(!FILES.includes(f))return;
 e.respondWith((async()=>{try{const c=await get('cur'),x=c&&await get(c+'/'+f);if(x)return new Response(x.b,{headers:{'content-type':x.t}})}catch(err){console.error(err)}return fetch(e.request)})())});
