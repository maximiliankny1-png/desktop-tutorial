const {KNIGHT,EYE,BASE,MANE,NOSTRIL}=require('./knight.js');
const GREEN='#24503a',CREAM='#f4eedf';
// mark(x,y,s): knight drawn in a 100-box scaled by s/100 at (x,y)
const mark=(x,y,s,fill,bg=GREEN)=>`<g transform="translate(${x} ${y}) scale(${s/100})"><path fill="${fill}" fill-rule="evenodd" d="${KNIGHT} ${EYE} ${NOSTRIL}"/><path fill="${fill}" d="${BASE}"/><path d="${MANE}" fill="none" stroke="${bg}" stroke-width="3.6" stroke-linecap="round"/></g>`;
exports.app=(size=1024,{rounded=true,pad=0}={})=>{const r=rounded?size*0.225:0;const s=size*0.76;const o=(size-s)/2;
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" width="${size}" height="${size}">${rounded?`<rect x="${pad}" y="${pad}" width="${size-2*pad}" height="${size-2*pad}" rx="${r}" fill="${GREEN}"/>`:`<rect width="${size}" height="${size}" fill="${GREEN}"/>`}${mark(o+size*0.025,o-size*0.035,s,CREAM)}</svg>`};
exports.circle=(size=1024)=>{const s=size*0.66,o=(size-s)/2;return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}"><circle cx="${size/2}" cy="${size/2}" r="${size/2}" fill="${GREEN}"/>${mark(o+size*0.01,o-size*0.03,s,CREAM)}</svg>`};
// adaptive foreground: 108dp canvas, keep the mark inside the 66dp safe zone
exports.fg=(size=432)=>{const s=size*0.62,o=(size-s)/2;return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}">${mark(o+size*0.008,o-size*0.02,s,CREAM)}</svg>`};
exports.GREEN=GREEN;exports.CREAM=CREAM;exports.mark=mark;
