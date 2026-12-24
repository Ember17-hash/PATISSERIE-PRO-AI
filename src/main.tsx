import React,{useCallback,useEffect,useState} from 'react';
import {createRoot} from 'react-dom/client';
import {Context,navGroups,shortNames,type Page,type Dialog} from './context';
import {api,type Bootstrap,type Kind} from './types';
import {Icon} from './icons';
import {Dashboard} from './dashboard';
import {WorkspacePage} from './pages';
import {DialogHost} from './editors';
import './style.css';
const pages:Page[]=['Dashboard','AI Pastry Chef','Recipe Studio','Costing Lab','Recipe Scaling','Technique Academy','Ingredient Intelligence','Production Planner','Inventory Management','Recipe Book','Menu & Product Development','Reports & Analytics','Settings','Shopping Prices'];
const slug=(p:Page)=>p.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/-$/,'');
const current=()=>pages.find(p=>slug(p)===location.hash.slice(1))||'Dashboard';
function Brand(){return <div className="brand"><div className="brand-mark"><svg viewBox="0 0 44 44" fill="none" aria-hidden="true"><path d="M7 30h30M10 27c1-10 6-16 12-16s11 6 12 16M16 27c0-7 2-12 6-16 4 4 6 9 6 16M22 11v16M12 34h20M19 8h6" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"/></svg></div><div><div className="brand-name">Patisserie Pro <span>AI</span></div><div className="brand-tag">Create. Calculate. Perfect.</div></div></div>}
function App(){const [data,setData]=useState<Bootstrap|null>(null),[page,setPage]=useState<Page>(current),[dialog,setDialog]=useState<Dialog|null>(null),[menu,setMenu]=useState(false),[message,setMessage]=useState(''),[error,setError]=useState('');
const refresh=useCallback(async()=>{const d=await api<Bootstrap>('bootstrap');setData(d);setError('')},[]);
useEffect(()=>{refresh().catch(e=>setError(e.message));const h=()=>{setPage(current());setMenu(false)};window.addEventListener('hashchange',h);return()=>window.removeEventListener('hashchange',h)},[refresh]);
useEffect(()=>{if(!message)return;const t=setTimeout(()=>setMessage(''),3800);return()=>clearTimeout(t)},[message]);
const go=(p:Page)=>{location.hash=slug(p);setPage(p);setMenu(false);setDialog(null);window.scrollTo(0,0)};
const save=async(kind:Kind,record:object,id?:string)=>{await api('records/'+kind+(id?'/'+id:''),id?'PUT':'POST',record);await refresh();setMessage('Changes saved')};
const remove=async(kind:Kind,id:string)=>{await api('records/'+kind+'/'+id,'DELETE');await refresh();setMessage('Record deleted')};
if(!data)return <div className="loading"><Brand/>{error?<><p>{error}</p><button onClick={()=>refresh().catch(e=>setError(e.message))}>Retry</button></>:<p>Opening your workspace…</p>}</div>;
const pref=data.records.preferences[0]||{id:'prefs',name:'Pastry Chef',currency:'ZAR',level:'Professional',theme:'light',vat:0,region:'en-ZA'};
const toggle=async()=>{try{await save('preferences',{...pref,theme:pref.theme==='light'?'dark':'light'},pref.id)}catch(e){setMessage((e as Error).message)}};
return <Context.Provider value={{data,pref,page,go,setPage:go,open:setDialog,close:()=>setDialog(null),save,remove,refresh,toast:setMessage}}><div className={'app '+(pref.theme==='dark'?'dark':'')}>
{menu&&<div className="nav-scrim" onClick={()=>setMenu(false)}/>}
<aside className={'sidebar '+(menu?'visible':'')}><Brand/><div className="nav-scroll"><nav>{navGroups.map(g=><div className="nav-group" key={g.label}><div className="nav-label">{g.label}</div>{g.items.map(n=><button key={n.page} onClick={()=>go(n.page)} className={'nav-item '+(page===n.page?'active':'')} title={n.page}><Icon name={n.icon} size={19}/><span>{shortNames[n.page]||n.page}</span>{page===n.page&&<i/>}</button>)}</div>)}</nav></div>
<div className="sidebar-bottom"><button className={'nav-item '+(page==='Settings'?'active':'')} onClick={()=>go('Settings')}><Icon name="settings" size={19}/> Settings</button><button className="profile" onClick={()=>go('Settings')}><span className="avatar">{pref.name.split(' ').map(x=>x[0]).join('').slice(0,2).toUpperCase()}</span><span><strong>{pref.name}</strong><small>{data.account.guest?'Personal workspace':'Member workspace'}</small></span><Icon name="chevron" size={16}/></button></div></aside>
<div className="main-shell"><header className="topbar"><div className="crumb"><button className="icon-btn mobile-menu" onClick={()=>setMenu(true)} aria-label="Open navigation"><Icon name="menu"/></button><span className="crumb-root">Workspace</span><Icon name="chevron" size={14}/><strong>{shortNames[page]||page}</strong></div><div className="top-actions"><span className="top-date"><Icon name="calendar" size={16}/>{new Intl.DateTimeFormat('en',{weekday:'short',month:'short',day:'numeric'}).format(new Date())}</span><span className="divider"/><button className="icon-btn theme-toggle" onClick={toggle} aria-label="Toggle light and dark mode"><Icon name={pref.theme==='dark'?'sun':'moon'} size={19}/></button></div></header>
<main className="content">{page==='Dashboard'?<Dashboard/>:<WorkspacePage key={page}/>}</main></div>
{dialog&&<DialogHost key={dialog.type+(dialog.id||'')} dialog={dialog}/>}
{message&&<div className="toast" role="status">{message}</div>}</div></Context.Provider>}
createRoot(document.getElementById('root')!).render(<App/>);

