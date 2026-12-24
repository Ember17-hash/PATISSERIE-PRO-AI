import {readFileSync,writeFileSync,readdirSync,existsSync} from 'node:fs';
import {resolve,join,extname,basename} from 'node:path';
import {fileURLToPath} from 'node:url';
import {seedData,units} from '../src/domain.js';
import {recipeImages,withRecipeImage} from '../src/recipe-images.js';
const root=resolve(fileURLToPath(new URL('..',import.meta.url)));
const dist=join(root,'dist'),pub=join(root,'public');
const html=readFileSync(join(dist,'index.html'),'utf8');
const jsPath=html.match(/src="([^"]+\.js)"/)?.[1],cssPath=html.match(/href="([^"]+\.css)"/)?.[1];
if(!jsPath||!cssPath)throw Error('Run the production build first');
const asset=(p)=>{const ext=extname(p).toLowerCase();const mime={'.jpg':'image/jpeg','.png':'image/png','.webp':'image/webp','.ttf':'font/ttf','.svg':'image/svg+xml'}[ext];return 'data:'+mime+';base64,'+readFileSync(p).toString('base64')};
const assets={};
for(const f of readdirSync(join(pub,'images')))assets['/images/'+f]=asset(join(pub,'images',f));
for(const f of ['dm-sans.ttf','playfair.ttf'])assets['/'+f]=asset(join(pub,f));
let css=readFileSync(join(dist,cssPath),'utf8').replace(/url\((['"]?)(\/[^)'"]+)\1\)/g,(all,_q,p)=>assets[p]?'url('+assets[p]+')':all);
let js=readFileSync(join(dist,jsPath),'utf8');
for(const key of Object.keys(assets))for(const q of ['"',"'"])js=js.replaceAll(q+key+q,'window.__PP_ASSETS['+JSON.stringify(key)+']');
const seed=seedData();for(const s of seed.inventory)s.currency='ZAR';
const literal=x=>JSON.stringify(x).replaceAll('<','\\u003c');
const shim=`
window.__PP_ASSETS=${literal(assets)};
const initial=${literal(seed)};
const recipeImages=${literal(recipeImages)};
${withRecipeImage.toString()}
const unitFactors=${literal(units)};
const storageKey='patisserie-pro-offline-v1';
let records;
try{records=JSON.parse(localStorage.getItem(storageKey)||'null')}catch{}
if(!records){records=initial;for(const t of records.tasks)t.date=new Date().toISOString().slice(0,10)}
records.recipes=records.recipes.map(withRecipeImage);
const uid=()=>globalThis.crypto?.randomUUID?.()||('local-'+Date.now()+'-'+Math.random().toString(36).slice(2));
const copy=x=>JSON.parse(JSON.stringify(x));
function assetsForDisplay(x){if(typeof x==='string')return window.__PP_ASSETS[x]||x;if(Array.isArray(x))return x.map(assetsForDisplay);if(x&&typeof x==='object')return Object.fromEntries(Object.entries(x).map(([k,v])=>[k,assetsForDisplay(v)]));return x}
const reverseAssets=new Map(Object.entries(window.__PP_ASSETS).map(([k,v])=>[v,k]));
function compact(x){if(typeof x==='string')return reverseAssets.get(x)||x;if(Array.isArray(x))return x.map(compact);if(x&&typeof x==='object')return Object.fromEntries(Object.entries(x).map(([k,v])=>[k,compact(v)]));return x}
function response(status,obj){return new Response(JSON.stringify(obj),{status,headers:{'Content-Type':'application/json'}})}
function commit(next){try{localStorage.setItem(storageKey,JSON.stringify(next))}catch{throw Error('Browser storage is unavailable or full. Free browser storage and try again.')}records=next}
const originalFetch=window.fetch.bind(window);
window.fetch=async function(input,init={}){
 const url=new URL(typeof input==='string'?input:input.url,location.href);
 const apiIndex=url.pathname.indexOf('/api/');
 if(apiIndex<0)return originalFetch(input,init);
 const path=url.pathname.slice(apiIndex+5),method=init.method||'GET';
 try{
  const body=init.body?compact(JSON.parse(init.body)):{};
  if(path==='bootstrap')return response(200,{records:assetsForDisplay(records),account:{email:null,guest:1},aiConfigured:false,offline:true});
  if(path==='ai'||path==='rates'||path==='auth'||path==='logout')return response(400,{error:'This offline edition has no server connection. Use the full application for AI, accounts and exchange rates.'});
  const next=copy(records);
  if(path==='movement'&&method==='POST'){
   const s=next.inventory.find(x=>x.id===body.stockId),q=Number(body.quantity);
   if(!s||!Number.isFinite(q)||q<0||(!q&&body.direction!=='Adjustment')||!['Usage','Receipt','Waste','Adjustment'].includes(body.direction))throw Error('Invalid stock movement');
   const prev=s.quantity;s.quantity=body.direction==='Adjustment'?q:prev+(body.direction==='Receipt'?q:-q);
   if(s.quantity<0)throw Error('Usage exceeds available stock');
   next.movements.unshift({id:uid(),name:s.name,stockId:s.id,quantity:q,unit:s.unit,direction:body.direction,date:new Date().toISOString(),note:body.note,previous:prev,remaining:s.quantity,currency:s.currency||next.preferences[0].currency,unitCost:s.price*unitFactors[s.unit]/(s.purchaseQty*unitFactors[s.purchaseUnit]*(s.yieldPct/100)),purchaseUnit:s.unit});
   commit(next);return response(200,{ok:true});
  }
  const match=path.match(new RegExp('^records/([a-z]+)(?:/([a-zA-Z0-9-]+))?$'));
  if(match&&Array.isArray(next[match[1]])){
   const [,kind,id]=match;
   if(method==='DELETE'&&id){next[kind]=next[kind].filter(r=>r.id!==id);commit(next);return response(200,{ok:true})}
   if(method==='POST'||method==='PUT'){
    if(kind==='recipes'&&(!body.name||!(body.yield>0)||!body.components?.length))throw Error('Enter a recipe name, yield and components');
    if(kind==='inventory'&&(!body.name||body.quantity<0||!(body.purchaseQty>0)||!(body.yieldPct>0&&body.yieldPct<=100)))throw Error('Check inventory values');
    if(kind==='recipes'&&id){const old=next.recipes.find(r=>r.id===id);if(old){next.versions.unshift({id:uid(),recipeId:id,created:new Date().toISOString(),snapshot:copy(old)});body.version=(old.version||1)+1}}
    const record={...body,id:id||uid()};next[kind]=[record,...next[kind].filter(r=>r.id!==record.id)];commit(next);return response(200,{record:assetsForDisplay(record)});
   }
  }
  return response(404,{error:'Action unavailable in offline edition'});
 }catch(e){return response(400,{error:e.message||'Unable to save'})}
};
`;
const banner='<div id="offline-note" style="position:fixed;bottom:8px;left:50%;transform:translateX(-50%);z-index:40;background:#493329;color:#fff4e3;border-radius:18px;padding:7px 12px;font:12px system-ui;box-shadow:0 3px 12px #0003;text-align:center;max-width:95vw">Offline edition · Saved in this browser · AI and accounts need the full server <button style="border:0;background:transparent;color:inherit;cursor:pointer" onclick="this.parentElement.remove()" aria-label="Dismiss offline note">×</button></div>';
const script=s=>s.replaceAll('</script','<\\/script');
const out='<!doctype html><html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Patisserie Pro AI · Offline</title><style>'+css+'</style></head><body><div id="root"></div>'+banner+'<script>'+script(shim)+'</script><script type="module">'+script(js)+'</script></body></html>';
writeFileSync(join(root,'offline.html'),out);
console.log('Created offline.html ('+Math.round(Buffer.byteLength(out)/1024)+' KB)');

