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
//   cd _tests && npm test squares

// Mid-tones, so they show up on a white page and on a black one. The game
// dims them a little in the dark.
export const INKS = {
  R: '#d9534f', O: '#e08a3c', Y: '#e3b341', G: '#4fa36a', B: '#4f86c6', P: '#8e6cc9',
  K: '#d977a8', N: '#9a6a48', T: '#d2a679', S: '#7b8494', W: '#c9ccd6',
};
export const PAPERS = { w: '#efe8dc', y: '#f3dc8f', g: '#9bd492', s: '#454956' };

const draw = (id, name, art) => ({ id, name, art: art.trim().split(/\s+/) });

export const GROUPS = [
  { name: 'Small', puzzles: [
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
    draw('arrow', 'Arrow', `
      ..B..
      ..BB.
      BBBBB
      ..BB.
      ..B..`),
    draw('smiley', 'Smiley face', `
      .YYY.
      YsYsY
      YYYYY
      YRRRY
      .YYY.`),
    draw('mug', 'Mug', `
      BBB..
      BBBBB
      BBB.B
      BBBBB
      BBB..`),
    draw('pine', 'Pine tree', `
      ..G..
      .GGG.
      GGGGG
      ..N..
      ..N..`),
    draw('star', 'Star', `
      ..Y..
      .YYY.
      YYYYY
      .YYY.
      .Y.Y.`),
    draw('goldfish', 'Goldfish', `
      .....
      O.OO.
      .OOsO
      O.OO.
      .....`),
    draw('umbrella', 'Umbrella', `
      .PPP.
      PPPPP
      ..N..
      ..N..
      .NN..`),
    draw('bell', 'Bell', `
      ..Y..
      .YYY.
      .YYY.
      YYYYY
      ..N..`),
    draw('mushroom', 'Mushroom', `
      .RRR.
      RRwRR
      RRRRR
      ..T..
      .TTT.`),
    draw('kitten', 'Kitten', `
      N...N
      NN.NN
      NNNNN
      NyNyN
      .NNN.`),
    draw('ghost', 'Ghost', `
      .WWW.
      WsWsW
      WWWWW
      WWWWW
      W.W.W`),
    draw('apple', 'Apple', `
      ..NG.
      .RRR.
      RRRRR
      RRRRR
      .R.R.`),
    draw('cherries', 'Cherries', `
      ...GG
      ..G.G
      .G..G
      RR.RR
      RR.RR`),
    draw('flower', 'Flower', `
      .K.K.
      KKYKK
      .KGK.
      ..G..
      .GGG.`),
    draw('rocket', 'Rocket', `
      ..S..
      .SSS.
      .SBS.
      SSSSS
      .O.O.`),
    draw('sun', 'Sun', `
      Y.Y.Y
      .YYY.
      YYYYY
      .YYY.
      Y.Y.Y`),
    draw('car', 'Car', `
      .....
      .BBB.
      BBBBB
      BBBBB
      .S.S.`),
    draw('ice-lolly', 'Ice lolly', `
      .KKK.
      .KKK.
      .KKK.
      ..T..
      ..T..`),
    draw('ice-cream', 'Ice cream', `
      .KKK.
      KKKKK
      .TTT.
      .TTT.
      ..T..`),
    draw('top-hat', 'Top hat', `
      .SSS.
      .SSS.
      .SSS.
      .RRR.
      SSSSS`),
    draw('bow-tie', 'Bow tie', `
      B...B
      BB.BB
      BBBBB
      BB.BB
      B...B`),
    draw('envelope', 'Envelope', `
      BBBBB
      BB.BB
      B.B.B
      B...B
      BBBBB`),
    draw('candle', 'Candle', `
      ..O..
      ..Y..
      .WWW.
      .WWW.
      .WWW.`),
    draw('crown', 'Crown', `
      Y.Y.Y
      YYYYY
      YRYRY
      YYYYY
      .....`),
    draw('key', 'Key', `
      .....
      YYY..
      Y.YYY
      YYY.Y
      .....`),
    draw('hourglass', 'Hourglass', `
      NNNNN
      .YYY.
      ..Y..
      .YYY.
      NNNNN`),
    draw('tent', 'Tent', `
      ..O..
      .OOO.
      .OOO.
      OO.OO
      OO.OO`),
    draw('flag', 'Flag', `
      NRRRR
      NRRRR
      N....
      N....
      N....`),
    draw('window', 'Window', `
      BBBBB
      B.B.B
      BBBBB
      B.B.B
      BBBBB`),
    draw('bucket', 'Bucket', `
      .SSS.
      S...S
      BBBBB
      .BBB.
      .BBB.`),
    draw('bow', 'Bow', `
      PP.PP
      PPNPP
      ..N..
      PPNPP
      PP.PP`),
    draw('lightning', 'Lightning', `
      ..YY.
      .YY..
      YYYYY
      ..YY.
      .YY..`),
    draw('rainbow', 'Rainbow', `
      .RRR.
      ROOOR
      RO.OR
      RO.OR
      RO.OR`),
    draw('pot-plant', 'Pot plant', `
      G.G.G
      .GGG.
      ..G..
      NNNNN
      .NNN.`),
    draw('robot', 'Robot', `
      ..R..
      SSSSS
      SwSwS
      SSSSS
      .S.S.`),
    draw('dice', 'Dice', `
      RRRRR
      RwRwR
      RRwRR
      RwRwR
      RRRRR`),
    draw('note', 'Music note', `
      .BBBB
      .B..B
      .B..B
      BB.BB
      BB.BB`),
    draw('bunny', 'Bunny', `
      .W.W.
      .W.W.
      .WWW.
      WsWsW
      .WKW.`),
    draw('cupcake', 'Cupcake', `
      ..R..
      .KKK.
      KKKKK
      .TTT.
      .TTT.`),
    draw('pyramid', 'Pyramid', `
      .....
      ..T..
      .TTT.
      TTTTT
      YYYYY`),
    draw('sword', 'Sword', `
      ..S..
      ..S..
      ..S..
      .NNN.
      ..N..`),
    draw('pear', 'Pear', `
      ..N..
      ..G..
      .GGG.
      GGGGG
      .GGG.`),
    draw('crescent', 'Crescent moon', `
      .YYY.
      YY...
      Y....
      YY...
      .YYY.`),
    draw('leaf', 'Leaf', `
      ..GGG
      .GGGG
      GGGGG
      GGGG.
      G....`),
    draw('bus', 'Bus', `
      YYYYY
      YwYwY
      YYYYY
      YYYYY
      .S.S.`),
    draw('snowflake', 'Snowflake', `
      B.B.B
      .BBB.
      BB.BB
      .BBB.
      B.B.B`),
  ] },
  { name: 'Medium', puzzles: [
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
    draw('strawberry', 'Strawberry', `
      ...GGGG...
      ..GGGGGG..
      .RRRGGRRR.
      RRyRRRRyRR
      RRRRRyRRRR
      RyRRRRRRyR
      .RRRyRRRR.
      ..RRRRyR..
      ...RRRR...
      ....RR....`),
    draw('penguin', 'Penguin', `
      ...SSSS...
      ..SSSSSS..
      ..SwSSwS..
      ..SSOOSS..
      .SSwwwwSS.
      SSwwwwwwSS
      SSwwwwwwSS
      .SwwwwwwS.
      ..SwwwwS..
      ..OO..OO..`),
    draw('frog', 'Frog', `
      .GGG..GGG.
      GGsGGGGsGG
      GGGGGGGGGG
      GGGGGGGGGG
      GRRRRRRRRG
      GGRRRRRRGG
      .GGGGGGGG.
      ..GGGGGG..
      .GGG..GGG.
      GGG....GGG`),
    draw('pig', 'Pig', `
      .KK....KK.
      KKKKKKKKKK
      KKKKKKKKKK
      KKsKKKKsKK
      KKKKKKKKKK
      KKRRRRRRKK
      KKR.RR.RKK
      KKRRRRRRKK
      .KKKKKKKK.
      ..KKKKKK..`),
    draw('bear', 'Bear', `
      .NN....NN.
      NNNNNNNNNN
      NNNNNNNNNN
      NNsNNNNsNN
      NNNNNNNNNN
      NNNTTTTNNN
      NNTTSSTTNN
      NNNTTTTNNN
      .NNNNNNNN.
      ..NNNNNN..`),
    draw('panda', 'Panda', `
      .SS....SS.
      SSSWWWWSSS
      .WWWWWWWW.
      WSSWWWWSSW
      WSwSWWSwSW
      WSSWWWWSSW
      WWWWSSWWWW
      WWWWWWWWWW
      .WWWWWWWW.
      ..WWWWWW..`),
    draw('snowman', 'Snowman', `
      ...SSSS...
      ...SSSS...
      ..SSSSSS..
      ...WWWW...
      ..WsWWsW..
      ..WWOOWW..
      ...WWWW...
      .WWWWWWWW.
      WWWWSWWWWW
      .WWWWWWWW.`),
    draw('xmas-tree', 'Christmas tree', `
      ....YY....
      ....GG....
      ...GGGG...
      ..GGRGGG..
      ...GGGG...
      ..GGGGBG..
      .GGGGGGGG.
      GGRGGGGYGG
      ....NN....
      ....NN....`),
    draw('present', 'Present', `
      ..RR..RR..
      ...RRRR...
      BBBBRRBBBB
      BBBBRRBBBB
      RRRRRRRRRR
      BBBBRRBBBB
      BBBBRRBBBB
      BBBBRRBBBB
      BBBBRRBBBB
      BBBBRRBBBB`),
    draw('watermelon', 'Watermelon', `
      RRRRRRRRRR
      RRsRRRRsRR
      RRRRRsRRRR
      GRRsRRRRRG
      GRRRRRRsRG
      .GRRsRRRG.
      .GGRRRRGG.
      ..GGRRGG..
      ...GGGG...
      ..........`),
    draw('banana', 'Banana', `
      ........NN
      .......YY.
      .......YYY
      ......YYYY
      .....YYYY.
      ...YYYYYY.
      YYYYYYYY..
      .YYYYYY...
      ..YYY.....
      ..........`),
    draw('carrot', 'Carrot', `
      ..G.GG.G..
      ...GGGG...
      ..OOOOOO..
      ..OOOOOO..
      ...OOOO...
      ...OOOO...
      ...OOOO...
      ....OO....
      ....OO....
      ....OO....`),
    draw('pumpkin', 'Pumpkin', `
      .....N....
      ....NN....
      .OOOOOOOO.
      OOOOOOOOOO
      OOyOOOOyOO
      OyyyOOyyyO
      OOOOOOOOOO
      OOyyyyyyOO
      OOOyOOyOOO
      .OOOOOOOO.`),
    draw('planet', 'Ringed planet', `
      ..........
      ...PPPP...
      ..PPPPPP..
      .PPPPPPPP.
      YYYYYYYYYY
      YYYYYYYYYY
      .PPPPPPPP.
      ..PPPPPP..
      ...PPPP...
      ..........`),
    draw('alien', 'Alien', `
      ..G....G..
      ...G..G...
      .GGGGGGGG.
      .GGGGGGGG.
      GGssGGssGG
      GGssGGssGG
      GGGGGGGGGG
      .GGGRRGGG.
      ..GGGGGG..
      ...GGGG...`),
    draw('anchor', 'Anchor', `
      ....SS....
      ...S..S...
      ....SS....
      ..SSSSSS..
      ....SS....
      S...SS...S
      S...SS...S
      SS..SS..SS
      .SSSSSSSS.
      ...SSSS...`),
    draw('octopus', 'Octopus', `
      ...PPPP...
      ..PPPPPP..
      .PPPPPPPP.
      .PwPPPPwP.
      .PPPPPPPP.
      ..PPPPPP..
      .PPPPPPPP.
      P.P.PP.P.P
      P.P.PP.P.P
      .P..P..P..`),
    draw('ladybird', 'Ladybird', `
      ...SSSS...
      ..SSSSSS..
      .RRRSSRRR.
      RSSRSSRSSR
      RSSRSSRSSR
      RRRRSSRRRR
      RRSRSSRSRR
      RRRRSSRRRR
      .RRRSSRRR.
      ..RRSSRR..`),
    draw('bulb', 'Light bulb', `
      ...YYYY...
      ..YYYYYY..
      .YYYYYYYY.
      .YYYYYYYY.
      .YYYYYYYY.
      ..YYYYYY..
      ...YYYY...
      ...SSSS...
      ...SSSS...
      ....SS....`),
    draw('trophy', 'Trophy', `
      YYYYYYYYYY
      Y.YYYYYY.Y
      Y.YYYYYY.Y
      .YYYYYYYY.
      ..YYYYYY..
      ...YYYY...
      ....YY....
      ....YY....
      ..NNNNNN..
      ..NNNNNN..`),
    draw('padlock', 'Padlock', `
      ...SSSS...
      ..SS..SS..
      ..S....S..
      ..S....S..
      .YYYYYYYY.
      .YYYYYYYY.
      .YYYNNYYY.
      .YYYNNYYY.
      .YYYYYYYY.
      .YYYYYYYY.`),
    draw('camera', 'Camera', `
      ..........
      .SS....RR.
      SSSSSSSSSS
      SSSBBBBSSS
      SSBBwwBBSS
      SSBBwwBBSS
      SSSBBBBSSS
      SSSSSSSSSS
      SSSSSSSSSS
      ..........`),
    draw('castle', 'Castle', `
      S.S.SS.S.S
      SSSSSSSSSS
      SSSSSSSSSS
      SSBSSSSBSS
      SSSSSSSSSS
      SSSSSSSSSS
      SSSSNNSSSS
      SSSNNNNSSS
      SSSNNNNSSS
      SSSNNNNSSS`),
    draw('igloo', 'Igloo', `
      ..........
      ..........
      ...WWWW...
      .WWWWWWWW.
      WWWWWWWWWW
      WWWWWWWWWW
      WWWW..WWWW
      WWW....WWW
      WWW....WWW
      BBBBBBBBBB`),
    draw('plane', 'Aeroplane', `
      ....BB....
      ....BB....
      ...BBBB...
      BBBBBBBBBB
      BBBBBBBBBB
      ....BB....
      ....BB....
      ...BBBB...
      ..BBBBBB..
      ..........`),
    draw('volcano', 'Volcano', `
      ..R.RR.R..
      ...RRRR...
      ...NRRN...
      ..NNRRNN..
      ..NNNRNN..
      .NNNNNNNN.
      .NNNNNNNN.
      NNNNNNNNNN
      NNNNNNNNNN
      GGGGGGGGGG`),
    draw('t-shirt', 'T-shirt', `
      .BBB..BBB.
      BBBBBBBBBB
      BBBBBBBBBB
      ..BBBBBB..
      ..BBBBBB..
      ..BBBBBB..
      ..BBBBBB..
      ..BBBBBB..
      ..BBBBBB..
      ..........`),
    draw('welly', 'Welly boot', `
      .GGGGG....
      .GGGGG....
      .GGGGG....
      .GGGGG....
      .GGGGG....
      .GGGGGG...
      .GGGGGGGG.
      .GGGGGGGGG
      .GGGGGGGGG
      .SSSSSSSSS`),
    draw('mitten', 'Mitten', `
      ...RRRR...
      ..RRRRRR..
      ..RRRRRR..
      R.RRRRRR..
      RRRRRRRR..
      .RRRRRRR..
      ..RRRRRR..
      ..RRRRRR..
      ..WWWWWW..
      ..WWWWWW..`),
    draw('guitar', 'Guitar', `
      ....NN....
      ....NN....
      ....NN....
      ....NN....
      ...OOOO...
      ..OOOOOO..
      ..OOOOOO..
      .OOOssOOO.
      .OOOOOOOO.
      ..OOOOOO..`),
    draw('cake', 'Birthday cake', `
      ...O..O...
      ...R..R...
      ...R..R...
      KKKKKKKKKK
      KKKKKKKKKK
      TTTTTTTTTT
      TTTTTTTTTT
      KKKKKKKKKK
      TTTTTTTTTT
      TTTTTTTTTT`),
    draw('dog', 'Dog', `
      NNTTTTTTNN
      NNTTTTTTNN
      NNTsTTsTNN
      NNTTTTTTNN
      N.TTTTTT.N
      ..TTSSTT..
      ..TTSSTT..
      ...TTTT...
      ...TKKT...
      ....KK....`),
    draw('chick', 'Chick', `
      ..........
      ...YYYY...
      ..YYYYsY..
      ..YYYYYYOO
      ..YYYYYY..
      .YYYYYYYY.
      YYYYYYYYY.
      .YYYYYYYY.
      ..YYYYYY..
      ...O..O...`),
    draw('mouse', 'Mouse', `
      .SS....SS.
      SKKS..SKKS
      SKKSSSSKKS
      .SSSSSSSS.
      ..SsSSsS..
      ..SSSSSS..
      ...SSSS...
      ....KK....
      ..........
      ..........`),
    draw('train', 'Train', `
      ..........
      .S...RRRR.
      .S...RwwR.
      RRRRRRwwR.
      RRRRRRRRRR
      RRRRRRRRRR
      RRRRRRRRRR
      .SS.SS.SS.
      .SS.SS.SS.
      ..........`),
    draw('paw', 'Paw print', `
      ..NN..NN..
      ..NN..NN..
      NN......NN
      NN..NN..NN
      ...NNNN...
      ..NNNNNN..
      .NNNNNNNN.
      .NNNNNNNN.
      ..NNNNNN..
      ..........`),
    draw('jellyfish', 'Jellyfish', `
      ...PPPP...
      ..PPPPPP..
      .PPPPPPPP.
      .PPPPPPPP.
      .P.P..P.P.
      P..P..P..P
      .P.P..P.P.
      P..P..P..P
      .P....P...
      ..........`),
    draw('pizza', 'Pizza slice', `
      NNNNNNNNNN
      YYRYYYYRYY
      .YYYYYYYY.
      .YYYRYYYY.
      ..YYYYYY..
      ..YRYYYY..
      ...YYYY...
      ...YYRY...
      ....YY....
      ....YY....`),
    draw('burger', 'Burger', `
      ..TTTTTT..
      .TTTTTTTT.
      TTTTTTTTTT
      GGGGGGGGGG
      RRRRRRRRRR
      NNNNNNNNNN
      NNNNNNNNNN
      YYYYYYYYYY
      TTTTTTTTTT
      .TTTTTTTT.`),
    draw('doughnut', 'Doughnut', `
      ...KKKK...
      .KKKKKKKK.
      .KKKKKKKK.
      KKKK..KKKK
      KKK....KKK
      KKK....KKK
      KKKK..KKKK
      .KKKKKKKK.
      .KKKKKKKK.
      ...KKKK...`),
    draw('space-rocket', 'Space rocket', `
      ....RR....
      ...RRRR...
      ...SSSS...
      ...SBBS...
      ...SBBS...
      ...SSSS...
      ..SSSSSS..
      .RSSSSSSR.
      .RR.SS.RR.
      ....OO....`),
    draw('gold-star', 'Gold star', `
      ....YY....
      ....YY....
      ...YYYY...
      YYYYYYYYYY
      .YYYYYYYY.
      ..YYYYYY..
      ..YYYYYY..
      .YYY..YYY.
      .YY....YY.
      YY......YY`),
    draw('sunflower', 'Sunflower', `
      ...YYYY...
      ..YNNNNY..
      .YNNNNNNY.
      .YNNNNNNY.
      ..YNNNNY..
      ...YYYY...
      ....GG....
      .GG.GG....
      ..GGGG....
      ....GG....`),
  ] },
  { name: 'Large', puzzles: [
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
    draw('elephant', 'Elephant', `
      ...............
      ....SSSSSS.....
      ..SSSSSSSSSS...
      .SSSSSSSSSSSS..
      SSSsSSSSSSSSSS.
      SSSSSSSSSSSSSSS
      SSSSSSSSSSSSSSS
      SS.SSSSSSSSSSSS
      SS.SSSSSSSSSSSS
      SS..SSSSSSSSSS.
      SS..SSSSSSSSSS.
      .S..SSS...SSS..
      .S..SSS...SSS..
      SS..SSS...SSS..
      ....SSS...SSS..`),
    draw('lion', 'Lion', `
      ....OOOOOOO....
      ..OOOOOOOOOOO..
      .OOOOOOOOOOOOO.
      .OOOYYYYYYYOOO.
      OOOYYYYYYYYYOOO
      OOYYsYYYYYsYYOO
      OOYYYYYYYYYYYOO
      OOYYYYYNYYYYYOO
      OOYYYYNNNYYYYOO
      OOOYYYYNYYYYOOO
      .OOYYYNYNYYYOO.
      .OOOYYYYYYYOOO.
      ..OOOYYYYYOOO..
      ...OOOOOOOOO...
      .....OOOOO.....`),
    draw('koala', 'Koala', `
      .SSS.......SSS.
      SSWSS.....SSWSS
      SWWWSSSSSSSWWWS
      SSWSSSSSSSSSWSS
      .SSSSSSSSSSSSS.
      ..SSSsSSSsSSS..
      ..SSSSNNNSSSS..
      ..SSSSNNNSSSS..
      ..SSSSNNNSSSS..
      ...SSSSNSSSS...
      ....SSSSSSS....
      ...SSSSSSSSS...
      ..SSSSSSSSSSS..
      ..SSSWWWWWSSS..
      ..SSSWWWWWSSS..`),
    draw('monkey', 'Monkey', `
      ....NNNNNNN....
      ..NNNNNNNNNNN..
      .NNNNNNNNNNNNN.
      .NNTTTTNTTTTNN.
      TTNTsTTNTTsTNTT
      TTNTTTTTTTTTNTT
      TTNNTTTTTTTNNTT
      .NNTTTTTTTTTNN.
      .NTTTSTTTSTTTN.
      .NTTTTTTTTTTTN.
      .NTTRRRRRRRTTN.
      ..NTTTTTTTTTN..
      ...NNTTTTTNN...
      ....NNNNNNN....
      ...............`),
    draw('parrot', 'Parrot', `
      ......RRR......
      ....RRRRRR.....
      ...RRRRRRRR....
      ...RRwsRRRR....
      ..SSRRRRRRRR...
      ..SSSRRRRRRR...
      ...SSRRRRRRR...
      ....RRRRRRRR...
      ....RRYYYYRRR..
      ....RRYYYYBRR..
      .....RBBBBBRR..
      .....RRBBBBBR..
      ......RBBBBB...
      .......BBBB....
      ........BB.....`),
    draw('flamingo', 'Flamingo', `
      .....KKK.......
      ....KKKsK......
      ....KKKKKS.....
      ....KK..SS.....
      ....KK.........
      .....KK........
      ......KK.......
      .....KKKKKK....
      ....KKKKKKKKK..
      ....KKKKKKKKKKK
      .....KKKKKKKK..
      .......KKK.....
      ........K......
      ........K......
      .......KK......`),
    draw('swan', 'Swan', `
      ...WW..........
      ..WWWO.........
      ..WsWOO........
      ..WW...........
      ..WW...........
      ...WW..........
      ....WW.........
      ....WW...WW....
      ...WWWWWWWWWW..
      ..WWWWWWWWWWWW.
      ..WWWWWWWWWWWWW
      ...WWWWWWWWWWW.
      ....WWWWWWWWW..
      BBBBBBBBBBBBBBB
      .B.B.B.B.B.B.B.`),
    draw('tortoise', 'Tortoise', `
      ...............
      ...............
      ...............
      ...............
      ....NNNNNN.....
      ...NNGNNGNN....
      ..NNNNNNNNNN...
      .NNGNNNNGNNNN..
      .NNNNNGNNNNNNTT
      .TTTTTTTTTTTTTT
      .TT..TT..TT....
      .TT..TT..TT....
      GGGGGGGGGGGGGGG
      GGGGGGGGGGGGGGG
      GGGGGGGGGGGGGGG`),
    draw('snake', 'Snake', `
      ...............
      ...GGGGGGGGGG..
      ..GGGGGGGGGsGG.
      ..GG.......GGGR
      ..GG...........
      ..GGGGGGGGGG...
      ...GGGGGGGGGG..
      ...........GG..
      ...........GG..
      ..GGGGGGGGGGG..
      .GGGGGGGGGGG...
      .GG............
      .GGG...........
      ..GGG..........
      ...G...........`),
    draw('dinosaur', 'Dinosaur', `
      ..GGG..........
      .GsGGG.........
      .GGGGG.........
      ...GGG.........
      ...GGG.........
      ...GGG.........
      ...GGGG........
      ...GGGGGGG.....
      ..GGGGGGGGGG...
      ..GGGGGGGGGGGG.
      ..GGGGGGGGGG.GG
      ..GGGGGGGGG....
      ..GG..GG.GG....
      ..GG..GG.GG....
      ..GG..GG.GG....`),
    draw('cow', 'Cow', `
      ..WW.......WW..
      ..WW.......WW..
      SSSWWWWWWWWWSSS
      SSWSSWWWWWWWWSS
      ..WSSWWWWWWWW..
      ..WSsWWWWWsWW..
      ..WWWWWWWWSSW..
      ..WWWWWWWWSSW..
      ..WWWWWWWWWWW..
      ..KKKKKKKKKKK..
      .KKKKKKKKKKKKK.
      .KKSKKKKKKKSKK.
      .KKKKKKKKKKKKK.
      ..KKKKKKKKKKK..
      ...KKKKKKKKK...`),
    draw('sheep', 'Sheep', `
      ...............
      ...............
      ....WWW.WWW....
      ..WWWWWWWWWWW..
      .WWWWWWWWWWWSSS
      WWWWWWWWWWWSsSS
      WWWWWWWWWWWSSS.
      WWWWWWWWWWWWSS.
      .WWWWWWWWWWWW..
      ..WWWWWWWWWW...
      ...S..S..S..S..
      ...S..S..S..S..
      ...S..S..S..S..
      GGGGGGGGGGGGGGG
      GGGGGGGGGGGGGGG`),
    draw('hedgehog', 'Hedgehog', `
      ...............
      ...............
      ....N.N.N.N....
      ...NNNNNNNN....
      ..NNNNNNNNNN...
      .NNNNNNNNNNTT..
      NNNNNNNNNNTTsT.
      .NNNNNNNNNTTTTS
      ..NNNNNNNNTTT..
      ...T..T...T....
      ..TT.TT..TT....
      GGGGGGGGGGGGGGG
      GGGGGGGGGGGGGGG
      ...............
      ...............`),
    draw('bumblebee', 'Bumblebee', `
      .....S...S.....
      ......S.S......
      ......SSS......
      .....SSSSS.....
      .WWW.YYYYY.WWW.
      WWWWWYYYYYWWWWW
      WWWWWSSSSSWWWWW
      .WWWWYYYYYWWWW.
      ..WWWSSSSSWWW..
      .....YYYYY.....
      .....SSSSS.....
      .....YYYYY.....
      ......SSS......
      .......S.......
      ...............`),
    draw('crab', 'Crab', `
      .RR.........RR.
      RR.R.......R.RR
      RRRR.......RRRR
      .RR.........RR.
      ..R..S...S..R..
      ..R..S...S..R..
      ..RRRRRRRRRRR..
      .RRRRRRRRRRRRR.
      RRRRRRRRRRRRRRR
      .RRRRRRRRRRRRR.
      R.RRRRRRRRRRR.R
      R.R.R.....R.R.R
      .R.R.R...R.R.R.
      ...............
      ...............`),
    draw('tiger', 'Tiger', `
      .OO.........OO.
      OOOO.......OOOO
      OOOOOOOOOOOOOOO
      OSOOOSOOOSOOOSO
      OSOOOOSOSOOOOSO
      OOOsOOOOOOOsOOO
      OOOOOOOOOOOOOOO
      SOOOOOWWWOOOOOS
      SSOOOWWSWWOOOSS
      OOOOWWWSWWWOOOO
      .OOOWWSWSWWOOO.
      .OOOWWWWWWWOOO.
      ..OOOOWWWOOOO..
      ...OOOOOOOOO...
      .....OOOOO.....`),
    draw('rabbit', 'Rabbit', `
      ...WW.....WW...
      ...WKW...WKW...
      ...WKW...WKW...
      ...WKW...WKW...
      ...WKW...WKW...
      ...WWWWWWWWW...
      ..WWWWWWWWWWW..
      .WWWWWWWWWWWWW.
      .WWWsWWWWWsWWW.
      .WWWWWWWWWWWWW.
      .WWWWWWKWWWWWW.
      .WWWWWSWSWWWWW.
      ..WWWWWWWWWWW..
      ...WWWWWWWWW...
      .....WWWWW.....`),
    draw('teddy', 'Teddy bear', `
      .NN.........NN.
      NNNN.NNNNN.NNNN
      NNNNNNNNNNNNNNN
      .NNNNNNNNNNNNN.
      ..NNsNNNNNsNN..
      ..NNNNTTTNNNN..
      ..NNNTTSTTNNN..
      ...NNNTTTNNN...
      ....NNNNNNN....
      .NNNNNNNNNNNNN.
      NNNNNTTTTTNNNNN
      NN.NNTTTTTNN.NN
      ...NNTTTTTNN...
      ..NNNNNNNNNNN..
      ..NNNN...NNNN..`),
    draw('toy-robot', 'Toy robot', `
      .......R.......
      .......S.......
      ...SSSSSSSSS...
      ...SBBSSSBBSS..
      ...SBBSSSBBS...
      ...SSSSSSSSS...
      ...SSRRRRRSS...
      ...SSSSSSSSS...
      .....SSSSS.....
      .SSSSSSSSSSSSS.
      .S.SSSSSSSSS.S.
      .S.SSYSGSRSS.S.
      .S.SSSSSSSSS.S.
      ...SSS...SSS...
      ..SSSS...SSSS..`),
    draw('astronaut', 'Astronaut helmet', `
      ....SSSSSSS....
      ..SSSSSSSSSSS..
      .SSBBBBBBBBBSS.
      .SBBBBBBBBBBBS.
      SSBBwBBBBBBBBSS
      SSBBBBBBBBBBBSS
      SSBBBBBBBBBBBSS
      SSBBBBBBBBBBBSS
      SSSBBBBBBBBBSSS
      .SSSSSSSSSSSSS.
      ..SSSSSSSSSSS..
      ...SSRSSSGSS...
      ..SSSSSSSSSSS..
      .SSSSSSSSSSSSS.
      .SSSSSSSSSSSSS.`),
    draw('bauble', 'Christmas bauble', `
      ......YYY......
      .....Y...Y.....
      ......YYY......
      .....SSSSS.....
      ....RRRRRRR....
      ...RRRRRRRRR...
      ..RRwRRRRRRRR..
      .RRRRRRRRRRRRR.
      .YYYYYYYYYYYYY.
      .RRRRRRRRRRRRR.
      .RRRRRRRRRRRRR.
      ..RRRRRRRRRRR..
      ...RRRRRRRRR...
      ....RRRRRRR....
      ......RRR......`),
    draw('snow-globe', 'Snow globe', `
      .....BBBBB.....
      ...BBBBBBBBB...
      ..BBWBBBBBWBB..
      .BBBBBBGBBBBBB.
      .BBWBBGGGBBBWB.
      BBBBBGGGGGBBBBB
      BBBBGGGGGGGBBBB
      BWBBBBBNBBBBWBB
      BBBBBBBNBBBBBBB
      .WWWWWWWWWWWWW.
      ..WWWWWWWWWWW..
      ...NNNNNNNNN...
      ..NNNNNNNNNNN..
      ..NNNNNNNNNNN..
      ...............`),
    draw('lantern', 'Lantern', `
      ......SSS......
      .....S...S.....
      ......SSS......
      ....SSSSSSS....
      ...SSSSSSSSS...
      ...SYYYYYYYS...
      ...SYYYOYYYS...
      ...SYYOOOYYS...
      ...SYYOOOYYS...
      ...SYYYNYYYS...
      ...SYYYYYYYS...
      ...SSSSSSSSS...
      ....SSSSSSS....
      ...............
      ...............`),
    draw('cone', 'Ice cream cone', `
      .....KKKKK.....
      ....KKKKKKK....
      ...KKKRKKKKK...
      ...KKKKKKKKK...
      ..YYYYYYYYYYY..
      ..YYYYYYYYYYY..
      ...YYYYYYYYY...
      ...TTTTTTTTT...
      ....TTTTTTT....
      ....TTTTTTT....
      .....TTTTT.....
      .....TTTTT.....
      ......TTT......
      ......TTT......
      .......T.......`),
    draw('milkshake', 'Milkshake', `
      .........RR....
      .........R.....
      ....WWWWRWW....
      ...WWWWWRWWW...
      ...KKKKKRKKK...
      ....KKKKKKK....
      ....KKKKKKK....
      ....KKKKKKK....
      .....KKKKK.....
      .....KKKKK.....
      ......KKK......
      .......S.......
      .......S.......
      .....SSSSS.....
      ...............`),
    draw('honey', 'Jar of honey', `
      ...............
      ....RRRRRRR....
      ....RRRRRRR....
      ...SSSSSSSSS...
      ..OOOOOOOOOOO..
      ..OOOOOOOOOOO..
      ..OOOwwwwwOOO..
      ..OOOwwwwwOOO..
      ..OOOwwwwwOOO..
      ..OOOOOOOOOOO..
      ..OOOOOOOOOOO..
      ..OOOOOOOOOOO..
      ...OOOOOOOOO...
      ...............
      ...............`),
    draw('chest', 'Treasure chest', `
      ...............
      ...NNNNNNNNN...
      ..NNNNNNNNNNN..
      .NNNNNNNNNNNNN.
      .YYYYYYYYYYYYY.
      .NNNNNNYNNNNNN.
      .NNNNNYYYNNNNN.
      .YYYYYYSYYYYYY.
      .NNNNNYYYNNNNN.
      .NNNNNNNNNNNNN.
      .NNNNNNNNNNNNN.
      .NNNNNNNNNNNNN.
      .YYYYYYYYYYYYY.
      ...............
      ...............`),
    draw('diamond', 'Diamond', `
      ...............
      ...............
      ...BBBBBBBBB...
      ..BBwBBBBBBBB..
      .BBBBBBBBBBBBB.
      BBBBBBBBBBBBBBB
      .BBBBBBBBBBBBB.
      ..BBBBBBBBBBB..
      ...BBBBBBBBB...
      ....BBBBBBB....
      .....BBBBB.....
      ......BBB......
      .......B.......
      ...............
      ...............`),
    draw('balloons', 'Balloons', `
      ...RRR.........
      ..RRRRR..BBB...
      ..RRRRR.BBBBB..
      ..RRRRR.BBBBB..
      ...RRR..BBBBB..
      ....R....BBB...
      ....S.YYY.B....
      ....S.YYYYYS...
      .....SYYYYY.S..
      .....SYYYYY.S..
      ......SYYY..S..
      .......S.S.S...
      ........SSS....
      ........SS.....
      ........S......`),
    draw('gingerbread', 'Gingerbread person', `
      .....TTTTT.....
      ....TTTTTTT....
      ....TsTTTsT....
      ....TTTTTTT....
      ....TTWWWTT....
      .....TTTTT.....
      .TTTTTTTTTTTTT.
      TTTTTTRTTTTTTTT
      TT...TTTTT...TT
      .....TTRTT.....
      .....TTTTT.....
      ....TTTTTTT....
      ....TTT.TTT....
      ...TTTT.TTTT...
      ...TTT...TTT...`),
    draw('candy-cane', 'Candy cane', `
      ....RRRRR......
      ...RRWWWRR.....
      ..RRW...WRR....
      ..WW.....WW....
      ..RR.....RR....
      .........WW....
      .........RR....
      .........WW....
      .........RR....
      .........WW....
      .........RR....
      .........WW....
      .........RR....
      .........WW....
      .........RR....`),
    draw('stocking', 'Christmas stocking', `
      .WWWWWWWW......
      .WWWWWWWW......
      ..RRRRRR.......
      ..RRRRRR.......
      ..RRGRRR.......
      ..RRRRRR.......
      ..RRRRRG.......
      ..RRRRRR.......
      ..RRGRRRR......
      ..RRRRRRRRR....
      .RRRRRRRRRRRR..
      .RRRRRRRRRRRRR.
      .RRRRRRRRRRRRR.
      ..RRRRRRRRRRR..
      ...............`),
    draw('wreath', 'Wreath', `
      .....GGGGG.....
      ...GGGGGGGGG...
      ..GGRGGGGGRGG..
      .GGGGG...GGGGG.
      .GGG.......GGG.
      GGR.........GGG
      GGG.........RGG
      GGG.........GGG
      GGG.........GGG
      .GRG.......GGG.
      .GGGGG...GRGGG.
      ..GGGGRRRGGGG..
      ...GGRRRRRGG...
      .....RR.RR.....
      ....RR...RR....`),
    draw('rainbow-big', 'Rainbow and clouds', `
      ...............
      ....RRRRRRR....
      ..RRRRRRRRRRR..
      .RROOOOOOOOORR.
      RROOYYYYYYYOORR
      ROOYYGGGGGYYOOR
      ROYYGGBBBGGYYOR
      ROYGGBB.BBGGYOR
      ROYGBB...BBGYOR
      ROYGB.....BGYOR
      WWWWW.....WWWWW
      WWWWWW...WWWWWW
      .WWWW.....WWWW.
      ...............
      ...............`),
    draw('oak', 'Oak tree', `
      ....GGGGGGG....
      ..GGGGGGGGGGG..
      .GGGGGGGGGGGGG.
      GGGGGGGGGGGGGGG
      GGGGGRGGGGGGGGG
      GGGGGGGGGGGRGGG
      GGRGGGGGGGGGGGG
      .GGGGGGGGGGGGG.
      ..GGGGNNNGGGG..
      ....GGNNNGG....
      ......NNN......
      ......NNN......
      ......NNN......
      .....NNNNN.....
      GGGGGGGGGGGGGGG`),
    draw('palm', 'Palm tree', `
      ...GGG...GGG...
      .GGGGGG.GGGGGG.
      GG....GGG....GG
      G..GGGGNGGGG..G
      ...GG..N..GG...
      ..GG...N...GG..
      .......N.......
      .......NN......
      ........N......
      ........N......
      ........N......
      .......NN......
      .......N.......
      ...YYYYYYYYY...
      .YYYYYYYYYYYYY.`),
    draw('helicopter', 'Helicopter', `
      SSSSSSSSSSSSS..
      ......S........
      ....RRRRR......
      ...RRBBBRR.....
      ..RRBBBBRRRRRRR
      ..RRBBBBRRRRRRR
      ..RRRRRRRR...RR
      ...RRRRRR....R.
      ....S...S......
      ..SSSSSSSSS....
      ...............
      ...............
      ...............
      ...............
      ...............`),
    draw('tractor', 'Tractor', `
      ...............
      ...............
      .........SS....
      ...RRRRR.SS....
      ...RwwwR.SS....
      ...RwwwR.SS....
      ...RwwwRRRRRR..
      ...RRRRRRRRRRR.
      ..SSSRRRRRRRRR.
      .SSSSSRRRRRRRR.
      SSSSSSS..SSS...
      SSSwSSS.SSSSS..
      SSSSSSS..SSS...
      .SSSSS.........
      ..SSS..........`),
    draw('fire-engine', 'Fire engine', `
      ...............
      ...............
      ...............
      .......SSSSSS..
      .......S.S.S...
      ...BB..SSSSSS..
      .RRRR.........R
      .RwwRRRRRRRRRRR
      .RwwRRRRRRRRRRR
      RRRRRRRRRRRRRRR
      RRRRRRRRRRRRRRR
      RRRRRRRRRRRRRRR
      ..SSS.....SSS..
      .SSSSS...SSSSS.
      ..SSS.....SSS..`),
    draw('ship', 'Sailing ship', `
      .......R.......
      .......SWWW....
      .....WWSWWWW...
      ....WWWSWWWW...
      ...WWWWSWWWWW..
      ..WWWWWSWWWWW..
      ..WWWWWSWWWWWW.
      .WWWWWWSWWWWWW.
      .......S.......
      NNNNNNNNNNNNNNN
      .NNNNNNNNNNNNN.
      ..NNYNNYNNYNN..
      ...NNNNNNNNN...
      BBBBBBBBBBBBBBB
      .BB.BBB.BBB.BB.`),
    draw('teapot', 'Teapot', `
      .......N.......
      .....BBBBB.....
      ...BBBBBBBBB...
      B.BBBBBBBBBBBBB
      BBBBBBBBBBBBB.B
      .BBBBWBBBBBBB.B
      ..BBBBBBBBBBBBB
      ..BBBBBBBBBBBB.
      ...BBBBBBBBBB..
      ....BBBBBBBB...
      ...............
      ...............
      ...............
      ...............
      ...............`),
    draw('watering-can', 'Watering can', `
      ...............
      ...............
      .....GGGGG.....
      ....G.....G....
      ....GGGGGGGG.GG
      G..GGGGGGGGG.G.
      .GGGGGGGGGGGG..
      ..GGGGGGGGGGG..
      ...GGGGGGGGGG..
      ...GGGGGGGGGG..
      ...GGGGGGGGGG..
      ...GGGGGGGGGG..
      ...............
      ...............
      ...............`),
    draw('birdhouse', 'Bird box', `
      .......R.......
      ......RRR......
      .....RRRRR.....
      ....RRRRRRR....
      ...RRRRRRRRR...
      ..RRRRRRRRRRR..
      ...NNNNNNNNN...
      ...NNNNNNNNN...
      ...NNN...NNN...
      ...NNN...NNN...
      ...NNNNNNNNN...
      ...NNNNNNNNN...
      ...NNNNNNNNN...
      .......N.......
      .......N.......`),
    draw('dragonfly', 'Dragonfly', `
      .......B.......
      ......BBB......
      .BBB..BBB..BBB.
      BBBBB..B..BBBBB
      .BBBBBBBBBBBBB.
      ...BBBBBBBBB...
      .BBBBBBBBBBBBB.
      BBBB...B...BBBB
      .BB....B....BB.
      .......B.......
      .......B.......
      .......B.......
      .......B.......
      .......B.......
      ...............`),
    draw('headphones', 'Headphones', `
      ....SSSSSSS....
      .SSSS.....SSSS.
      .SS.........SS.
      .S...........S.
      S.............S
      S.............S
      S.............S
      SSS.........SSS
      RRRS.......SRRR
      RRRS.......SRRR
      RRRS.......SRRR
      RRRS.......SRRR
      SSS.........SSS
      ...............
      ...............`),
  ] },
];

// The runs of filled squares in a line, e.g. [1,1,0,1] is [2, 1]
export function runs(line) {
  const out = [];
  line.forEach((v, i) => { if (v) { if (i && line[i - 1]) out[out.length - 1]++; else out.push(1); } });
  return out.length ? out : [0];
}

// Which numbers in a clue have clearly been found, so they can fade on their
// own before the whole line is done. `marks` is the line as played: 0 nothing,
// 1 filled, 2 crossed (3 crossed by the game, which counts the same). A run of filled squares only counts once it's closed
// off, with a cross or the edge of the grid on both sides, and only when it's
// clear which number it is: either it's in order from one end of the line
// (with nothing left blank before it), or no other number in the clue is the
// same length. e.g. clue [5, 3] with  · · · · · · ✕ ■ ■ ■ ✕ ·  fades the 3.
export function found(clue, marks) {
  const got = clue.map(() => false);
  if (clue.length === 1 && clue[0] === 0) return got;
  // the closed runs, as [start, length]
  const closed = [];
  for (let i = 0; i < marks.length; i++) {
    if (marks[i] !== 1 || (i && marks[i - 1] === 1)) continue;
    let end = i;
    while (end < marks.length && marks[end] === 1) end++;
    if ((i === 0 || marks[i - 1] >= 2) && (end === marks.length || marks[end] >= 2)) closed.push([i, end - i]);
  }
  // in order from each end, stopping at the first blank square
  const fromEnd = (cells, order) => {
    let k = 0;
    for (let i = 0; i < cells.length && k < order.length; i++) {
      if (cells[i] === 0) return;
      if (cells[i] !== 1 || (i && cells[i - 1] === 1)) continue;
      let end = i;
      while (end < cells.length && cells[end] === 1) end++;
      if (end < cells.length && cells[end] === 0) return;   // might be longer
      if (end - i !== clue[order[k]]) return;               // not what's next
      got[order[k++]] = true;
    }
  };
  const forwards = clue.map((_, n) => n);
  fromEnd(marks, forwards);
  fromEnd([...marks].reverse(), forwards.reverse());
  // a length only one number in the clue has
  closed.forEach(([, len]) => {
    const which = clue.flatMap((n, k) => (n === len ? [k] : []));
    if (which.length === 1) got[which[0]] = true;
  });
  return got;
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
