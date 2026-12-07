import fs from 'node:fs';
let css=fs.readFileSync('src/style.css','utf8');css=css.replace(/@import url\('https:\/\/fonts.googleapis[^;]+;/g,'');fs.writeFileSync('src/style.css',css);
fs.appendFileSync('src/production.css',`
.showcase-tile-specs,.showcase-caption,.showcase-tile-top,.showcase-section-head .mono,.showcase-tile-info .mono{color:#b0a699}
.engineering-heading p,.engineering-chapter p,.engineering .mono.muted{color:#50514b}.engineering-heading h2 em{color:#65665f}.discovery-panel button>.mono{color:#a5a7a9}
.engineering{content-visibility:visible;contain-intrinsic-size:none}
.motorcycle-webgl{position:absolute;left:50%;top:48%;width:clamp(480px,48vw,750px);height:100%;transform:translate(-50%,-50%);z-index:11}.motorcycle-webgl canvas{width:100%;height:100%}.has-webgl .staged-bike.is-focused .bike-cutout{opacity:0}
.exhibition-hero:not(.stage-ready) .staged-bike{opacity:.25;transform:scale(.32) translateY(-120px)}.exhibition-hero:not(.stage-ready) .staged-bike.is-focused{opacity:1;transform:translateY(20px);z-index:10}.exhibition-hero:not(.stage-ready) .staged-bike[data-model=cbr600rr]{opacity:.55;transform:translate(30vw,-54px) scale(.55)}.exhibition-hero:not(.stage-ready) .staged-bike[data-model=s1000rr]{opacity:.55;transform:translate(-30vw,-54px) scale(.55)}
@media(max-width:650px){.motorcycle-webgl{width:100%;height:450px;top:42%}.exhibition-hero:not(.stage-ready) .staged-bike.is-focused{transform:none}}
`);
