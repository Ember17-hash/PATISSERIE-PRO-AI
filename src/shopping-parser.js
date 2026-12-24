const currencies=new Set(['ZAR','QAR','USD','EUR','GBP']);
const decode=s=>String(s||'').replace(/&quot;/gi,'"').replace(/&#39;|&apos;/gi,"'").replace(/&amp;/gi,'&').replace(/&#(\d+);/g,(_,n)=>String.fromCharCode(Number(n)));
const clean=s=>decode(s).replace(/<[^>]*>/g,'').trim().slice(0,250);
const types=x=>Array.isArray(x?.['@type'])?x['@type']:[x?.['@type']];
function collect(x,out,depth=0){if(!x||typeof x!=='object'||depth>12)return;if(types(x).includes('Product'))out.push(x);if(Array.isArray(x)){for(const y of x)collect(y,out,depth+1)}else for(const [k,v] of Object.entries(x))if(k!=='offers')collect(v,out,depth+1)}
function amount(v){if(typeof v!=='number'&&typeof v!=='string')return null;const s=String(v).trim();if(!/^\d+(?:\.\d+)?$/.test(s))return null;const n=Number(s);return Number.isFinite(n)&&n>0&&n<1e10?n:null}
function offersOf(product){const offers=product?.offers;if(!offers)return [];return Array.isArray(offers)?offers:[offers]}
export function parseProductPage(html,productUrl){
 const products=[];
 for(const m of html.matchAll(/<script\b[^>]*type\s*=\s*["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script\s*>/gi)){
  try{collect(JSON.parse(m[1].trim()),products)}catch{}
 }
 const target=new URL(productUrl);const same=x=>{try{const u=new URL(x,target);return u.hostname.replace(/^www\./,'')===target.hostname.replace(/^www\./,'')&&u.pathname.replace(/\/$/,'')===target.pathname.replace(/\/$/,'')}catch{return false}};
 const matched=products.filter(p=>[p.url,p['@id']].filter(Boolean).some(same));
 const product=matched[0]||(products.length===1?products[0]:null);
 let options=[];
 if(product){
  for(const offer of offersOf(product)){
   const variants=Array.isArray(offer.offers)?offer.offers:[offer];
   for(const o of variants){
    const spec=Array.isArray(o.priceSpecification)?o.priceSpecification[0]:o.priceSpecification;
    const price=amount(o.price??spec?.price),currency=String(o.priceCurrency??spec?.priceCurrency??'').toUpperCase();
    if(price!==null&&currencies.has(currency))options.push({name:clean(o.name||product.name),price,currency,available:!String(o.availability||'').includes('OutOfStock')});
   }
  }
 }
 if(!options.length&&products.length<=1){
  const meta={};for(const m of html.matchAll(/<meta\b[^>]*>/gi)){
   const attrs={};for(const a of m[0].matchAll(/([\w:-]+)\s*=\s*["']([^"']*)["']/g))attrs[a[1].toLowerCase()]=decode(a[2]);
   const key=attrs.property||attrs.name;if(key&&attrs.content)meta[key.toLowerCase()]=attrs.content;
  }
  const price=amount(meta['product:price:amount']||meta['og:price:amount']);
  const currency=String(meta['product:price:currency']||meta['og:price:currency']||'').toUpperCase();
  const name=clean(product?.name||meta['og:title']);
  if(price!==null&&currencies.has(currency)&&name&&(product||meta['og:type']==='product'))options=[{name,price,currency,available:true}];
 }
 const unique=new Map();for(const o of options){if(!o.name)continue;unique.set(o.name+'|'+o.price+'|'+o.currency,o)}
 if(!unique.size)throw Error('The retailer did not expose a single product price and currency. Open the product page and enter its price manually.');
 return [...unique.values()].slice(0,30);
}
