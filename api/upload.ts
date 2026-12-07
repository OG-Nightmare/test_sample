import {randomUUID} from 'node:crypto';
import {json,originAllowed,readBody,requireAdmin,service,uuid,type Request,type Response} from '../server/http.js';
import {processImage} from '../server/images.js';
export default async function handler(req:Request,res:Response){if(req.method!=='POST'&&req.method!=='DELETE')return json(res,405,{error:'Method not allowed.'});if(!originAllowed(req))return json(res,403,{error:'Request origin is not allowed.'});
 let paths:string[]=[];let imageId='';const db=()=>service();
 try{await requireAdmin(req);const body=await readBody(req,4300000);
  if(req.method==='DELETE'){if(!uuid(body.imageId))return json(res,400,{error:'Invalid image.'});const {data,error}=await db().from('motorcycle_images').select('id,variants').eq('id',body.imageId).single();if(error||!data)return json(res,404,{error:'Image not found.'});const {error:removeError}=await db().storage.from('motorcycles').remove([...Object.values(data.variants).map((v:any)=>v.path),data.id+'/original.webp']);if(removeError)throw removeError;const {error:deleteError}=await db().from('motorcycle_images').delete().eq('id',body.imageId);if(deleteError)throw deleteError;return json(res,200,{ok:true})}
  if(!uuid(body.motorcycleId)||typeof body.content!=='string'||!/^[A-Za-z0-9+/]+={0,2}$/.test(body.content))return json(res,400,{error:'Invalid upload.'});
  const {data:bike}=await db().from('motorcycles').select('id').eq('id',body.motorcycleId).single();if(!bike)return json(res,400,{error:'Save the motorcycle as a draft before adding photographs.'});
  const {count}=await db().from('motorcycle_images').select('id',{count:'exact',head:true}).eq('motorcycle_id',bike.id);if((count||0)>=20)return json(res,400,{error:'A motorcycle can have up to 20 photographs.'});
  const {original,outputs}=await processImage(Buffer.from(body.content,'base64'));imageId=randomUUID();
  const variants:Record<string,unknown>={};const files=[{path:imageId+'/original.webp',data:original},...outputs.map(out=>({path:`${imageId}/${out.size}.webp`,data:out.data}))];
  for(const file of files){const {error}=await db().storage.from('motorcycles').upload(file.path,file.data,{contentType:'image/webp',cacheControl:'31536000',upsert:false});if(error)throw error;paths.push(file.path)}
  for(const out of outputs)variants[out.size]={path:`${imageId}/${out.size}.webp`,width:out.width,height:out.height};
  const largest=outputs[outputs.length-1];const row={id:imageId,motorcycle_id:bike.id,url:`/api/image?id=${imageId}`,variants,width:largest.width,height:largest.height,position:count||0};
  const {error}=await db().from('motorcycle_images').insert(row);if(error)throw error;return json(res,200,{image:row});
 }catch(error){if(paths.length)await db().storage.from('motorcycles').remove(paths).catch(()=>{});const message=error instanceof Error?error.message:'';return json(res,message==='Unauthorized'?401:message==='Forbidden'?403:400,{error:message==='Unauthorized'||message==='Forbidden'?'Administrator access required.':'Upload failed. Use a valid JPEG, PNG, WebP or AVIF image and retry.'})}
}
