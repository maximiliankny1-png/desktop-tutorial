// Glicko-2 (Mark Glickman, http://www.glicko.net/glicko/glicko2.pdf). One game = one rating period.
// Pure TypeScript: runs in the edge functions (Deno) and in the Node unit tests (scripts/test-v180-unit.ts).

export interface Rating {
  rating: number; // Glicko scale, 1200 to start
  rd: number; // rating deviation, 350 to start
  vol: number; // volatility, 0.06 to start
}

export const START: Rating = { rating: 1200, rd: 350, vol: 0.06 };
const SCALE = 173.7178;
const TAU = 0.5;
const EPS = 0.000001;
/** an established player's RD never drops below this, so ratings keep moving a little */
const MIN_RD = 45;
const MAX_RD = 350;

const g = (phi: number) => 1 / Math.sqrt(1 + (3 * phi * phi) / (Math.PI * Math.PI));
const E = (mu: number, muj: number, phij: number) => 1 / (1 + Math.exp(-g(phij) * (mu - muj)));

/** new rating for `me` after one game against `opp`; score 1 = win, 0.5 = draw, 0 = loss */
export function update(me: Rating, opp: Rating, score: number): Rating {
  return updateMany(me, [{ opp, score }]);
}

/** one rating period with several games (the paper's worked example uses three) */
export function updateMany(me: Rating, games: { opp: Rating; score: number }[]): Rating {
  const mu = (me.rating - 1500) / SCALE;
  const phi = me.rd / SCALE;
  let vInv = 0;
  let sum = 0;
  for (const { opp, score } of games) {
    const muj = (opp.rating - 1500) / SCALE;
    const phij = opp.rd / SCALE;
    const gj = g(phij);
    const e = E(mu, muj, phij);
    vInv += gj * gj * e * (1 - e);
    sum += gj * (score - e);
  }
  const v = 1 / vInv;
  const delta = v * sum;

  // step 5: new volatility (Illinois algorithm)
  const a = Math.log(me.vol * me.vol);
  const f = (x: number) => {
    const ex = Math.exp(x);
    return (ex * (delta * delta - phi * phi - v - ex)) / (2 * (phi * phi + v + ex) ** 2) - (x - a) / (TAU * TAU);
  };
  let A = a;
  let B: number;
  if (delta * delta > phi * phi + v) B = Math.log(delta * delta - phi * phi - v);
  else {
    let k = 1;
    while (f(a - k * TAU) < 0) k++;
    B = a - k * TAU;
  }
  let fA = f(A);
  let fB = f(B);
  for (let i = 0; i < 100 && Math.abs(B - A) > EPS; i++) {
    const C = A + ((A - B) * fA) / (fB - fA);
    const fC = f(C);
    if (fC * fB <= 0) {
      A = B;
      fA = fB;
    } else fA /= 2;
    B = C;
    fB = fC;
  }
  const vol = Math.exp(A / 2);

  const phiStar = Math.sqrt(phi * phi + vol * vol);
  const phiNew = 1 / Math.sqrt(1 / (phiStar * phiStar) + 1 / v);
  const muNew = mu + phiNew * phiNew * sum;
  return {
    rating: muNew * SCALE + 1500,
    rd: Math.min(MAX_RD, Math.max(MIN_RD, phiNew * SCALE)),
    vol,
  };
}

/** both players' new ratings; result from White's side ("1-0", "0-1", "1/2-1/2") */
export function rateGame(white: Rating, black: Rating, result: string): { white: Rating; black: Rating } {
  const s = result === "1-0" ? 1 : result === "0-1" ? 0 : 0.5;
  return { white: update(white, black, s), black: update(black, white, 1 - s) };
}

/** the first 10 rated games in a time class show the rating with a "?" */
export const PROVISIONAL_GAMES = 10;
