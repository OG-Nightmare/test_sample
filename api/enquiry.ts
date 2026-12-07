import {json,originAllowed,rateLimit,readBody,service,uuid,type Request,type Response} from '../server/http.js';
import {validateEnquiry} from '../server/validation.js';
export default async function handler(req:Request,res:Response){
 if(req.method!=='POST'){res.setHeader('Allow','POST');return json(res,405,{error:'Method not allowed.'})}
 if(!originAllowed(req))return json(res,403,{error:'Request origin is not allowed.'});
 try{
  if(!await rateLimit(req,'enquiry',5,600)){res.setHeader('Retry-After','600');return json(res,429,{error:'Too many requests. Please try again in ten minutes.'})}
  const body=await readBody(req);const invalid=validateEnquiry(body);if(invalid)return json(res,400,{error:invalid});
  const key=req.headers['idempotency-key'];if(!uuid(key))return json(res,400,{error:'Invalid request identifier.'});
  if(body.website)return json(res,400,{error:'Unable to accept this request.'});
  if(body.type==='Sell your bike demo'&&process.env.SELL_SERVICE_CONFIRMED!=='true')return json(res,400,{error:'This service is not currently available.'});
  if(!process.env.TURNSTILE_SECRET_KEY)return json(res,503,{error:'Enquiries are awaiting configuration. Please contact the showroom directly.'});
  if(typeof body.token!=='string'||body.token.length>2048)return json(res,400,{error:'Please complete verification.'});
  const check=await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify',{method:'POST',body:new URLSearchParams({secret:process.env.TURNSTILE_SECRET_KEY,response:body.token}),signal:AbortSignal.timeout(8000)}).then(r=>r.json());
  if(!check.success||check.hostname!==new URL(process.env.SITE_URL!).hostname||check.action!=='enquiry')return json(res,400,{error:'Verification expired. Please try again.'});
  const db=service();let motorcycleId=null;
  if(body.bikeId){if(!uuid(body.bikeId))return json(res,400,{error:'Invalid motorcycle.'});const {data}=await db.from('motorcycles').select('id').eq('id',body.bikeId).eq('published',true).eq('archived',false).maybeSingle();if(!data)return json(res,400,{error:'This motorcycle is no longer listed.'});motorcycleId=data.id}
  const {error}=await db.rpc('submit_enquiry',{payload:{request_key:key,name:body.name.trim(),phone:body.phone.trim(),message:body.message.trim(),type:body.type,motorcycle_id:motorcycleId}});
  if(error)throw error;
  return json(res,200,{ok:true});
 }catch{return json(res,503,{error:'Your request could not be confirmed. Please retry; repeated attempts use the same request identifier.'})}
}
