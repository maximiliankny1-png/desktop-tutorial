const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const b=await chromium.launch({args:['--allow-file-access-from-files']});const p=await b.newPage({viewport:{width:1080,height:1920}});
p.on('pageerror',e=>console.log('ERR',e.message));await p.goto('file://'+process.argv[2]);
for(let k=0;k<4;k++){const d=await p.evaluate(k=>shot(k),k);fs.writeFileSync(process.argv[3]+'/v'+k+'.jpg',Buffer.from(d.split(',')[1],'base64'));}
await b.close();})();
