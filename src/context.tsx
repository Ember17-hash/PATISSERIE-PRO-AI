import {createContext,useContext} from 'react';
import type {Bootstrap,Kind,Recipe,Pref} from './types';
export type Page='Dashboard'|'AI Pastry Chef'|'Recipe Studio'|'Costing Lab'|'Recipe Scaling'|'Technique Academy'|'Ingredient Intelligence'|'Production Planner'|'Inventory Management'|'Recipe Book'|'Menu & Product Development'|'Reports & Analytics'|'Settings'|'Shopping Prices';
export type Dialog={type:'recipe'|'recipeEdit'|'stock'|'movement'|'task'|'project'|'account'|'supplier';id?:string;recipe?:Recipe};
export type AppContext={data:Bootstrap;pref:Pref;page:Page;go:(p:Page)=>void;open:(d:Dialog)=>void;close:()=>void;save:(kind:Kind,data:object,id?:string)=>Promise<void>;remove:(kind:Kind,id:string)=>Promise<void>;refresh:()=>Promise<void>;toast:(s:string)=>void;setPage:(p:Page)=>void};
export const Context=createContext<AppContext>(null!);
export const useApp=()=>useContext(Context);
export const navGroups:{label:string;items:{page:Page;icon:string}[]}[]=[
{label:'Workspace',items:[{page:'Dashboard',icon:'dashboard'},{page:'AI Pastry Chef',icon:'sparkles'},{page:'Recipe Studio',icon:'flask'}]},
{label:'Development tools',items:[{page:'Costing Lab',icon:'calculator'},{page:'Recipe Scaling',icon:'scale'},{page:'Technique Academy',icon:'academy'},{page:'Ingredient Intelligence',icon:'leaf'}]},
{label:'Kitchen management',items:[{page:'Production Planner',icon:'calendar'},{page:'Inventory Management',icon:'box'},{page:'Shopping Prices',icon:'box'},{page:'Recipe Book',icon:'book'},{page:'Menu & Product Development',icon:'layers'},{page:'Reports & Analytics',icon:'chart'}]}];
export const shortNames:Partial<Record<Page,string>>={'Ingredient Intelligence':'Ingredients','Inventory Management':'Inventory','Menu & Product Development':'Menu Development','Reports & Analytics':'Reports'};
