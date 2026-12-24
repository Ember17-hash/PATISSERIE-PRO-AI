import test from 'node:test';
import assert from 'node:assert/strict';
import {convert,scale,usableCost,costing,dimension} from '../src/domain.js';
import {extraRecipes} from '../src/recipes-extra.js';
import {recipeImages,withRecipeImage} from '../src/recipe-images.js';
import {existsSync} from 'node:fs';
test('all 23 bundled recipes have credited photographs',()=>{assert.equal(Object.keys(recipeImages).length,23);for(const [id,art] of Object.entries(recipeImages)){assert.ok(existsSync(new URL('../public'+art.image,import.meta.url)),id);assert.ok(art.artist&&art.licenseUrl&&art.source);assert.equal(withRecipeImage({id}).image,art.image)}assert.equal(withRecipeImage({id:'r3',image:'data:image/png;base64,custom'}).image,'data:image/png;base64,custom')});
test('twenty additional recipes contain usable component formulas',()=>{assert.equal(extraRecipes.length,20);assert.equal(new Set(extraRecipes.map(r=>r.id)).size,20);assert.equal(new Set(extraRecipes.map(r=>r.name)).size,20);for(const r of extraRecipes){assert.ok(r.yield>0&&r.components.length&&r.allergens&&r.storage);for(const c of r.components){assert.ok(c.name&&c.method&&c.ingredients.length);for(const i of c.ingredients)assert.ok(i.name&&i.quantity>0&&dimension(i.unit))}}});
test('converts only compatible units',()=>{assert.equal(convert(1.5,'kg','g'),1500);assert.equal(convert(250,'ml','l'),.25);assert.throws(()=>convert(1,'g','ml'));assert.equal(dimension('unit'),'count')});
test('scales portions without mutating the original',()=>{const original=[{name:'Flour',quantity:200,unit:'g'}];assert.equal(scale(original,10,25)[0].quantity,500);assert.equal(original[0].quantity,200);assert.throws(()=>scale(original,0,2))});
test('usable cost and production costs include yield, waste and VAT',()=>{assert.equal(usableCost(100,1000,'g',80),.125);const result=costing([{quantity:800,unit:'g',price:100,purchaseQty:1000,purchaseUnit:'g',yieldPct:80}],{portions:10,packaging:10,labour:20,overhead:5,waste:20,target:25,selling:22,vat:10,vatIncluded:true});assert.equal(result.ingredient,100);assert.equal(result.production,160);assert.equal(result.perPortion,16);assert.equal(result.suggested,40);assert.equal(result.foodPct,50);assert.equal(result.profit,4);assert.equal(result.margin,20);assert.equal(result.batchProfit,40)});

