const allowed=new Set(['inventory_visit','motorcycle_view','whatsapp_click','phone_click','directions_click','appointment_request','enquiry_success','inventory_filter','comparison']);
declare global{interface Window{dataLayer?:unknown[];gtag?:(...args:unknown[])=>void}}
export function track(event:string){try{if(!allowed.has(event)||localStorage.getItem('tu-analytics')!=='yes')return;window.gtag?.('event',event,{send_page_view:false})}catch{}}
export function monitor(category:'javascript'|'image'|'api'|'enquiry'|'webgl'|'auth'){
 if(import.meta.env.VITE_MONITORING_ENABLED!=='true')return;
 // Deliberately exclude URLs, error text, form data, tokens and customer information.
 navigator.sendBeacon('/api/monitor',new Blob([JSON.stringify({category})],{type:'application/json'}));
}
