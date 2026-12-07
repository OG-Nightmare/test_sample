import sharp from 'sharp';
import fs from 'node:fs/promises';
await fs.mkdir('public/optimized',{recursive:true});
const names=['z900','cbr600rr','super-meteor-650','zx10r','hayabusa','s1000rr'];
const report=[];
for(let i=0;i<names.length;i++)for(const width of [320,512]){
 const file=`public/optimized/${names[i]}-${width}.webp`;
 await sharp('public/showcase/motorcycles.png').extract({left:i%3*512,top:Math.floor(i/3)*512,width:512,height:512}).resize(width).webp({quality:88,alphaQuality:95,effort:6}).toFile(file);
 report.push({file,bytes:(await fs.stat(file)).size});
}
for(const width of [320,640,960,1536]){
 const file=`public/optimized/hero-${width}.webp`;
 await sharp('public/hero.png').resize({width,withoutEnlargement:true}).webp({quality:84,effort:6}).toFile(file);
 report.push({file,bytes:(await fs.stat(file)).size});
}
await fs.writeFile('public/optimized/manifest.json',JSON.stringify({source:'Original generated concept artwork; not actual inventory',assets:report},null,2));
console.log(JSON.stringify(report));
