// ---------- v3: scene transitions. A scene now flows out of the last one: a cross-dissolve when the story carries straight on,
// a dip (the old shot fades to black, the new one fades up) when time jumps. No more iris circles or hard cuts to black.
Object.assign(ENTER, { dark: 'dip', who: 'dissolve', deal: 'dip', bus: 'dissolve', road: 'dissolve', station: 'dissolve', ring: 'dissolve', bridge: 'dip', rails: 'dissolve', sea: 'dissolve', end: 'dip', title: 'dip' });
SHOTS.forEach((sh, i) => { if (i && sh.trans && sh.trans !== 'cut' && ENTER[SC[sh.si].id]) sh.trans = ENTER[SC[sh.si].id]; });
const DIP_OUT = .45, DIP_IN = .6, DISS = .9;
const _compose9 = composeTransition;
composeTransition = function (sh, t, i) {
  const out = X, dt = t - sh.t0, nx = SHOTS[i + 1]; out.setTransform(SS, 0, 0, SS, 0, 0);
  if (sh.trans === 'dissolve' && dt < DISS && SHOTS[i - 1]) { const prev = SHOTS[i - 1]; drawShot(B2, prev, Math.min(t, prev.t1 + DISS)); out.drawImage(bufB, 0, 0, W, H); out.globalAlpha = eio(dt / DISS); out.drawImage(A.canvas, 0, 0, W, H); out.globalAlpha = 1; }
  else if (sh.trans === 'dip' && dt < DIP_IN) { out.drawImage(A.canvas, 0, 0, W, H); out.fillStyle = `rgba(0,0,0,${1 - eio(dt / DIP_IN)})`; out.fillRect(0, 0, W, H); }
  else if (sh.trans === 'dissolve' || sh.trans === 'dip') out.drawImage(A.canvas, 0, 0, W, H);
  else _compose9(sh, t, i);
  if (nx && nx.trans === 'dip' && t > nx.t0 - DIP_OUT) { out.setTransform(SS, 0, 0, SS, 0, 0); out.fillStyle = `rgba(0,0,0,${eio((t - (nx.t0 - DIP_OUT)) / DIP_OUT)})`; out.fillRect(0, 0, W, H); }
};
