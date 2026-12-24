import test from 'node:test';
import assert from 'node:assert/strict';
import {parseProductPage,lookupShoppingPrice} from '../shopping-prices.mjs';
import {shoppingSite} from '../src/shopping.js';
const url='https://moerenmeng.co.za/products/test-flour';
const page=(price='60.00',currency='ZAR')=>'<script type="application/ld+json">'+JSON.stringify({'@context':'https://schema.org','@type':'Product',name:'Flour 2.5 kg',url,offers:{'@type':'Offer',price,priceCurrency:currency,availability:'https://schema.org/InStock'}})+'</script>';
test('reads a product price and its stated currency',()=>{assert.deepEqual(parseProductPage(page(),url),[{name:'Flour 2.5 kg',price:60,currency:'ZAR',available:true}]);assert.throws(()=>parseProductPage(page('60','XXX'),url));assert.throws(()=>parseProductPage('<p>Price on request</p>',url))});
test('looks up public product pages and reports blocked pages',async()=>{const q=await lookupShoppingPrice(url,async()=>new Response(page()));assert.equal(q.options[0].price,60);assert.equal(q.site,'Moer & Meng');assert.ok(q.checkedAt);await assert.rejects(()=>lookupShoppingPrice(url,async()=>new Response('',{status:403})),/HTTP 403/);assert.throws(()=>shoppingSite('https://example.com/products/flour'));await assert.rejects(()=>lookupShoppingPrice(url,async()=>new Response('',{status:302,headers:{location:'https://example.com/'}})))});
test('reads Shopify public variants when structured price is absent',async()=>{const q=await lookupShoppingPrice(url,async u=>{if(u.endsWith('test-flour.js'))return Response.json({title:'Flour',variants:[{title:'1 kg',price:2599,available:true},{title:'2 kg',price:4999,available:false}]});if(u.endsWith('cart.js'))return Response.json({currency:'ZAR'});return new Response('<html>Shopify.theme</html>')});assert.equal(q.options.length,2);assert.equal(q.options[0].price,25.99);assert.equal(q.options[1].available,false)});

