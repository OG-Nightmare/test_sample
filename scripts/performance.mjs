import lighthouse from 'lighthouse';
import {launch} from 'chrome-launcher';
import fs from 'node:fs/promises';
const label=process.argv[2]||'optimized';
const url=process.env.TEST_URL||'http://localhost:5182';
await fs.mkdir(`artifacts/${label}`,{recursive:true});
const results=[];
for(const mode of ['desktop','mobile'])for(let run=1;run<=2;run++){
 const chrome=await launch({chromePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',chromeFlags:['--headless','--disable-dev-shm-usage']});
 try{
  const result=await lighthouse(url,{port:chrome.port,output:'json',logLevel:'error',onlyCategories:['performance','accessibility','best-practices','seo']},mode==='desktop'?{extends:'lighthouse:default',settings:{formFactor:'desktop',screenEmulation:{mobile:false,width:1440,height:960,deviceScaleFactor:1,disabled:false},throttling:{rttMs:40,throughputKbps:10240,cpuSlowdownMultiplier:1,requestLatencyMs:0,downloadThroughputKbps:0,uploadThroughputKbps:0}}}:undefined);
  const lhr=result.lhr;
  await fs.writeFile(`artifacts/${label}/${mode}-${run}.json`,JSON.stringify(lhr,null,2));
  const row={mode,run,scores:Object.fromEntries(Object.entries(lhr.categories).map(([k,v])=>[k,Math.round(v.score*100)])),metrics:Object.fromEntries(['largest-contentful-paint','cumulative-layout-shift','total-blocking-time','speed-index','total-byte-weight'].map(k=>[k,lhr.audits[k]?.numericValue])),failures:Object.values(lhr.audits).filter(a=>a.score!==null&&a.score<.9).map(a=>({id:a.id,title:a.title,value:a.displayValue}))};
  results.push(row);console.log(JSON.stringify(row));
 }finally{await chrome.kill()}
}
await fs.writeFile(`artifacts/${label}/summary.json`,JSON.stringify(results,null,2));
