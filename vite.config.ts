import {defineConfig} from 'vite';
export default defineConfig({build:{target:'es2022',sourcemap:false,manifest:true},ssr:{noExternal:['gsap','lucide-react']}});
