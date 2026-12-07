import {createContext,useContext,useEffect,useRef,useState,type ReactNode} from 'react';
import {CompareProvider,type Bike,type Settings} from './Experience';
import {initial,defaultSettings} from './demo-data';
import {productionData,publicReady} from './config';
import {localRead,localWrite} from './local-db';
export type Lead={id:string;name:string;phone:string;type:string;message:string;status:string;date:string};
const legacy=<T,>(key:string,fallback:T):T=>{try{return JSON.parse(localStorage.getItem(key)||'null')??fallback}catch{return fallback}};
const safeSettings={...defaultSettings,phone:'',whatsapp:'',rating:'',reviews:'',instagram:''};
type StoreType={bikes:Bike[];leads:Lead[];settings:Settings;loading:boolean;error:string;setBikes:(x:Bike[])=>Promise<boolean>;setLeads:(x:Lead[])=>Promise<boolean>;setSettings:(x:Settings)=>Promise<boolean>;refreshAdmin:()=>Promise<void>;refresh:()=>Promise<void>;clearPrivate:()=>void};
const Store=createContext<StoreType>(null!);
export const useStore=()=>useContext(Store);
export function Provider({children,snapshot}:{children:ReactNode;snapshot?:{bikes:Bike[];settings:Settings}}){
 const [bikes,setBikeState]=useState<Bike[]>(()=>snapshot?.bikes??(productionData?[]:legacy('tu-bikes',initial)));
 const [leads,setLeadState]=useState<Lead[]>([]);
 const [settings,setSettingsState]=useState<Settings>(()=>snapshot?.settings??(productionData?safeSettings:legacy('tu-settings',defaultSettings)));
 const [loading,setLoading]=useState(!snapshot);const [error,setError]=useState('');const admin=useRef(false);
 const refresh=async()=>{if(!productionData)return;if(!publicReady){setError('Production services are awaiting configuration.');setLoading(false);return}try{const r=await import('./repository');const [inventory,setting]=await Promise.all([r.listBikes({admin:admin.current}),r.getSettings()]);setBikeState(inventory.bikes);if(setting)setSettingsState(setting);setError('')}catch{setError('The collection could not be refreshed. Please retry.')}finally{setLoading(false)}};
 const refreshAdmin=async()=>{admin.current=true;await refresh();try{const r=await import('./repository');let all:Bike[]=[];for(let page=0;;page++){const batch=await r.listBikes({admin:true,page});all.push(...batch.bikes);if(all.length>=batch.count)break}setBikeState(all);setLeadState(await r.getLeads())}catch{setError('Administrator records could not be loaded. Please sign in again.')}};
 useEffect(()=>{let live=true;if(productionData){void refresh();const timer=setInterval(()=>{if(!document.hidden&&!admin.current)void refresh()},60000);const onFocus=()=>{if(!admin.current)void refresh()};window.addEventListener('focus',onFocus);return()=>{clearInterval(timer);window.removeEventListener('focus',onFocus)}}else{Promise.all([localRead<Bike[]>('bikes'),localRead<Lead[]>('leads'),localRead<Settings>('settings')]).then(([b,l,s])=>{if(!live)return;if(b)setBikeState(b);setLeadState(l??legacy('tu-leads',[]));if(s)setSettingsState(s)}).catch(()=>setError('Browser storage is unavailable. Changes cannot be retained.')).finally(()=>{if(live)setLoading(false)});return()=>{live=false}}},[]);
 const perform=async(action:()=>Promise<void>)=>{try{await action();setError('');return true}catch{setError('Saving failed. Your edits have not been confirmed. Check your connection and retry.');return false}};
 const setBikes=async(next:Bike[])=>perform(async()=>{if(productionData){const r=await import('./repository');for(const b of next)if(JSON.stringify(b)!==JSON.stringify(bikes.find(x=>x.id===b.id)))await r.saveBike(b);for(const b of bikes)if(!next.some(x=>x.id===b.id))await r.archiveBike(b.id)}else await localWrite('bikes',next);setBikeState(next)});
 const setLeads=async(next:Lead[])=>perform(async()=>{if(productionData){const r=await import('./repository');for(const l of next)if(l.status!==leads.find(x=>x.id===l.id)?.status)await r.updateLead(l.id,l.status)}else await localWrite('leads',next);setLeadState(next)});
 const setSettings=async(next:Settings)=>perform(async()=>{if(productionData)await (await import('./repository')).saveSettings(next);else await localWrite('settings',next);setSettingsState(next)});
 const clearPrivate=()=>{admin.current=false;setLeadState([]);setBikeState([]);void refresh()};
 return <Store.Provider value={{bikes,setBikes,leads,setLeads,settings,setSettings,loading,error,refreshAdmin,refresh,clearPrivate}}><CompareProvider bikes={bikes}>{error&&<div className="service-error" role="alert">{error}<button onClick={()=>void refresh()}>Retry</button></div>}{children}</CompareProvider></Store.Provider>;
}
