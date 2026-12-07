export const productionData=import.meta.env.VITE_DATA_MODE==='production';
export const siteUrl=import.meta.env.VITE_SITE_URL||'';
export const publicReady=productionData&&!!import.meta.env.VITE_SUPABASE_URL&&!!import.meta.env.VITE_SUPABASE_ANON_KEY;
export const businessVerified=import.meta.env.VITE_BUSINESS_VERIFIED==='true';
