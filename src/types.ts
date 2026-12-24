export type Unit='g'|'kg'|'ml'|'l'|'unit';
export type Ingredient={name:string;quantity:number;unit:Unit};
export type Component={name:string;ingredients:Ingredient[];method:string};
export type Recipe={id:string;name:string;category:string;yield:number;portion:string;description:string;image?:string;imageCredit?:{artist:string;license:string;licenseUrl:string;source:string;changes?:string};status?:string;components:Component[];notes?:string;allergens?:string;storage?:string;version?:number;objective?:string;equipment?:string;criticalPoints?:string;assembly?:string;finishing?:string;troubleshooting?:string};
export type Stock={id:string;name:string;supplier:string;quantity:number;unit:Unit;minimum:number;price:number;purchaseQty:number;purchaseUnit:Unit;yieldPct:number;location:string;expiry:string;currency?:string;purchaseDate?:string;productUrl?:string;priceCheckedAt?:string;priceSource?:string;priceVariant?:string};
export type Task={id:string;name:string;recipeId:string;quantity:number;date:string;start:string;end:string;staff:string;status:string;notes:string};
export type Project={id:string;name:string;stage:string;recipeId:string;notes:string;tests:string;type?:string;recipeIds?:string[];description?:string};
export type Pref={id:string;name:string;currency:string;level:string;theme:string;vat:number;region:string};
export type Version={id:string;recipeId:string;created:string;snapshot:Recipe};
export type RecordData={id:string;[key:string]:unknown};
export type Store={recipes:Recipe[];inventory:Stock[];tasks:Task[];projects:Project[];versions:Version[];progress:RecordData[];movements:RecordData[];suppliers:RecordData[];costs:RecordData[];preferences:Pref[]};
export type Kind=keyof Store;
export type Bootstrap={records:Store;account:{email:string|null;guest:number};aiConfigured:boolean;offline?:boolean};
export const categories=['Cakes','Tarts','Entremets','Viennoiserie','Breads','Plated desserts','Chocolate','Confectionery','Frozen desserts','Pastries'];
export const currencies=['ZAR','QAR','USD','EUR','GBP'];
export const today=()=>new Date().toLocaleDateString('en-CA');
export const money=(n:number,c='ZAR',region='en-ZA')=>new Intl.NumberFormat(region,{style:'currency',currency:c,maximumFractionDigits:2}).format(Number.isFinite(n)?n:0);
export async function api<T=unknown>(path:string,method='GET',data?:unknown):Promise<T>{const r=await fetch('/api/'+path,{method,headers:data?{'Content-Type':'application/json'}:undefined,body:data?JSON.stringify(data):undefined});const result=await r.json();if(!r.ok)throw Error(result.error||'Request failed');return result as T}
