import fs from 'node:fs';
let css=fs.readFileSync('src/style.css','utf8');if(css.startsWith('0,600'))css=css.slice(css.indexOf('\n')+1);fs.writeFileSync('src/style.css',css);
fs.appendFileSync('src/production.css',`
.exhibition-garage-title>.mono,.exhibition-garage-title>.mono.subtle,.garage-exhibit-caption>.mono,.garage-lineup button>.mono,.why-torque-points article>.mono{color:#b4a18b}
.showroom-intro>.mono,.showroom-copy>.mono,.showroom-copy>.mono:last-child,.showroom-copy p{color:#50554a}.showroom-rating>strong>span,.showroom-copy h2 em{color:#626858}.engineering-heading>.mono{color:#50514b}
`);
