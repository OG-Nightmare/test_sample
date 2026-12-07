import {lazy, Suspense, useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties} from 'react';
import {Link, useLocation} from 'react-router';
import {ArrowUpRight, ArrowRight, ArrowDown, ChevronLeft, ChevronRight, Pause, Play, MapPin} from 'lucide-react';
import gsap from 'gsap';
import {showcaseModels, SHOWCASE_ASSET, SHOWCASE_CYCLE_MS, type ShowcaseModel} from './showcase-data';
import './showcase.css';
import {useQuality} from './Quality';
import modelManifest from './model-manifest.json';
const MotorcycleScene=lazy(()=>import('./MotorcycleScene'));
const modelAssets=modelManifest as Record<string,string>;

const pad=(n:number)=>String(n).padStart(2,'0');

export function ModelArtwork({model,className='',label=true}:{model:ShowcaseModel;className?:string;label?:boolean}) {
  const src=model.image||`/optimized/${model.id}-512.webp`;
  return <div className={`model-artwork ${className}`} aria-hidden={label?undefined:true}><img src={src} srcSet={model.image?undefined:`/optimized/${model.id}-320.webp 320w, /optimized/${model.id}-512.webp 512w`} sizes={className.includes('bike-cutout')?'(max-width:650px) 100vw, 48vw':'(max-width:650px) 80vw, 33vw'} width="512" height="512" decoding="async" loading={className.includes('bike-')?'eager':'lazy'} fetchPriority={model.id==='z900'&&className==='bike-cutout'?'high':'auto'} alt={label?`${model.make} ${model.model} — representative AI concept illustration`:''}/></div>;
}

function Tachometer({paused,onPause,progressRef,modeRef}:{paused:boolean;onPause:()=>void;progressRef:React.RefObject<HTMLDivElement|null>;modeRef:React.RefObject<HTMLSpanElement|null>}) {
  return <div className="exhibition-tachometer">
    <div className="tach-label"><span className="mono">NEXT MACHINE <i>/</i> AUTO SEQUENCE</span><button onClick={onPause} aria-label={paused?'Play showcase':'Pause showcase'}>{paused?<Play size={13}/>:<Pause size={13}/>}<span>{paused?'PLAY':'PAUSE'}</span></button></div>
    <div className="tach-display" ref={progressRef} style={{'--rev':0} as CSSProperties} aria-hidden="true">
      <svg viewBox="0 0 620 80" className="tach-track">
        {Array.from({length:48},(_,i)=><path key={i} d={`M${20+i*12} ${56-Math.min(i,18)*1.3} l5 -19 h6 l-5 19z`} fill={i>37?'#713222':'#454342'}/>)}
        {[0,2,4,6,8,10,12,14].map((n,i)=><text x={20+i*80} y={79-Math.min(i*6.66,18)*1.3} key={n} fill={i>5?'#e58155':'#9b9790'}>{n}</text>)}
      </svg>
      <div className="tach-fill"><svg viewBox="0 0 620 80">{Array.from({length:48},(_,i)=><path key={i} d={`M${20+i*12} ${56-Math.min(i,18)*1.3} l5 -19 h6 l-5 19z`} fill={i>37?'#fa6037':i>30?'#e9b886':'#e5e1d4'}/>)}</svg></div>
      <div className="tach-redline"/>
    </div>
    <div className="tach-caption mono"><span ref={modeRef}>IGNITION SEQUENCE</span><span>SHOWCASE TIMER · NOT ENGINE RPM</span></div>
  </div>;
}

export function ExhibitionHero() {
  const {mode:quality}=useQuality();
  const [webglReady,setWebglReady]=useState<string|null>(null);
  const [visible,setVisible]=useState(true);
  const root=useRef<HTMLElement>(null);
  const scene=useRef<HTMLDivElement>(null);
  const wordmark=useRef<HTMLHeadingElement>(null);
  const copy=useRef<HTMLDivElement>(null);
  const vehicleRefs=useRef<(HTMLButtonElement|null)[]>([]);
  const meter=useRef<HTMLDivElement>(null);
  const selector=useRef<HTMLDivElement>(null);
  const mode=useRef<HTMLSpanElement>(null);
  const clock=useRef(0);
  const inView=useRef(true);
  const startup=useRef(typeof sessionStorage==='undefined'||sessionStorage.getItem('tu-ignited')!=='yes');
  const reduced=useRef(false);
  const pointerStart=useRef<number|null>(null);
  const [active,setActive]=useState(0);
  const [paused,setPaused]=useState(false);
  const [focusPaused,setFocusPaused]=useState(false);
  const model=showcaseModels[active];

  const select=useCallback((index:number)=>{
    clock.current=0;
    startup.current=false;
    meter.current?.style.setProperty('--rev','0');
    root.current?.classList.remove('at-redline');
    setActive((index+showcaseModels.length)%showcaseModels.length);
  },[]);

  useEffect(()=>{
    const query=matchMedia('(prefers-reduced-motion: reduce)');
    const preference=()=>{reduced.current=query.matches;if(query.matches){setPaused(true);startup.current=false;root.current?.style.setProperty('--illumination','1')}};
    preference();query.addEventListener('change',preference);
    const observer=new IntersectionObserver(([entry])=>{inView.current=entry.isIntersecting;setVisible(entry.isIntersecting)},{threshold:.2});
    if(root.current)observer.observe(root.current);
    return()=>{query.removeEventListener('change',preference);observer.disconnect()};
  },[]);

  useEffect(()=>{
    if(paused||focusPaused||!visible){if(mode.current)mode.current.textContent=paused?'MANUAL VIEWING':focusPaused?'INTERACTION PAUSED':'SEQUENCE STANDBY';return}
    let frame=0;let previous=performance.now();let lastCaption=0;
    const tick=(now:number)=>{
      const delta=Math.min(now-previous,80);previous=now;
      const stopped=paused||focusPaused||!inView.current||document.hidden;
      if(!stopped){
        clock.current+=delta;
        const duration=startup.current?1650:SHOWCASE_CYCLE_MS;
        const progress=Math.min(clock.current/duration,1);
        meter.current?.style.setProperty('--rev',String(progress));
        root.current?.style.setProperty('--rev',String(progress));
        if(startup.current)root.current?.style.setProperty('--illumination',String(.58+progress*.42));
        if(mode.current&&now-lastCaption>100){lastCaption=now;mode.current.textContent=startup.current?'IGNITION SEQUENCE':progress>.82?'APPROACHING REDLINE':`${((duration-clock.current)/1000).toFixed(1)}s TO NEXT EXHIBIT`;}
        root.current?.classList.toggle('at-redline',progress>.82);
        if(progress>=1){
          clock.current=0;
          if(startup.current){startup.current=false;sessionStorage.setItem('tu-ignited','yes');root.current?.classList.add('ignited')}
          else setActive(i=>(i+1)%showcaseModels.length);
        }
      }else if(mode.current)mode.current.textContent=paused?'MANUAL VIEWING':focusPaused?'INTERACTION PAUSED':'SEQUENCE STANDBY';
      frame=requestAnimationFrame(tick);
    };
    frame=requestAnimationFrame(tick);
    return()=>cancelAnimationFrame(frame);
  },[paused,focusPaused,visible]);

  useLayoutEffect(()=>{
    reduced.current=matchMedia('(prefers-reduced-motion: reduce)').matches;
    const control=selector.current?.children[active] as HTMLElement|undefined;
    if(control&&selector.current)selector.current.scrollTo({left:control.offsetLeft-(selector.current.clientWidth-control.clientWidth)/2,behavior:reduced.current?'instant':'smooth'});
    const mm=gsap.matchMedia();
    const arrange=()=>{
      root.current?.classList.add("stage-ready");
      const width=root.current?.clientWidth||innerWidth;
      const compact=width<650;
      const positions=compact
        ? [{x:0,y:0,scale:1,opacity:1,blur:0},{x:width*.43,y:-75,scale:.55,opacity:.56,blur:.3},{x:width*.5,y:-140,scale:.32,opacity:.26,blur:1},{x:0,y:-160,scale:.22,opacity:.16,blur:1.5},{x:-width*.5,y:-140,scale:.32,opacity:.26,blur:1},{x:-width*.43,y:-75,scale:.55,opacity:.56,blur:.3}]
        : [{x:0,y:20,scale:1,opacity:1,blur:0},{x:width*.315,y:-54,scale:.55,opacity:.55,blur:.35},{x:width*.415,y:-110,scale:.32,opacity:.24,blur:1.5},{x:0,y:-145,scale:.23,opacity:.13,blur:2},{x:-width*.415,y:-110,scale:.32,opacity:.24,blur:1.5},{x:-width*.315,y:-54,scale:.55,opacity:.55,blur:.35}];
      vehicleRefs.current.forEach((element,i)=>{
        if(!element)return;
        const slot=(i-active+showcaseModels.length)%showcaseModels.length;
        const p=positions[slot];
        element.style.zIndex=String(slot===0?10:slot===1||slot===5?5:2);
        gsap.to(element,{x:p.x,y:p.y,scale:p.scale,opacity:p.opacity,filter:`blur(${p.blur}px) brightness(${slot===0?1:.7})`,duration:reduced.current?0:1.15,ease:'power3.inOut',overwrite:true});
      });
    };
    arrange();
    const observer=new ResizeObserver(arrange);if(root.current)observer.observe(root.current);
    mm.add('(prefers-reduced-motion: no-preference)',()=>{
      const ctx=gsap.context(()=>{
        gsap.fromTo(wordmark.current,{y:30,opacity:0},{y:0,opacity:1,duration:.9,ease:'power3.out'});
        gsap.fromTo(copy.current,{y:12,opacity:.2},{y:0,opacity:1,duration:.7,delay:.15});
        gsap.fromTo('.exhibit-sweep',{xPercent:-120,opacity:.55},{xPercent:120,opacity:0,duration:1.2,ease:'power2.inOut'});
        gsap.fromTo('.platform-ring',{'--turn':`${active*45-45}deg`},{'--turn':`${active*45}deg`,duration:1.3,ease:'power3.inOut'});
      },root);return()=>ctx.revert();
    });
    return()=>{observer.disconnect();mm.revert();vehicleRefs.current.forEach(el=>el&&gsap.killTweensOf(el))};
  },[active]);

  const parallax=(event:React.PointerEvent<HTMLElement>)=>{
    if(event.pointerType!=='mouse'||reduced.current||quality==='lite')return;
    const rect=event.currentTarget.getBoundingClientRect();
    const x=(event.clientX-rect.left)/rect.width-.5;
    const y=(event.clientY-rect.top)/rect.height-.5;
    gsap.to(scene.current,{x:x*18,y:y*10,rotateY:x*1.2,duration:1.3,ease:'power2.out',overwrite:true});
    root.current?.style.setProperty('--spot-x',`${50+x*25}%`);
  };

  return <section className={"exhibition-hero"+(webglReady&&webglReady===modelAssets[model.id]?" has-webgl":"")} ref={root} aria-label="Interactive six-motorcycle exhibition" onPointerMove={parallax} onPointerLeave={()=>gsap.to(scene.current,{x:0,y:0,rotateY:0,duration:1})} onFocusCapture={()=>setFocusPaused(true)} onBlurCapture={event=>{if(!event.currentTarget.contains(event.relatedTarget))setFocusPaused(false)}} onKeyDown={event=>{if(event.target instanceof HTMLInputElement)return;if(event.key==='ArrowRight'){event.preventDefault();select(active+1)}if(event.key==='ArrowLeft'){event.preventDefault();select(active-1)}}}>
    <div className="exhibition-architecture" aria-hidden="true"><div className="exhibition-wall"/><div className="exhibition-light-line"/><div className="exhibition-beam beam-left"/><div className="exhibition-beam beam-right"/><div className="exhibition-haze"/></div>
    <div className="exhibition-eyebrow mono"><span><i/> THE TORQUE EXHIBITION</span><span>NEW DELHI / SIX MACHINES. ONE PASSION.</span></div>
    <div className="exhibition-wordmark"><span className="mono">{model.make.toUpperCase()} / THE PERFORMANCE EDIT</span><h1 ref={wordmark} className={model.wordmark.length>10?'long-name':''}>{model.wordmark}</h1></div>
    <div className="exhibition-scene" ref={scene} onTouchStart={event=>pointerStart.current=event.touches[0].clientX} onTouchEnd={event=>{if(pointerStart.current===null)return;const distance=event.changedTouches[0].clientX-pointerStart.current;pointerStart.current=null;if(Math.abs(distance)>50)select(active+(distance<0?1:-1))}}>
      {quality!=="lite"&&visible&&modelAssets[model.id]&&<Suspense fallback={null}><MotorcycleScene url={modelAssets[model.id]} nextUrl={modelAssets[showcaseModels[(active+1)%6].id]} quality={quality} running={!paused&&!focusPaused} onReady={setWebglReady}/></Suspense>}<div className="exhibition-platform" aria-hidden="true"><div className="platform-ring"/><div className="platform-inner-ring"/><span>TORQUE UNLIMITED / EXHIBITION 01</span></div>
      {showcaseModels.map((bike,i)=><button className={'staged-bike '+(active===i?'is-focused':'')} ref={el=>{vehicleRefs.current[i]=el}} key={bike.id} onClick={()=>{if(active!==i)select(i)}} aria-label={`Focus ${bike.make} ${bike.model}`} aria-pressed={active===i} tabIndex={active===i?0:-1} data-model={bike.id}>
        <ModelArtwork model={bike} label={false} className="bike-reflection"/>
        <ModelArtwork model={bike} label={false} className="bike-cutout"/>
        <div className="exhibit-sweep"/>
        <span className="background-bike-label mono">{pad(i+1)} / {bike.model}<ArrowUpRight size={12}/></span>
      </button>)}
    </div>
    <div className="exhibition-callout callout-engine" ref={copy}><span className="mono">01 / THE HEART</span><strong>{model.cc}<small>CC</small></strong><p>{model.configuration}</p><div className="callout-rule"/></div>
    <div className="exhibition-callout callout-character"><span className="mono">02 / THE CHARACTER</span><strong>{model.category}</strong><p>{model.characterTag}</p><div className="callout-rule"/></div>
    <div className="exhibition-summary"><span className="mono">BEYOND THE REDLINE.</span><p key={active}>{model.character}</p><Link to={`/showcase/${model.id}`} className="text-link">EXPLORE THIS MACHINE <ArrowUpRight size={16}/></Link></div>
    <div className="exhibition-cta"><Link className="btn primary" to="/inventory">EXPLORE THE COLLECTION <ArrowUpRight size={17}/></Link><a className="text-link" href="#garage">ENTER THE GARAGE <ArrowDown size={15}/></a></div>
    <div className="exhibition-console"><div className="exhibition-current"><span className="mono">NOW ON THE PLATFORM</span><div><b>{pad(active+1)}</b><span>/ 06</span><div><strong>{model.make}</strong><span>{model.model}</span></div></div></div><Tachometer paused={paused} onPause={()=>{setPaused(p=>!p);setFocusPaused(false)}} progressRef={meter} modeRef={mode}/><div className="exhibition-navigation"><button aria-label="Previous motorcycle" onClick={()=>select(active-1)}><ChevronLeft size={21}/></button><button aria-label="Next motorcycle" onClick={()=>select(active+1)}><ChevronRight size={21}/></button><span className="mono">EXPLORE THE LINEUP</span></div></div>
    <div className="exhibition-selector" ref={selector} role="group" aria-label="Choose a showcase motorcycle">{showcaseModels.map((bike,i)=><button key={bike.id} className={active===i?'active':''} onClick={()=>select(i)} aria-pressed={active===i}><span>{pad(i+1)}</span><strong>{bike.model}</strong><i/></button>)}</div>
    <div className="exhibition-disclaimer mono"><span>AI CONCEPT ARTWORK · ILLUSTRATIVE SPECIFICATIONS · NOT LIVE INVENTORY</span><a href="#collection">CONTINUE EXPLORING <ArrowDown size={11}/></a></div>
  </section>;
}

export function ShowcaseCollection(){return <section className="showcase-collection" id="collection"><div className="showcase-section-head"><div><span className="mono">01 / SIX PERSONALITIES. ONE PASSION.</span><h2>CHOOSE YOUR<br/><em>OBSESSION.</em></h2></div><div><p>From a city street to the long way home.<br/>Meet the six machines in our exhibition.</p><Link className="text-link" to="/inventory">BROWSE DEMO INVENTORY <ArrowUpRight size={16}/></Link></div></div><div className="showcase-collection-grid">{showcaseModels.map((bike,i)=><Link className="showcase-tile" key={bike.id} to={`/showcase/${bike.id}`}><div className="showcase-tile-top mono"><span>{pad(i+1)} / {bike.category}</span><span>DEMO EXHIBIT</span></div><div className="showcase-tile-image"><span aria-hidden="true">{bike.wordmark}</span><ModelArtwork model={bike}/></div><div className="showcase-tile-info"><div><span className="mono">{bike.make}</span><h3>{bike.model}</h3></div><ArrowUpRight size={23}/></div><div className="showcase-tile-specs mono"><span>{bike.cc} CC</span><span>{bike.configuration}</span><span>VIEW DETAILS ↗</span></div></Link>)}</div><p className="showcase-caption mono">REPRESENTATIVE GENERATED ARTWORK / ALL SIX EXHIBITS ARE DEMONSTRATION MODELS, NOT VERIFIED STOCK.</p></section>}

export function ExhibitionGarage(){const [selected,setSelected]=useState(3);const bike=showcaseModels[selected];return <section className="exhibition-garage" id="garage"><div className="exhibition-garage-title"><span className="mono">02 / AFTER HOURS. FULL THROTTLE.</span><h2>THE TORQUE<br/><em>GARAGE.</em></h2><p>Handpicked machines for riders<br/>who want more than transport.</p><span className="mono subtle">A CONCEPT OF THE COLLECTION TO COME.</span></div><div className="exhibition-garage-room"><div className="garage-light-rail"/><div className="garage-floor-grid"/><div className="garage-exhibit-image" key={selected}><ModelArtwork model={bike}/><ModelArtwork model={bike} label={false} className="garage-exhibit-reflection"/></div><div className="garage-exhibit-caption"><span className="mono">EXHIBIT {pad(selected+1)} / CONCEPT ARTWORK</span><h3>{bike.make} {bike.model}</h3><Link className="text-link" to={`/showcase/${bike.id}`}>STEP CLOSER <ArrowUpRight size={17}/></Link></div></div><div className="garage-lineup">{showcaseModels.map((model,i)=><button key={model.id} className={i===selected?'active':''} aria-pressed={i===selected} onClick={()=>setSelected(i)}><ModelArtwork model={model} label={false}/><span className="mono">{pad(i+1)} / {model.model}</span></button>)}</div></section>}

export function WhyTorque(){return <section className="why-torque"><div><span className="mono">03 / MORE THAN THE MACHINE</span><h2>WHY<br/>TORQUE <em>UNLIMITED.</em></h2><Link className="text-link" to="/about">MEET TORQUE <ArrowUpRight size={16}/></Link></div><div className="why-torque-points">{[['01','A shared passion','A destination for riders drawn to premium pre-owned motorcycles and the stories behind them.'],['02','A place to meet','Visit Inder Puri. See the motorcycle in person and take the conversation beyond a screen.'],['03','A clearer conversation','Discuss condition, ownership and available documents for each machine before your next move.']].map(([n,title,text])=><article key={n}><span className="mono">{n}</span><div><h3>{title}</h3><p>{text}</p></div><ArrowUpRight size={20}/></article>)}</div></section>}

export function ShowcaseDetail(){const id=useLocation().pathname.split('/').pop();const bike=showcaseModels.find(model=>model.id===id);if(!bike)return <section className="page-hero"><h1>EXHIBIT NOT FOUND.</h1><Link className="btn primary" to="/">RETURN TO THE EXHIBITION</Link></section>;return <article className="showcase-detail"><div className="showcase-detail-heading"><Link className="mono" to="/">← THE TORQUE EXHIBITION</Link><span className="mono">DEMONSTRATION MODEL / NOT VERIFIED STOCK</span><p className="mono">{bike.make}</p><h1>{bike.model}<em>.</em></h1></div><div className="showcase-detail-stage"><span className="detail-ghost" aria-hidden="true">{bike.wordmark}</span><ModelArtwork model={bike}/><span className="mono">REPRESENTATIVE AI CONCEPT ARTWORK</span></div><div className="showcase-detail-profile"><div><span className="mono">THE CHARACTER</span><h2>{bike.character}</h2><p>This exhibition explores the character of six motorcycles. The artwork and specifications are illustrative; this is not an available-stock listing, condition report or offer for sale.</p><div className="button-row"><Link className="btn primary" to="/inventory">BROWSE DEMO INVENTORY <ArrowUpRight size={17}/></Link><Link className="text-link" to="/contact">VISIT THE SHOWROOM <MapPin size={16}/></Link></div></div><dl>{[['DISPLACEMENT',`${bike.cc} CC`],['ENGINE LAYOUT',bike.configuration],['CATEGORY',bike.category],['EXHIBITION',bike.characterTag]].map(([name,value])=><div key={name}><dt className="mono">{name}</dt><dd>{value}</dd></div>)}</dl></div><div className="showcase-next"><span className="mono">CONTINUE THE EXHIBITION</span>{showcaseModels.filter(model=>model.id!==id).map(model=><Link key={model.id} to={`/showcase/${model.id}`}>{model.model}<ArrowRight size={16}/></Link>)}</div></article>}
