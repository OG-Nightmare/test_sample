import fs from 'node:fs/promises';
import path from 'node:path';
import {render} from '../server-render/entry-server.js';
import {clients,type Request,type Response} from '../server/http.js';
import {seo,safeJson} from '../server/seo.js';
let shell:string|undefined;
const fields='id,slug,make,model,variant,category,year,registration_year,cc,km,owners,registration_state,price,price_on_request,description,condition_notes,service_history,documentation,modifications,status,featured,published,motorcycle_images(id,url,position,variants)';
const bike=(r:any)=>({...r,priceOnRequest:r.price_on_request,conditionNotes:r.condition_notes,serviceHistory:r.service_history,images:[...(r.motorcycle_images||[])].sort((a,b)=>a.position-b.position).map(i=>i.url)});
export default async function handler(req:Request,res:Response){if(req.method!=='GET'&&req.method!=='HEAD'){res.statusCode=405;return res.end()}
 const url=new URL(req.url||'/','https://local.invalid');const route=url.searchParams.get('path')||url.pathname;const pathname=route.split('?')[0];let status=200;let snapshot:any;const known=['/','/inventory','/about','/contact','/privacy','/admin','/sell'];if(!known.includes(pathname)&&!/^\/(motorcycle|showcase)\/[a-z0-9-]+$/.test(pathname))status=404;
 try{if(process.env.VITE_DATA_MODE==='production'&&!pathname.startsWith('/admin')){const db=clients();let query=db.from('motorcycles').select(fields).eq('published',true).eq('archived',false);if(pathname.startsWith('/motorcycle/'))query=query.eq('slug',pathname.split('/').pop());else query=query.order('created_at',{ascending:false}).limit(24);const [inventory,settings]=await Promise.all([query,db.from('business_settings').select('value').eq('id',1).maybeSingle()]);if(inventory.error||settings.error)throw new Error('Database unavailable');snapshot={bikes:(inventory.data||[]).map(bike),settings:settings.data?.value||{name:'TORQUE UNLIMITED',phone:'',whatsapp:'',address:'A-4, Inder Puri, New Delhi, Delhi 110012',hours:'Tuesday – Sunday: 11 AM – 8 PM · Monday: Closed',rating:'',reviews:'',instagram:'',description:''}};if(pathname.startsWith('/motorcycle/')&&!snapshot.bikes.length)status=404}
  if(!shell)shell=await fs.readFile(path.join(process.cwd(),'dist/index.html'),'utf8');
  const body=await render(pathname+url.search,snapshot);const head=seo(pathname,snapshot,status);
  let html=shell.replace(/<title>[\s\S]*?<\/title>/,'').replace(/<meta name="description"[^>]*>/,'').replace(/<meta name="robots"[^>]*>/,'').replace('</head>',head+'</head>').replace('<div id="root"></div>',`<div id="root">${body}</div>${snapshot?`<script id="public-data" type="application/json">${safeJson(snapshot)}</script>`:''}`);
  if(pathname!=='/')html=html.replace(/<link rel="preload" as="image"[^>]*>/,'');
  res.statusCode=status;res.setHeader('Content-Type','text/html; charset=utf-8');res.setHeader('Cache-Control',pathname==='/admin'?'private, no-store':'public, max-age=0, s-maxage=30, stale-while-revalidate=30');if(process.env.VERCEL_ENV!=='production'||process.env.BUSINESS_VERIFIED!=='true'||/^\/(admin|showcase|sell)/.test(pathname)||status===404)res.setHeader('X-Robots-Tag','noindex, nofollow');res.end(req.method==='HEAD'?'':html);
 }catch{res.statusCode=503;res.setHeader('Cache-Control','no-store');res.setHeader('Content-Type','text/html; charset=utf-8');res.setHeader('X-Robots-Tag','noindex');res.end('<!doctype html><html lang="en"><meta charset="utf-8"><title>Torque Unlimited — temporarily unavailable</title><h1>The showroom is temporarily unavailable.</h1><p>Please retry shortly.</p><a href="/">Retry</a></html>')}
}
