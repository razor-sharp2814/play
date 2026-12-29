// The puzzles, drawn as letters. To add one, copy a puzzle, give it a new id
// (never reuse or change an id: saved progress is kept under it) and draw.
//
//   CAPITAL letters are squares to fill in, in that colour (INKS below).
//   small letters are squares to leave empty, which still get a colour when
//     the finished picture is shown (PAPERS below), like an owl's eyes.
//   . is a square to leave empty.
//
// Every puzzle must be solvable by logic alone, one line at a time, with no
// guessing. The checks in _tests make sure of it, so run them after drawing:
//   cd _tests && npm test nonograms

// Mid-tones, so they show up on a white page and on a black one. The game
// dims them to suit the dark looks.
export const INKS = {
  R: '#d9534f', O: '#e08a3c', Y: '#e3b341', G: '#4fa36a', B: '#4f86c6', P: '#8e6cc9',
  K: '#d977a8', N: '#9a6a48', T: '#d2a679', S: '#7b8494', W: '#c9ccd6',
};
export const PAPERS = { w: '#efe8dc', y: '#f3dc8f', g: '#9bd492', s: '#454956' };

const draw = (id, name, art) => ({ id, name, art: art.trim().split(/\s+/) });

export const GROUPS = [
  { name: 'Warm-ups', puzzles: [
    draw('heart', 'Heart', `
      .R.R.
      RRRRR
      RRRRR
      .RRR.
      ..R..`),
    draw('house', 'House', `
      ..R..
      .RRR.
      RRRRR
      .TNT.
      .TNT.`),
    draw('boat', 'Sailing boat', `
      ..O..
      ..OO.
      ..N..
      NNNNN
      .NNN.`),
    draw('tulip', 'Tulip', `
      K.K.K
      KKKKK
      .KKK.
      G.G.G
      .GGG.`),
  ] },
  { name: 'Small', puzzles: [
    draw('toadstool', 'Toadstool', `
      ...RRRR...
      .RRwRRRRR.
      .RwwRRRRR.
      RRRRRRwwRR
      RRRRRRwwRR
      RRwRRRRRRR
      ..TTTTTT..
      ...TTTT...
      ...TTTT...
      ..TTTTTT..`),
    draw('duck', 'Rubber duck', `
      ...YYYY...
      ..YYYYYY..
      ..YYYsYYOO
      ..YYYYYYO.
      ...YYYY...
      Y.YYYYYYY.
      YYYYYYYYYY
      YYYYYYYYYY
      .YYYYYYYY.
      ..YYYYYY..`),
    draw('tea', 'Cup of tea', `
      ..S..S....
      ...S..S...
      ..S..S....
      BBBBBBBB..
      BBBBBBBBBB
      BBBBBBBB.B
      BBBBBBBB.B
      BBBBBBBBBB
      .BBBBBB...
      WWWWWWWWWW`),
    draw('cactus', 'Cactus', `
      ....GG....
      .G..GG....
      GG..GG..GG
      GG..GG..GG
      GGGGGG..GG
      .GGGGGGGGG
      ....GGGGG.
      ....GG....
      ..OOOOOO..
      ...OOOO...`),
    draw('cat', 'Cat', `
      S........S
      SS......SS
      SSS.SS.SSS
      SSSSSSSSSS
      SSgSSSSgSS
      SSSSSSSSSS
      SSSSKKSSSS
      .SSS..SSS.
      ..SSSSSS..
      ...SSSS...`),
    draw('fish', 'Tropical fish', `
      ....OO....
      ..OOOOO..O
      .OOWOOWOOO
      OsOWOOWOOO
      OOOWOOWOOO
      .OOWOOWOOO
      ..OOOOO..O
      ....OO....
      G..G...G..
      GGGGG.GGG.`),
    draw('moon', 'Moon and star', `
      ..YYYY....
      ..YYY.....
      .YYY...W..
      YYYY..WWW.
      YYY....W..
      YYY.......
      YYYY......
      .YYYY...YY
      .YYYYYYYYY
      ...YYYYY..`),
  ] },
  { name: 'Bigger', puzzles: [
    draw('owl', 'Owl', `
      ..N.........N..
      ..NNN.....NNN..
      ..NNNNNNNNNNN..
      .NNNNNNNNNNNNN.
      .NNyyyNNNyyyNN.
      .NNySyNNNySyNN.
      .NNyyyNONyyyNN.
      .NNNNNOOONNNNN.
      .NNNNNNONNNNNN.
      .NNTTTTTTTTTNN.
      .NNNTTTTTTTNNN.
      ..NNTTTTTTTNN..
      ...NNTTTTTNN...
      ....NNNNNNN....
      .....O...O.....`),
    draw('fox', 'Fox', `
      OO...........OO
      OOO.........OOO
      ONOO.......OONO
      ONNOO.....OONNO
      ONNOOOOOOOOONNO
      OOOOOOOOOOOOOOO
      OOOOOOOOOOOOOOO
      OOOsOOOOOOOsOOO
      .OOOOOOOOOOOOO.
      wwOOOOOOOOOOOww
      .wwOOOOOOOOOww.
      ..wwwOOOOOwww..
      ...wwwOOOwww...
      ....wwSSSww....
      ......wSw......`),
    draw('balloon', 'Hot air balloon', `
      .....RRRRR.....
      ...RRwRRRwRR...
      ..RRwwRRRwwRR..
      .RRRwRRRRRwRRR.
      .RRwwRRRRRwwRR.
      .RRwwRRRRRwwRR.
      .RRwwRRRRRwwRR.
      .RRRwRRRRRwRRR.
      ..RRwwRRRwwRR..
      ...RRwRRRwRR...
      ....RRRRRRR....
      .....N...N.....
      .....N...N.....
      .....NNNNN.....
      .....NNNNN.....`),
    draw('lighthouse', 'Lighthouse', `
      .......R.......
      ......RRR......
      YY...RRRRR...YY
      .YYY.YwYwY.YYY.
      YY...YwYwY...YY
      ....SSSSSSS....
      .....RRRRR.....
      .....WWWWW.....
      .....WWWWW.....
      ....RRRRRRR....
      ....WWWNWWW....
      ....WWWNWWW....
      ...RRRRRRRRR...
      BB.BBB.BBB.BBB.
      BBBBBBBBBBBBBBB`),
    draw('butterfly', 'Butterfly', `
      ....SS...SS....
      PP...SS.SS...PP
      PPPP..SSS..PPPP
      PPPPPP.S.PPPPPP
      PPyyPPPSPPPyyPP
      PPyyyPPSPPyyyPP
      .PPyyPPSPPyyPP.
      ..PPPPPSPPPPP..
      ...PPPPSPPPP...
      ..KKKPPSPPKKK..
      .KKyKKPSPKKyKK.
      .KKKKK.S.KKKKK.
      .KKKK..S..KKKK.
      ..KK...S...KK..
      .......S.......`),
  ] },
];

// The runs of filled squares in a line, e.g. [1,1,0,1] is [2, 1]
export function runs(line) {
  const out = [];
  line.forEach((v, i) => { if (v) { if (i && line[i - 1]) out[out.length - 1]++; else out.push(1); } });
  return out.length ? out : [0];
}

// Every puzzle in order, numbered from 1, with its answer and clues worked
// out from the drawing.
export const PUZZLES = GROUPS.flatMap(g => g.puzzles);
PUZZLES.forEach((p, n) => {
  p.number = n + 1;
  p.h = p.art.length;
  p.w = p.art[0].length;
  p.answer = [...p.art.join('')].map(c => (c >= 'A' && c <= 'Z' ? 1 : 0));
  p.row = (y, cells) => cells.slice(y * p.w, (y + 1) * p.w);
  p.col = (x, cells) => cells.filter((_, i) => i % p.w === x);
  p.rowClues = p.art.map((_, y) => runs(p.row(y, p.answer)));
  p.colClues = [...p.art[0]].map((_, x) => runs(p.col(x, p.answer)));
});
