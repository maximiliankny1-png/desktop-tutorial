// Web/PWA icons: node web.js <chess67 dir>  ->  public/icons/*.png
// iOS rounds corners itself, so apple-touch-icon is square; "maskable" keeps the knight inside the 80% safe zone.
const {chromium}=require(process.argv[2]+'/node_modules/playwright-core');const fs=require('fs');const path=require('path');const m=require('./make.js');
const out=path.join(process.argv[2],'public','icons');fs.mkdirSync(out,{recursive:true});
const maskable=(size)=>{const s=size*0.6,o=(size-s)/2;return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}"><rect width="${size}" height="${size}" fill="${m.GREEN}"/>${m.mark(o+size*0.01,o-size*0.025,s,m.CREAM)}</svg>`};
const jobs=[['apple-touch-icon-v2.png',m.app(1024,{rounded:false}),180],['icon-192-v2.png',m.app(1024),192],['icon-512-v2.png',m.app(1024),512],['maskable-512-v2.png',maskable(1024),512],['maskable-192-v2.png',maskable(1024),192]];
(async()=>{const b=await chromium.launch({channel:'chrome'});const p=await b.newPage();
for(const [f,svg,s] of jobs){await p.setViewportSize({width:s,height:s});
 await p.setContent(`<html><body style="margin:0;background:transparent">${svg.replace('<svg ',`<svg style="display:block;width:${s}px;height:${s}px" `)}</body></html>`);
 await p.screenshot({path:path.join(out,f),omitBackground:true});}
await b.close();console.log('done',jobs.length)})();
