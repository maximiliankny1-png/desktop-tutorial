// Chess 67 mark: one bold knight silhouette. Coordinates in a 100x100 box.
exports.KNIGHT = [
 'M70 84',            // back of base
 'L70 76',
 'C70 62 75 52 74 40', // back of neck rising
 'C73 28 66 20 58 17', // back of head
 'L57 9',              // ear back
 'C54 10 50 13 48 17', // ear front
 'C38 19 31 25 27 33', // forehead
 'L18 50',             // face line down to the nose
 'C16 54 17 58 21 60', // nose tip
 'C24 62 28 61 30 59', // muzzle underside
 'L37 54',             // mouth
 'C40 53 44 53 47 51', // jaw
 'C44 60 36 66 34 76', // throat into chest
 'L34 84 Z',
].join(' ');
exports.EYE = 'M44.5 31.5 a3.2 3.2 0 1 0 0.01 0 Z';
exports.BASE = 'M27 84 h50 a4 4 0 0 1 4 4 v1 a2 2 0 0 1 -2 2 h-54 a2 2 0 0 1 -2 -2 v-1 a4 4 0 0 1 4 -4 Z';
exports.MANE = 'M57.5 23 C64.5 29.5 66 40.5 64 52 C62.6 59.5 62 66 62.5 74';
exports.NOSTRIL = 'M23.5 53.5 a1.9 1.9 0 1 0 0.01 0 Z';
