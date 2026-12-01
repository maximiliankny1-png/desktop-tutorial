const {chromium}=require('playwright');const fs=require('fs');const dir=process.argv[2],out=process.argv[3];
const svg=n=>'data:image/svg+xml;base64,'+fs.readFileSync(`${dir}/${n}.svg`).toString('base64');
let h='<style>body{margin:0;background:#222;display:grid;grid-template-columns:repeat(6,170px)}div{width:170px;height:170px}img{width:170px}</style>';
for(const c of 'wb')for(const sq of ['#eeeed2','#769656'])for(const k of 'KQRBNP')h+=`<div style="background:${sq}"><img src="${svg(c+k)}"></div>`;
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1020,height:680}});await p.setContent(h);await p.screenshot({path:out});await b.close()})();
