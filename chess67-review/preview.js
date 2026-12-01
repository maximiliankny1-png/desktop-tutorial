const {chromium}=require('playwright');const fs=require('fs');
const dir=process.argv[2],out=process.argv[3];
const rows=['rnbqkbnr','pppppppp','8','8','8','8','PPPPPPPP','RNBQKBNR'];
const svg=n=>'data:image/svg+xml;base64,'+fs.readFileSync(`${dir}/${n}.svg`).toString('base64');
let cells='';rows.forEach((r,y)=>{let x=0;for(const ch of r){if(/\d/.test(ch)){for(let i=0;i<+ch;i++){cells+=`<div class="${(x+y)%2?'d':'l'}"></div>`;x++}}else{const c=ch===ch.toUpperCase()?'w':'b';cells+=`<div class="${(x+y)%2?'d':'l'}"><img src="${svg(c+ch.toUpperCase())}"></div>`;x++}}});
const html=`<style>body{margin:0;background:#1e1e1e}.b{display:grid;grid-template-columns:repeat(8,90px)}.b div{width:90px;height:90px}.l{background:#eeeed2}.d{background:#769656}img{width:90px;height:90px}</style><div class="b">${cells}</div>`;
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:720,height:720},deviceScaleFactor:1});await p.setContent(html);await p.screenshot({path:out});await b.close()})();
