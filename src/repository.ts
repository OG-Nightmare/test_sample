import type {Bike,Settings} from './Experience';
import type {Lead} from './Store';
import {supabase} from './supabase';
export const fields='id,slug,make,model,variant,category,year,registration_year,cc,km,owners,registration_state,price,price_on_request,description,condition_notes,service_history,documentation,modifications,status,featured,published,archived,created_at,updated_at,motorcycle_images(id,url,variants,width,height,position)';
export function toBike(row:any):Bike{return {...row,registrationYear:row.registration_year,registrationState:row.registration_state,priceOnRequest:row.price_on_request,conditionNotes:row.condition_notes,serviceHistory:row.service_history,images:[...(row.motorcycle_images||[])].sort((a,b)=>a.position-b.position).map(i=>i.url),imageMeta:row.motorcycle_images||[]}}
export function toRecord(b:Bike){return {id:b.id,slug:b.slug,make:b.make,model:b.model,variant:b.variant||'',category:b.category,year:b.year,registration_year:b.registrationYear||null,cc:b.cc,km:b.km,owners:b.owners,registration_state:b.registrationState||'',price:b.price,price_on_request:!!b.priceOnRequest,description:b.description,condition_notes:b.conditionNotes||'',service_history:b.serviceHistory||'',documentation:b.documentation||'',modifications:b.modifications||'',status:b.status,featured:b.featured,published:b.published,archived:!!b.archived}}
export async function listBikes({admin=false,page=0,make='',category='',status='',search='',sort='recent',signal}:{admin?:boolean;page?:number;make?:string;category?:string;status?:string;search?:string;sort?:string;signal?:AbortSignal}={}){
 let query=supabase.from('motorcycles').select(fields,{count:'exact'}).eq('archived',false);
 if(!admin)query=query.eq('published',true);
 if(make)query=query.eq('make',make);if(category)query=query.eq('category',category);if(status)query=query.eq('status',status);
 if(search){const safe=search.replace(/[^\p{L}\p{N}\s-]/gu,'').slice(0,80);query=query.or(`make.ilike.%${safe}%,model.ilike.%${safe}%`)}
 query=query.order(sort==='recent'?'created_at':'price',{ascending:sort==='low'}).range(page*24,page*24+23);
 if(signal)query=query.abortSignal(signal);
 const {data,error,count}=await query;if(error)throw error;return {bikes:(data||[]).map(toBike),count:count||0};
}
export async function getBike(slug:string,signal?:AbortSignal){let query=supabase.from('motorcycles').select(fields).eq('slug',slug).eq('published',true).eq('archived',false);if(signal)query=query.abortSignal(signal);const {data,error}=await query.maybeSingle();if(error)throw error;return data?toBike(data):null}
export async function saveBike(b:Bike){const {error}=await supabase.rpc('save_motorcycle',{record:toRecord(b),image_urls:b.images});if(error)throw error}
export async function archiveBike(id:string){const {error}=await supabase.from('motorcycles').update({archived:true,published:false}).eq('id',id);if(error)throw error}
export async function getSettings(){const {data,error}=await supabase.from('business_settings').select('value').eq('id',1).maybeSingle();if(error)throw error;return data?.value as Settings|undefined}
export async function saveSettings(value:Settings){const {error}=await supabase.from('business_settings').upsert({id:1,value});if(error)throw error}
export async function getLeads(page=0){const {data,error}=await supabase.from('enquiries').select('id,name,phone,type,message,status,created_at').order('created_at',{ascending:false}).range(page*50,page*50+49);if(error)throw error;return (data||[]).map(r=>({...r,date:new Date(r.created_at).toLocaleString('en-IN')})) as Lead[]}
export async function updateLead(id:string,status:string){const {error}=await supabase.from('enquiries').update({status}).eq('id',id);if(error)throw error}
