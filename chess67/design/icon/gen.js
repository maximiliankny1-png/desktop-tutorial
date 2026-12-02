const {chromium}=require(process.argv[2]+'/node_modules/playwright-core');const fs=require('fs');const path=require('path');const m=require('./make.js');const av=require('./avatars.js');
const out=process.argv[3];fs.mkdirSync(out,{recursive:true});
const jobs=[['icon-1024.png',m.app(1024,{pad:0}),1024],['icon-1024-square.png',m.app(1024,{rounded:false}),1024]];
const dens={mdpi:1,hdpi:1.5,xhdpi:2,xxhdpi:3,xxxhdpi:4};
for(const [d,f] of Object.entries(dens)){jobs.push([`mipmap-${d}/ic_launcher.png`,m.app(1024),48*f]);jobs.push([`mipmap-${d}/ic_launcher_round.png`,m.circle(1024),48*f]);jobs.push([`mipmap-${d}/ic_launcher_foreground.png`,m.fg(432),108*f]);}
(async()=>{const b=await chromium.launch({channel:'chrome'});const p=await b.newPage();
for(const [f,svg,s] of jobs){fs.mkdirSync(path.dirname(path.join(out,f)),{recursive:true});await p.setViewportSize({width:s,height:s});
 await p.setContent(`<html><body style="margin:0;background:transparent">${svg.replace('<svg ',`<svg style="display:block;width:${s}px;height:${s}px" `)}</body></html>`);
 await p.screenshot({path:path.join(out,f),omitBackground:true});}
await b.close();
fs.writeFileSync(path.join(out,'favicon.svg'),m.app(512));fs.writeFileSync(path.join(out,'you.svg'),av.you);fs.writeFileSync(path.join(out,'sev.svg'),av.sev);console.log('done',jobs.length)})();
