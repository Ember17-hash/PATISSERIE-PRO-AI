import {useState} from 'react';
import {useApp} from './context';
import {Button,Field,Input,Select,PageHead,SectionHead,Notice,Empty,Badge} from './ui';
import {api,currencies,money,type Stock,type Unit} from './types';
import {shoppingSites,shoppingSite} from './shopping.js';
import {parseProductPage} from './shopping-parser.js';
type Option={name:string;price:number;currency:string;available:boolean};
type Quote={site:string;url:string;checkedAt:string;options:Option[]};
const units:Unit[]=['g','kg','ml','l','unit'];
export function ShoppingPrices(){
 const {data,pref,save,toast,go}=useApp();
 const [url,setUrl]=useState(''),[quote,setQuote]=useState<Quote|null>(null),[choice,setChoice]=useState(0),[busy,setBusy]=useState(false),[error,setError]=useState(''),[manual,setManual]=useState(false),[target,setTarget]=useState('');
 const [form,setForm]=useState({name:'',supplier:'',price:0,quantity:1000,unit:'g' as Unit,currency:pref.currency,yieldPct:100});
 const set=(k:keyof typeof form,v:string|number)=>setForm(f=>({...f,[k]:v}));
 const links=data.records.inventory.filter(s=>s.productUrl);
 function selectStock(id:string){setTarget(id);const s=data.records.inventory.find(x=>x.id===id);if(s)setForm(f=>({...f,name:s.name,supplier:s.supplier,quantity:s.purchaseQty,unit:s.purchaseUnit,yieldPct:s.yieldPct,currency:s.currency||pref.currency,price:manual?s.price:f.price}))}
 async function lookup(link=url,stockId=target){
  setBusy(true);setError('');setQuote(null);setManual(false);
  try{
   const {url:product,site}=shoppingSite(link);setUrl(product.href);setTarget(stockId);
   let q:Quote;
   if(data.offline){
    let response:Response;try{response=await fetch(product.href,{mode:'cors',redirect:'error',signal:AbortSignal.timeout(15000)})}catch{throw Error('This retailer does not allow browser-only price lookup. Use the full application or enter the price manually.')}
    if(!response.ok)throw Error('Retailer returned HTTP '+response.status+'. Use the full application or enter the price manually.');
    q={site:site.name,url:product.href,checkedAt:new Date().toISOString(),options:parseProductPage(await response.text(),product.href) as Option[]};
   }else q=await api<Quote>('shopping-price','POST',{url:product.href});
   setQuote(q);setChoice(0);const o=q.options[0];const existing=data.records.inventory.find(s=>s.id===stockId);
   setForm(f=>({...f,name:existing?.name||o.name,supplier:existing?.supplier||q.site,price:o.price,currency:o.currency,...(existing?{quantity:existing.purchaseQty,unit:existing.purchaseUnit,yieldPct:existing.yieldPct}:{})}));
  }catch(e){setError((e as Error).message)}finally{setBusy(false)}
 }
 function choose(i:number){setChoice(i);if(quote){const o=quote.options[i];setForm(f=>({...f,price:o.price,currency:o.currency}))}}
 function enterManual(){setError('');try{const {site}=shoppingSite(url);setQuote(null);setManual(true);setForm(f=>({...f,supplier:f.supplier||site.name}))}catch(e){setError((e as Error).message)}}
 async function persist(){
  setError('');setBusy(true);
  try{
   const {url:product}=shoppingSite(quote?.url||url);if(!form.name.trim()||!(form.price>0&&form.quantity>0&&form.yieldPct>0&&form.yieldPct<=100))throw Error('Enter a name, positive price, pack quantity and usable yield.');
   const existing=data.records.inventory.find(s=>s.id===target);
   if(existing&&dimensionOf(existing.unit)!==dimensionOf(form.unit))throw Error('Choose a pack unit compatible with the existing stock unit.');
   const stock:Stock={...existing,id:existing?.id||'',name:form.name.trim(),supplier:form.supplier,quantity:existing?.quantity||0,unit:existing?.unit||form.unit,minimum:existing?.minimum||0,location:existing?.location||'',expiry:existing?.expiry||'',currency:form.currency,price:form.price,purchaseQty:form.quantity,purchaseUnit:form.unit,yieldPct:form.yieldPct,productUrl:product.href,priceSource:manual?'Manual entry':quote?.site,priceCheckedAt:manual?undefined:quote?.checkedAt,priceVariant:manual?undefined:quote?.options[choice]?.name};
   await save('inventory',stock,existing?.id);toast('Shopping price saved to inventory');setQuote(null);setManual(false);setUrl('');setTarget('');setForm({name:'',supplier:'',price:0,quantity:1000,unit:'g',currency:pref.currency,yieldPct:100});
  }catch(e){setError((e as Error).message)}finally{setBusy(false)}
 }
 return <><PageHead eyebrow="Ingredient sourcing" title="Shopping Prices" description="Look up a retailer product URL and save its current pack price to your inventory."/>
 <section className="panel"><SectionHead title="Import a product price" subtitle="Paste a product page URL from a supported retailer."/>
 <form onSubmit={e=>{e.preventDefault();void lookup()}}><Field label="Product URL"><Input type="url" required placeholder="https://moerenmeng.co.za/products/…" value={url} onChange={e=>{setUrl(e.target.value);setQuote(null);setManual(false);setError('')}}/></Field>
 <div className="form-actions"><Button type="button" variant="secondary" disabled={!url||busy} onClick={enterManual}>Enter price manually</Button><Button type="submit" icon="search" disabled={busy}>{busy?'Checking retailer…':'Get live price'}</Button></div></form>
 <div className="shop-links">{shoppingSites.map(s=><a key={s.host} href={s.browse} target="_blank" rel="noreferrer">{s.name} ↗</a>)}</div>
 {data.offline&&<Notice>Browser-only lookups work when the retailer allows cross-origin access. For blocked pages, use the full application or enter the price manually.</Notice>}
 {error&&<Notice>{error}</Notice>}
 {(quote||manual)&&<form className="subsection" onSubmit={e=>{e.preventDefault();void persist()}}>
 {quote&&<><Badge tone="green">Checked {new Date(quote.checkedAt).toLocaleString()}</Badge><p className="muted">{quote.site} · Confirm the pack size and any delivery or tax charges on the retailer page.</p><Field label="Product offer"><Select options={quote.options.map((o,i)=>({value:String(i),label:o.name+' · '+money(o.price,o.currency,pref.region)+(o.available?'':' · Out of stock')}))} value={String(choice)} onChange={e=>choose(+e.target.value)}/></Field></>}
 <Field label="Save to inventory"><Select options={[{value:'',label:'Create a new ingredient'},...data.records.inventory.map(s=>({value:s.id,label:s.name}))]} value={target} onChange={e=>selectStock(e.target.value)}/></Field>
 <div className="form-grid"><Field label="Ingredient name"><Input required value={form.name} onChange={e=>set('name',e.target.value)}/></Field>
 <Field label="Supplier"><Input value={form.supplier} onChange={e=>set('supplier',e.target.value)}/></Field>
 <Field label="Pack price"><Input type="number" min="0.01" step="any" required readOnly={!!quote} value={form.price} onChange={e=>set('price',+e.target.value)}/></Field>
 <Field label="Currency"><Select options={currencies} disabled={!!quote} value={form.currency} onChange={e=>set('currency',e.target.value)}/></Field>
 <Field label="Pack quantity"><Input type="number" min="0.001" step="any" required value={form.quantity} onChange={e=>set('quantity',+e.target.value)}/></Field>
 <Field label="Pack unit"><Select options={units} value={form.unit} onChange={e=>set('unit',e.target.value as Unit)}/></Field>
 <Field label="Usable yield (%)"><Input type="number" min="0.001" max="100" step="any" value={form.yieldPct} onChange={e=>set('yieldPct',+e.target.value)}/></Field></div>
 <div className="form-actions"><Button type="submit" icon="check" disabled={busy}>Save inventory price</Button></div></form>}
 </section>
 <section className="panel"><SectionHead title="Saved product links" subtitle="Refresh a saved link to review the latest price before updating inventory."/>
 {links.length?links.map(s=><div className="list-row" key={s.id}><div className="row-main"><strong>{s.name}</strong><small>{money(s.price,s.currency||pref.currency,pref.region)} / {s.purchaseQty} {s.purchaseUnit} · {s.priceCheckedAt?'Checked '+new Date(s.priceCheckedAt).toLocaleDateString():'Manual price'}</small><a href={s.productUrl} target="_blank" rel="noreferrer">Open product ↗</a></div><Button variant="secondary" disabled={busy} onClick={()=>void lookup(s.productUrl!,s.id)}>Refresh</Button></div>):<Empty title="No linked products yet">Save a product price above to keep its link here.</Empty>}
 <button className="text-link" onClick={()=>go('Inventory Management')}>Open inventory →</button></section>
 </>;
}
function dimensionOf(unit:Unit){return unit==='g'||unit==='kg'?'mass':unit==='ml'||unit==='l'?'volume':'count'}

