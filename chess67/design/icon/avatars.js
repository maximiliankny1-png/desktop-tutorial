const m=require('./make.js');
// Pawn in the same flat style (100 box)
const PAWN='M50 16 a12.5 12.5 0 0 1 8.6 21.6 C62 39 64 41.5 64 44.5 C64 47 62 48.5 59.5 48.5 L58 48.5 C59 58 63 66 70 74 L70 84 L30 84 L30 74 C37 66 41 58 42 48.5 L40.5 48.5 C38 48.5 36 47 36 44.5 C36 41.5 38 39 41.4 37.6 A12.5 12.5 0 0 1 50 16 Z';
const BASE='M27 84 h46 a4 4 0 0 1 4 4 v1 a2 2 0 0 1 -2 2 h-50 a2 2 0 0 1 -2 -2 v-1 a4 4 0 0 1 4 -4 Z';
const sq=(bg,inner)=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256"><rect width="256" height="256" rx="58" fill="${bg}"/>${inner}</svg>`;
exports.you=sq(m.GREEN,`<g transform="translate(10 6) scale(2.27)" fill="${m.CREAM}"><path d="${PAWN}"/><path d="${BASE}"/></g>`);
exports.sev=sq('#2c2a26',m.mark(30,22,200,m.CREAM,'#2c2a26'));
