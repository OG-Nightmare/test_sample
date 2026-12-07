import {createContext,useContext,useEffect,useState,type ReactNode} from 'react';
import {useLocation} from 'react-router';
type Mode='high'|'balanced'|'lite';
type Preference=Mode|'auto';
const QualityContext=createContext({mode:'balanced' as Mode,reduced:false});
export const useQuality=()=>useContext(QualityContext);
export function QualityProvider({children}:{children:ReactNode}){
 const {pathname}=useLocation();
 const [preference,setPreference]=useState<Preference>(()=>{try{const p=localStorage.getItem('tu-quality');return ['high','balanced','lite'].includes(p||'')?p as Mode:'auto'}catch{return 'auto'}});
 const [mode,setMode]=useState<Mode>('balanced');
 const [reduced,setReduced]=useState(false);
 useEffect(()=>{
  const media=matchMedia('(prefers-reduced-motion: reduce)');
  const nav=navigator as Navigator&{deviceMemory?:number;connection?:{saveData?:boolean;effectiveType?:string;addEventListener?:Function;removeEventListener?:Function}};
  // Do not initialize a GPU just to classify a CSS scene. Actual context support is
  // verified by the deferred renderer when a licensed GLB is configured.
  let gpu='WebGLRenderingContext' in window;
  const assess=()=>{setReduced(media.matches);const constrained=media.matches||!gpu||nav.connection?.saveData||/^(slow-2g|2g)$/.test(nav.connection?.effectiveType||'')||(nav.deviceMemory||8)<4||(nav.hardwareConcurrency||4)<4;const auto:Mode=constrained?'lite':(nav.hardwareConcurrency||4)>=8&&(nav.deviceMemory||8)>=8&&devicePixelRatio<=2?'high':'balanced';setMode(preference==='auto'?auto:preference)};
  assess();media.addEventListener('change',assess);nav.connection?.addEventListener?.('change',assess);
  let raf=0,start=0,count=0,slow=0,lastChange=-60000,visible=false;
  const hero=document.querySelector('.exhibition-hero');const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting});if(hero)observer.observe(hero);
  const unavailable=()=>{gpu=false;setMode('lite')};window.addEventListener('torque-webgl-unavailable',unavailable);
  const sample=(now:number)=>{if(!document.hidden&&visible){if(!start)start=now;count++;if(now-start>4000){const fps=count*1000/(now-start);slow=fps<28?slow+1:0;if(slow>=3&&now-lastChange>60000){setMode(m=>m==='high'?'balanced':'lite');lastChange=now;slow=0}count=0;start=now}}else{start=0;count=0}raf=requestAnimationFrame(sample)};
  if(hero)raf=requestAnimationFrame(sample);
  return()=>{cancelAnimationFrame(raf);observer.disconnect();window.removeEventListener('torque-webgl-unavailable',unavailable);media.removeEventListener('change',assess);nav.connection?.removeEventListener?.('change',assess)};
 },[preference,pathname]);
 useEffect(()=>{document.documentElement.dataset.quality=mode;document.documentElement.dataset.motion=reduced?'reduced':'full'},[mode,reduced]);
 return <QualityContext.Provider value={{mode,reduced}}>{children}<details className="quality-settings"><summary>VISUAL QUALITY</summary><label>Rendering preference<select value={preference} onChange={e=>{const p=e.target.value as Preference;setPreference(p);try{localStorage.setItem('tu-quality',p)}catch{}}}>{['auto','high','balanced','lite'].map(p=><option value={p} key={p}>{p.toUpperCase()}</option>)}</select></label><small>Active: {mode}. Motion follows your device preference. Sustained slow rendering may lower quality.</small></details></QualityContext.Provider>;
}
