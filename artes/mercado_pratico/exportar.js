// Uso: node exportar.js  -> gera os PNGs em entregas/mercado_pratico
const {chromium}=require('playwright'),path=require('path');(async()=>{const b=await chromium.launch();
for(const [n,h] of [['feed',1350],['story',1920]]){const p=await b.newPage({viewport:{width:1080,height:h},deviceScaleFactor:2});
await p.goto('file://'+path.join(__dirname,'arte.html')+'#'+n);await p.evaluate(()=>document.fonts.ready);
await p.screenshot({path:path.join(__dirname,'../../entregas/mercado_pratico',`heineken_${n}.png`)})}await b.close()})()
