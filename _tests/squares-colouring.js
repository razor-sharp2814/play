// Draws the Squares colouring pages from the puzzles themselves: every picture
// as outlined squares to colour in, with its name. Writes
// printables/squares.svg, which  npm run printables  then makes into the PDF.
// Run it from this folder with:  node squares-colouring.js
// (npm run printables runs it first, so it's never out of step with the game)
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');

// How each size is laid out on the page: columns and rows of pictures
const LAYOUT = { Small: [4, 5], Medium: [3, 4], Large: [2, 3] };
const W = 210, H = 297, SIDE = 12, TOP = 44, BOTTOM = 284;
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');

(async () => {
  const { GROUPS } = await import(path.join(ROOT, 'squares/puzzles.js'));
  const pages = [];
  for (const g of GROUPS) {
    const [cols, rows] = LAYOUT[g.name], per = cols * rows;
    for (let start = 0; start < g.puzzles.length; start += per) pages.push({ g, list: g.puzzles.slice(start, start + per), cols, rows });
  }
  let out = '';
  pages.forEach(({ g, list, cols, rows }, n) => {
    const y0 = n * H, cw = (W - SIDE * 2) / cols, rh = (BOTTOM - TOP) / rows;
    const box = Math.min(cw - 10, rh - 12);   // room for the name underneath
    out += `\n<!-- page ${n + 1}: ${g.name} -->\n<rect y="${y0}" width="${W}" height="${H}" fill="#fff"/>
<text x="105" y="${y0 + 30}" text-anchor="middle" font-family="Raleway, Arial, sans-serif" font-weight="700" font-size="20" letter-spacing="1"
  fill="#fff" stroke="#000" stroke-width="0.7" stroke-linejoin="round">Squares: ${g.name}</text>
<text x="105" y="${y0 + 291}" text-anchor="middle" font-family="Raleway, Arial, sans-serif" font-weight="600" font-size="3.2" fill="#555">Colour in the pictures from Squares · play.razorsharp.digital/squares · page ${n + 1} of ${pages.length}</text>\n`;
    list.forEach((p, i) => {
      const s = box / Math.max(p.w, p.h);
      const x = SIDE + (i % cols) * cw + (cw - box) / 2, y = y0 + TOP + Math.floor(i / cols) * rh + 2;
      // Light lines for the squares, and strong ones wherever the colour
      // changes in the finished picture, so each part has its own shape
      const at = (cx, cy) => (p.art[cy] || '')[cx] || '.', f = v => +v.toFixed(2);
      let squares = '', edges = '';
      for (let cy = 0; cy < p.h; cy++) for (let cx = 0; cx < p.w; cx++) {
        const c = at(cx, cy);
        if (c === '.') continue;
        const X = x + cx * s, Y = y + cy * s;
        squares += `<rect x="${f(X)}" y="${f(Y)}" width="${f(s)}" height="${f(s)}"/>`;
        if (at(cx, cy - 1) !== c) edges += `M${f(X)} ${f(Y)}h${f(s)}`;
        if (at(cx, cy + 1) !== c) edges += `M${f(X)} ${f(Y + s)}h${f(s)}`;
        if (at(cx - 1, cy) !== c) edges += `M${f(X)} ${f(Y)}v${f(s)}`;
        if (at(cx + 1, cy) !== c) edges += `M${f(X + s)} ${f(Y)}v${f(s)}`;
      }
      out += `<g fill="#fff" stroke="#aaa" stroke-width="0.2">${squares}</g>
<path d="${edges}" fill="none" stroke="#000" stroke-width="0.6" stroke-linecap="round"/>
<text x="${+(x + box / 2).toFixed(2)}" y="${+(y + box + 6).toFixed(2)}" text-anchor="middle" font-family="Raleway, Arial, sans-serif" font-weight="600" font-size="4.2">${esc(p.name)}</text>\n`;
    });
  });
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H * pages.length}" width="${W}mm" height="${H * pages.length}mm" data-pages="${pages.length}" data-thumb="12 40 96 96">
<!-- Colouring pages: every picture from the Squares game, ${pages.length} A4 pages
     stacked one under another. Made by _tests/squares-colouring.js from
     squares/puzzles.js, so don't change this by hand. -->
<title>Squares colouring pages</title>${out}</svg>\n`;
  fs.writeFileSync(path.join(ROOT, 'printables/squares.svg'), svg);
  console.log(`printables/squares.svg: ${pages.length} pages`);
})();
