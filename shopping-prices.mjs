import {shoppingSite} from './src/shopping.js';
import {parseProductPage} from './src/shopping-parser.js';
export {parseProductPage} from './src/shopping-parser.js';
async function readLimited(response){
 const reader=response.body?.getReader();if(!reader)throw Error('Retailer returned no page');
 let size=0;const chunks=[];
 try{for(;;){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>3000000){await reader.cancel();throw Error('Retailer page is too large to import')}chunks.push(Buffer.from(value))}}finally{reader.releaseLock()}
 return Buffer.concat(chunks).toString('utf8');
}
// Some Shopify product pages expose variant prices through their public Ajax API.
async function shopifyOffers(html,url,fetcher,signal){
 const match=url.pathname.match(/^(.*)\/products\/([^/]+)\/?$/);
 if(!match||!/(cdn\.shopify\.com|Shopify\.theme|Shopify\.shop)/i.test(html))return null;
 const productUrl=new URL(url);productUrl.pathname=match[1]+'/products/'+match[2]+'.js';productUrl.search='';
 const cartUrl=new URL(url);cartUrl.pathname=match[1]+'/cart.js';cartUrl.search='';
 const get=async u=>{const r=await fetcher(u.href,{redirect:'error',signal,headers:{Accept:'application/json'}});if(!r.ok)throw Error('Retailer product data is unavailable');return JSON.parse(await readLimited(r))};
 const [product,cart]=await Promise.all([get(productUrl),get(cartUrl)]);
 const currency=String(cart.currency||'').toUpperCase();if(!['ZAR','QAR','USD','EUR','GBP'].includes(currency))return null;
 const options=(product.variants||[]).flatMap(v=>{
  const n=Number(v.price);if(!Number.isFinite(n)||n<=0)return [];
  return [{name:String(product.title||'Product').slice(0,180)+(v.title&&v.title!=='Default Title'?' · '+String(v.title).slice(0,70):''),price:n/100,currency,available:v.available!==false}];
 });
 return options.length?options.slice(0,30):null;
}
export async function lookupShoppingPrice(input,fetcher=fetch){
 let {url,site}=shoppingSite(input);
 const signal=AbortSignal.timeout(18000);
 for(let i=0;i<4;i++){
  let response;try{response=await fetcher(url.href,{redirect:'manual',signal,headers:{Accept:'text/html,application/xhtml+xml'}})}catch{throw Error('Could not reach the retailer. Try again or enter the price manually.')}
  if([301,302,303,307,308].includes(response.status)){
   const location=response.headers.get('location');if(!location)throw Error('Retailer redirect was incomplete');
   const next=shoppingSite(new URL(location,url).href);if(next.site.host!==site.host)throw Error('Retailer redirected to a different platform');
   url=next.url;continue;
  }
  if(!response.ok)throw Error('Retailer returned HTTP '+response.status+'. It may require a location or sign-in. Enter the price manually if needed.');
  const html=await readLimited(response);
  let options;
  try{options=parseProductPage(html,url.href)}catch(e){
   options=await shopifyOffers(html,url,fetcher,signal).catch(()=>null);
   if(!options)throw e;
  }
  return {site:site.name,url:url.href,checkedAt:new Date().toISOString(),options};
 }
 throw Error('Too many retailer redirects');
}

