export const shoppingSites=[
 {name:'VaalPac',host:'vaalpac.co.za',browse:'https://vaalpac.co.za/collections/baking-ingredients'},
 {name:'Moer & Meng',host:'moerenmeng.co.za',browse:'https://moerenmeng.co.za/collections/baking-ingredients'},
 {name:'The Deli',host:'shop.thedeli.co.za',browse:'https://shop.thedeli.co.za/collections/baking'},
 {name:'Woolworths',host:'woolworths.co.za',browse:'https://www.woolworths.co.za/browse/food-south-africa/pantry/sugar-flour-baking/flours'},
 {name:'Makro',host:'makro.co.za',browse:'https://www.makro.co.za/baking-store'},
 {name:'Pick n Pay',host:'pnp.co.za',browse:'https://www.pnp.co.za/'}
];
export function shoppingSite(url){
 let u;try{u=new URL(url)}catch{throw Error('Enter a complete product URL')}
 if(u.protocol!=='https:'||u.username||u.password||u.port)throw Error('Use a standard HTTPS product URL');
 const site=shoppingSites.find(s=>u.hostname===s.host||u.hostname==='www.'+s.host);
 if(!site)throw Error('This retailer is not supported yet. Choose a listed shopping platform.');
 u.hash='';return {url:u,site};
}

