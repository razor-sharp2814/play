// Checks every game still works, including with a poor signal and offline.
// Run it from this folder with:  npm install  (once), then  npm test
// It uses the Google Chrome already installed on this device.
//
// Every folder with a sw.js in it (apart from engine and _template) is
// treated as a game and checked.
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const solver = require('./solver');

const ROOT = path.resolve(__dirname, '..');
const PORT = +process.env.PORT || 8765, BASE = `http://localhost:${PORT}`;
const only = process.argv[2];
const GAMES = fs.readdirSync(ROOT).filter(d =>
  !d.startsWith('_') && !d.startsWith('.') && d !== 'engine' && fs.existsSync(path.join(ROOT, d, 'sw.js')) &&
  (!only || d === only));

// ---------- A local copy of the site with a switchable signal ----------
// fast: normal. slow: every file takes 2.5s. flaky: every 3rd request is
// dropped. offline: nothing gets through.
let signal = 'fast', requestCount = 0;
let engineBump = 0;   // pretend ENGINE_VERSION has been bumped this many times
let pageMarker = '';  // pretend the game's page has changed on the server
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json',
  '.png': 'image/png', '.svg': 'image/svg+xml', '.css': 'text/css' };
const server = http.createServer((req, res) => {
  const url = new URL(req.url, BASE);
  if (signal === 'offline') return req.socket.destroy();
  if (signal === 'flaky' && ++requestCount % 3 === 0) return req.socket.destroy();
  let file = path.join(ROOT, decodeURIComponent(url.pathname));
  if (!file.startsWith(ROOT)) { res.writeHead(403); return res.end(); }
  const send = () => fs.stat(file, (err, st) => {
    if (!err && st.isDirectory()) {
      if (!url.pathname.endsWith('/')) { res.writeHead(301, { location: url.pathname + '/' }); return res.end(); }
      file = path.join(file, 'index.html');
    }
    fs.readFile(file, (err2, data) => {
      if (err2) { res.writeHead(404); return res.end('not found'); }
      if (pageMarker && /\/(index\.html)?$/.test(url.pathname) && url.pathname !== '/') data = String(data).replace('</body>', `<!--${pageMarker}--></body>`);
      if (engineBump && url.pathname === '/engine/sw.js') {
        data = String(data).replace(/ENGINE_VERSION = (\d+)/, (_, n) => `ENGINE_VERSION = ${+n + engineBump}`);
      }
      // the same short browser caching GitHub Pages uses
      res.writeHead(200, { 'content-type': TYPES[path.extname(file)] || 'application/octet-stream', 'cache-control': 'max-age=600' });
      res.end(data);
    });
  });
  signal === 'slow' ? setTimeout(send, 2500) : send();
});
const setSignal = s => { signal = s; requestCount = 0; };
const ENGINE_VERSION = +fs.readFileSync(path.join(ROOT, 'engine/sw.js'), 'utf8').match(/ENGINE_VERSION = (\d+)/)[1];

// ---------- Helpers ----------
let failures = 0;
function check(ok, label, detail = '') {
  console.log(`  ${ok ? 'ok  ' : 'FAIL'} ${label}${detail ? ` (${detail})` : ''}`);
  if (!ok) failures++;
}
async function open(page, url) {
  try { await page.goto(url, { timeout: 15000 }); return true; } catch (_) { return false; }
}
// Wait until the game is saved for offline play, or give up after `ms`.
async function waitUntilSaved(page, ms) {
  const end = Date.now() + ms;
  while (Date.now() < end) {
    const saved = await page.evaluate(async () => {
      const reg = await navigator.serviceWorker.getRegistration();
      return !!(reg && reg.active && reg.active.state === 'activated' && navigator.serviceWorker.controller);
    }).catch(() => false);
    if (saved) return true;
    await page.waitForTimeout(250);
  }
  return false;
}
const savedFiles = page => page.evaluate(async () => {
  const out = {};
  for (const k of await caches.keys()) out[k] = (await (await caches.open(k)).keys()).map(r => new URL(r.url).pathname);
  return out;
});
// Play: tap until the party starts, then swipe and scroll through everything.
// Returns what went wrong along the way.
async function play(page) {
  const problems = [];
  page.on('pageerror', e => problems.push(`script error: ${e.message}`));
  page.on('requestfailed', r => problems.push(`couldn't load ${new URL(r.url()).pathname}`));
  const { width, height } = page.viewportSize();
  // The counter and party are optional (engine/party.js). Games with a
  // counter should party; games without one (like Pictures) just get tapped
  // plenty.
  const hasCounter = await page.evaluate(() => !!document.getElementById('counter'));
  let partied = false;
  for (let i = 0; i < (hasCounter ? 80 : 30) && !partied; i++) {
    await page.mouse.click(width / 2, height / 2);
    await page.waitForTimeout(250);
    if (hasCounter) partied = await page.evaluate(() => document.getElementById('counter').classList.contains('party'));
  }
  if (hasCounter) {
    if (!partied) problems.push('no party after 80 taps');
    await page.waitForTimeout(3500);   // let the party finish
    const count = await page.evaluate(() => document.getElementById('count').textContent);
    if (partied && count !== '0') problems.push(`counter shows ${count} after the party, not 0`);
  }
  for (let i = 0; i < 12; i++) { await page.mouse.wheel(0, 400); await page.waitForTimeout(450); }
  // every picture on the page should actually have loaded
  const broken = await page.evaluate(() => [...document.images].filter(i => i.src && !i.hidden && !(i.complete && i.naturalWidth)).map(i => i.src));
  broken.forEach(src => problems.push(`picture not showing: ${src}`));
  return problems;
}

(async () => {
  await new Promise(r => server.listen(PORT, r));
  const browser = await chromium.launch({ channel: 'chrome' });
  const fresh = async () => {
    const ctx = await browser.newContext({ viewport: { width: 400, height: 800 } });
    ctx.setDefaultTimeout(15000);   // a stuck step fails rather than hanging
    return [ctx, await ctx.newPage()];
  };

  for (const game of GAMES) {
    const url = `${BASE}/${game}/`;
    console.log(`\n${game}`);
    for (const f of ['index.html', 'manifest.json', 'sw.js', 'icon-192.png', 'icon-512.png', 'preview.png']) {
      if (!fs.existsSync(path.join(ROOT, game, f))) check(false, `has ${f}`, f === 'preview.png' ? 'make it with: npm run previews' : '');
    }

    // Link previews (Slack, WhatsApp and so on) need these in the page itself
    const html = fs.readFileSync(path.join(ROOT, game, 'index.html'), 'utf8');
    const meta = p => (html.match(new RegExp(`<meta (?:property|name)="${p}" content="([^"]*)"`)) || [])[1];
    const pageUrl = `https://play.razorsharp.digital/${game}/`;
    const missingTags = ['description', 'og:title', 'og:description', 'og:url', 'og:image', 'og:image:alt', 'twitter:card', 'twitter:image']
      .filter(p => !meta(p) || meta(p).includes('CHANGE-ME'));
    check(!missingTags.length && meta('og:url') === pageUrl && meta('og:image') === `${pageUrl}preview.png`,
      'has link preview tags', missingTags.length ? `missing: ${missingTags.join(', ')}` : `${meta('og:url')} ${meta('og:image')}`);
    if (fs.existsSync(path.join(ROOT, game, 'preview.png'))) {
      const png = fs.readFileSync(path.join(ROOT, game, 'preview.png'));
      check(png.readUInt32BE(16) === 1200 && png.readUInt32BE(20) === 630, 'link preview picture is 1200 x 630');
    }

    // Plays properly with a good signal
    let [ctx, page] = await fresh();
    setSignal('fast');
    await open(page, url);
    const problems = await play(page);
    check(!problems.length, 'plays (counting and partying, if it has a counter) with no errors', problems.slice(0, 3).join('; '));
    await ctx.close();

    // A palm or a handful of fingers landing together counts as one tap
    // (engine/taps.js): five touches a few milliseconds apart, then lifted.
    // Ordinary taps go first, so there's something there to count in games
    // where not every tap counts: in Bubbles, a tap that doesn't count makes
    // the bubble the palm then pops (a tap that does count popped one that
    // happened to be drifting by, so it taps again). Up to 3, to leave room in
    // the sea for another dolphin.
    [ctx, page] = await fresh();
    await open(page, url);
    await page.waitForTimeout(500);
    {
      const { width: tw, height: th } = page.viewportSize();
      const shown = () => page.evaluate(() => (document.getElementById('count') || {}).textContent);
      for (let i = 0; i < 3; i++) {
        const before = await shown();
        await page.mouse.click(tw / 2, th / 2);
        await page.waitForTimeout(200);
        if (await shown() === before) break;
      }
    }
    const smashed = await page.evaluate(async () => {
      if (!document.getElementById('count')) return 'no counter';
      const count = () => +document.getElementById('count').textContent;
      const wait = ms => new Promise(r => setTimeout(r, ms));
      const x = innerWidth / 2, y = innerHeight / 2, el = document.elementFromPoint(x, y);
      const touch = (type, id) => el.dispatchEvent(new PointerEvent(type, { pointerId: 10 + id, pointerType: 'touch',
        isPrimary: id === 0, clientX: x + id * 14, clientY: y, bubbles: true, cancelable: true }));
      const before = count();
      for (let i = 0; i < 5; i++) { touch('pointerdown', i); await wait(15); }
      await wait(60);
      for (let i = 0; i < 5; i++) touch('pointerup', i);
      await wait(500);
      return count() - before;
    });
    if (smashed !== 'no counter') check(smashed === 1, 'a handful of fingers at once counts as one tap', `counted ${smashed}`);
    await ctx.close();

    // Sound: plays when an iPhone is on silent, and comes back after a
    // call or another app. Chrome doesn't do either of those iPhone things, so
    // they're imitated here: a pretend iPhone sound setting, and sound that
    // gets stuck as 'interrupted' until it's woken up.
    [ctx, page] = await fresh();
    await ctx.addInitScript(() => {
      navigator.audioSession = { type: 'auto' };
      const Real = window.AudioContext;
      window.AudioContext = class extends Real {
        constructor(...a) { super(...a); (window.__sounds = window.__sounds || []).push(this); }
      };
    });
    await open(page, url);
    const { width: sw, height: sh } = page.viewportSize();
    await page.mouse.click(sw / 2, sh / 3);
    await page.waitForTimeout(300);
    const first = await page.evaluate(() => ({ session: navigator.audioSession.type, n: (window.__sounds || []).length, state: window.__sounds && window.__sounds[0].state }));
    check(first.session === 'playback', 'asks to play sound even when an iPhone is on silent', `sound setting: ${first.session}`);
    check(first.n === 1 && first.state === 'running', 'sound starts on the first tap', `${first.n} sound player(s), ${first.state}`);
    await page.evaluate(() => {
      const a = window.__sounds[0], realResume = a.resume.bind(a);
      let stuck = true;
      Object.defineProperty(a, 'state', { get: () => (stuck ? 'interrupted' : 'running'), configurable: true });
      a.resume = () => { stuck = false; return realResume(); };
    });
    await page.mouse.click(sw / 2, sh / 3);
    await page.waitForTimeout(300);
    const after = await page.evaluate(() => window.__sounds[0].state);
    check(after === 'running', "sound comes back after it's interrupted", `state after a tap: ${after}`);
    await ctx.close();

    // Saved properly with a good signal, then plays offline
    [ctx, page] = await fresh();
    await open(page, url);
    check(await waitUntilSaved(page, 5000), 'saves itself for offline play');
    const saved = Object.entries(await savedFiles(page)).filter(([k]) => k.startsWith(`${game}-`));
    check(saved.length === 1, 'keeps exactly one saved copy', saved.map(([k]) => k).join(', '));
    const files = saved.length ? saved[0][1] : [];
    const missing = ['/engine/core.js', '/engine/audio.js', '/engine/party.js', '/engine/taps.js', '/engine/settings.js', '/engine/engine.css', `/${game}/index.html`]
      .filter(f => !files.includes(f));
    check(!missing.length, 'saved copy includes the engine', missing.join(', '));
    setSignal('offline');
    check(await open(page, url), 'opens offline');
    const offlineProblems = await play(page);
    check(!offlineProblems.length, 'plays offline with everything showing', offlineProblems.slice(0, 3).join('; '));
    check(await open(page, url + '?utm_source=homescreen'), 'opens offline with ?… on the address');
    await ctx.close();

    // Settings: holding the grey button opens them, with the version and a
    // Refresh app button that gets the latest version (or, with no signal,
    // changes nothing)
    [ctx, page] = await fresh();
    setSignal('fast');
    await open(page, url);
    await waitUntilSaved(page, 5000);
    await page.reload();
    await page.waitForTimeout(500);
    const hold = await page.locator('.gs-hold').boundingBox();
    await page.mouse.move(hold.x + hold.width / 2, hold.y + hold.height / 2);
    await page.mouse.down(); await page.waitForTimeout(3400); await page.mouse.up();
    check(await page.locator('.gs-panel').isVisible(), 'holding the grey button opens the settings');
    const swVersion = fs.readFileSync(path.join(ROOT, game, 'sw.js'), 'utf8').match(/version:\s*(\d+)/)[1];
    await page.waitForTimeout(300);
    const version = await page.locator('.gs-version').innerText();
    check(version === `App version ${swVersion}\nEngine version ${ENGINE_VERSION}`, 'settings show the app and engine versions', version.replace('\n', ' / '));
    const links = await page.locator('.gs-panel a').evaluateAll(as => as.map(a => a.href));
    check(['mailto:hello@razorsharp.digital', 'https://play.razorsharp.digital/', 'https://www.razorsharp.digital/terms-and-conditions',
      'https://www.razorsharp.digital/privacy-policy', 'https://www.razorsharp.digital/cookies-policy'].every(l => links.includes(l)),
      'settings have the help email and links', links.join(' '));
    const tapsBefore = await page.evaluate(() => (document.getElementById('count') || {}).textContent);
    await page.locator('.gs-refresh').click({ trial: true });
    setSignal('offline');
    await page.locator('.gs-refresh').click();
    await page.waitForFunction(() => /Couldn.t reach/.test(document.querySelector('.gs-refresh-note').textContent), null, { timeout: 15000 }).catch(() => {});
    check(/Couldn.t reach/.test(await page.locator('.gs-refresh-note').textContent()), 'Refresh app with no signal says so');
    check(await open(page, url), '...and the game still opens offline');
    check(tapsBefore === await page.evaluate(() => (document.getElementById('count') || {}).textContent), "the settings didn't count as taps in the game");
    setSignal('fast');
    await page.mouse.move(hold.x + hold.width / 2, hold.y + hold.height / 2);
    await page.mouse.down(); await page.waitForTimeout(3400); await page.mouse.up();
    pageMarker = `refreshed-${game}`;
    await page.evaluate(() => { window.__beforeRefresh = true; });
    await page.locator('.gs-refresh').click();
    const restarted = await (async () => { for (let i = 0; i < 60; i++) { await page.waitForTimeout(500); if (!(await page.evaluate(() => window.__beforeRefresh).catch(() => true))) return true; } return false; })();
    check(restarted, 'Refresh app restarts the game');
    pageMarker = '';
    setSignal('offline');
    await page.waitForTimeout(500);
    check(await open(page, url) && (await page.content()).includes(`refreshed-${game}`), 'Refresh app saves the latest version from the server for offline play');
    setSignal('fast');
    await ctx.close();

    // Going back (Android's back swipe): closes the settings and stays in the
    // game. Chrome treats Escape on a keyboard as the same thing. Opened with a
    // finger this time, which mustn't press Done as it lifts.
    ctx = await browser.newContext({ viewport: { width: 400, height: 800 }, hasTouch: true, isMobile: true });
    ctx.setDefaultTimeout(15000);
    page = await ctx.newPage();
    setSignal('fast');
    await open(page, url);
    await page.waitForTimeout(500);
    const cog = await page.locator('.gs-hold').boundingBox();
    const finger = await ctx.newCDPSession(page);
    await finger.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: cog.x + cog.width / 2, y: cog.y + cog.height / 2 }] });
    await page.waitForSelector('.gs-panel:not([hidden])', { timeout: 6000 }).catch(() => {});
    await finger.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await page.waitForTimeout(300);
    const wasOpen = await page.locator('.gs-panel').isVisible();
    await page.keyboard.press('Escape');
    check(wasOpen, 'the settings stay open when the finger lifts');
    check(wasOpen && !(await page.locator('.gs-panel').isVisible()) && page.url() === url, 'going back closes the settings');
    await ctx.close();

    // Party settings (games with a counter): on, at 20, to start with. Set to
    // 10 it parties after 10; switched off, the counter goes and nothing
    // counts, and that's remembered next time
    if (fs.readFileSync(path.join(ROOT, game, 'index.html'), 'utf8').includes('id="counter"')) {
      [ctx, page] = await fresh();
      setSignal('fast');
      await open(page, url);
      await page.waitForTimeout(500);
      const openSettings = async () => {
        const b = await page.locator('.gs-hold').boundingBox();
        await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2);
        await page.mouse.down(); await page.waitForTimeout(3400); await page.mouse.up();
      };
      const { width: pw, height: ph } = page.viewportSize();
      // Taps until a party, returning what the counter showed just before
      // the tap that started it (not every tap counts in every game, e.g.
      // blowing a bubble in Bubbles, so it's the count that matters).
      const tapUntilParty = async n => {
        for (let i = 0; i < n; i++) {
          const before = await page.evaluate(() => document.getElementById('count').textContent);
          await page.mouse.click(pw / 2, ph / 2); await page.waitForTimeout(250);
          if (await page.evaluate(() => document.getElementById('counter').classList.contains('party'))) return { before };
        }
        return null;
      };
      await openSettings();
      const start = await page.evaluate(() => ({ on: document.querySelector('.gs-switch').checked, goal: document.querySelector('.gs-range').value }));
      check(start.on && start.goal === '1', 'party settings start on, at 20', JSON.stringify(start));
      await page.locator('.gs-range').fill('0');
      await page.getByRole('button', { name: 'Done' }).click();
      const after10 = await tapUntilParty(40);
      check(after10 && after10.before === '9', 'set to 10, the party comes on the 10th', after10 ? `counter showed ${after10.before} just before the party` : 'no party');
      await page.waitForTimeout(3500);
      await openSettings();
      await page.locator('.gs-switch').click();
      await page.getByRole('button', { name: 'Done' }).click();
      await page.reload();
      await page.waitForTimeout(500);
      const hidden = await page.evaluate(() => document.getElementById('counter').hidden);
      check(hidden && !(await tapUntilParty(25)), 'switched off, the counter goes and no party comes (and that\'s remembered)');
      await ctx.close();
    }

    // First visit on a patchy signal still saves, then works offline
    [ctx, page] = await fresh();
    setSignal('flaky');
    await open(page, url);
    check(await waitUntilSaved(page, 15000), 'saves itself on a patchy signal');
    setSignal('offline');
    check(await open(page, url), 'then opens offline');
    await ctx.close();

    // First visit on a slow signal: pictures shouldn't wait to download
    // (only for games that have pictures on the page)
    [ctx, page] = await fresh();
    setSignal('slow');
    await open(page, url);
    await page.waitForTimeout(3000);
    if (await page.evaluate(() => document.images.length)) {
      const slowProblems = await play(page);
      check(!slowProblems.length, 'pictures appear straight away on a slow signal', slowProblems.slice(0, 3).join('; '));
    }
    await ctx.close();
    setSignal('fast');
  }

  // All games in one browser: saving one mustn't wipe the others' saved copies
  if (GAMES.length > 1) {
    console.log('\nall games together');
    const [ctx, page] = await fresh();
    setSignal('fast');
    for (const game of GAMES) { await open(page, `${BASE}/${game}/`); await waitUntilSaved(page, 5000); }
    const keys = Object.keys(await savedFiles(page));
    for (const game of GAMES) check(keys.some(k => k.startsWith(`${game}-`)), `${game} still saved after opening the others`);
    setSignal('offline');
    for (const game of GAMES) check(await open(page, `${BASE}/${game}/`), `${game} opens offline`);

    // Bumping ENGINE_VERSION alone makes every game save a fresh copy
    setSignal('fast');
    const before = Object.keys(await savedFiles(page));
    engineBump = 1;
    for (const game of GAMES) { await open(page, `${BASE}/${game}/`); await page.waitForTimeout(3000); }
    const after = Object.keys(await savedFiles(page));
    engineBump = 0;
    for (const game of GAMES) {
      const old = before.find(k => k.startsWith(`${game}-`));
      check(after.some(k => k.startsWith(`${game}-`) && k !== old), `${game} saves a fresh copy when the engine version is bumped`);
    }
    await ctx.close();
  }

  // ---------- Pictures: grown-up settings, adding and looking at pictures ----------
  if (GAMES.includes('pictures')) {
    console.log('\npictures: settings and photos');
    setSignal('fast');
    const [ctx, page] = await fresh();
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    await open(page, `${BASE}/pictures/`);
    await page.waitForTimeout(500);
    const visible = sel => page.evaluate(s => { const e = document.querySelector(s); return !!e && !e.hidden && !e.closest('[hidden]'); }, sel);
    check(await visible('#empty'), 'shows "no pictures yet" to start with');

    const btn = await page.locator('.gs-hold').boundingBox();
    const bx = btn.x + btn.width / 2, by = btn.y + btn.height / 2;

    // A quick press doesn't open the settings
    await page.mouse.move(bx, by); await page.mouse.down(); await page.waitForTimeout(600); await page.mouse.up();
    await page.waitForTimeout(300);
    check(!(await visible('.gs-panel')), "a short press on the settings button doesn't open them");
    const hint = await page.evaluate(() => { const b = document.querySelector('.gs-hold'); return b.classList.contains('gs-nudge') && b.querySelector('.gs-hold-hint').textContent; });
    check(/Click and hold for 3 seconds/.test(hint || ''), 'a click shows how to open the settings', String(hint));

    // A palm (the button held, plus another finger anywhere) doesn't either
    await page.evaluate(async ([x, y]) => {
      const b = document.querySelector('.gs-hold');
      const fire = (el, type, id, px, py) => el.dispatchEvent(new PointerEvent(type, { pointerId: id, pointerType: 'touch', clientX: px, clientY: py, bubbles: true, cancelable: true }));
      fire(b, 'pointerdown', 31, x, y);
      await new Promise(r => setTimeout(r, 40));
      fire(document.body, 'pointerdown', 32, x - 60, y + 40);
      await new Promise(r => setTimeout(r, 3600));
      fire(b, 'pointerup', 31, x, y); fire(document.body, 'pointerup', 32, x - 60, y + 40);
    }, [bx, by]);
    check(!(await visible('.gs-panel')), "a palm on the settings button doesn't open them");

    // Holding it for 3 seconds does
    await page.mouse.down(); await page.waitForTimeout(3400); await page.mouse.up();
    await page.waitForTimeout(200);
    check(await visible('.gs-panel'), 'holding the settings button for 3 seconds opens them');

    // Make an album, type a name (typing must work inside the settings)
    await page.getByRole('button', { name: 'New album' }).click();
    await page.locator('#pic-name').fill('');
    await page.locator('#pic-name').focus();
    await page.keyboard.type('Seaside');
    await page.keyboard.press('Enter');
    check(await page.locator('#pic-name').inputValue() === 'Seaside', 'typing works in the settings');

    // Add pictures: two real ones (one huge) and one that isn't a picture
    const makeImage = (w, h, colour) => page.evaluate(([w, h, colour]) => {
      const c = document.createElement('canvas'); c.width = w; c.height = h;
      const g = c.getContext('2d'); g.fillStyle = colour; g.fillRect(0, 0, w, h);
      return c.toDataURL('image/png').split(',')[1];
    }, [w, h, colour]);
    const images = [
      { name: 'big.png', mimeType: 'image/png', buffer: Buffer.from(await makeImage(3000, 1500, '#e63946'), 'base64') },
      { name: 'small.png', mimeType: 'image/png', buffer: Buffer.from(await makeImage(400, 600, '#457b9d'), 'base64') },
      { name: 'broken.jpg', mimeType: 'image/jpeg', buffer: Buffer.from('not a picture') },
    ];
    await page.locator('.gs-panel input[type=file]').setInputFiles(images);
    await page.waitForFunction(() => document.querySelectorAll('.pic-grid button').length === 2, null, { timeout: 10000 }).catch(() => {});
    check(await page.locator('.pic-grid button').count() === 2, 'adds the pictures that can be read');
    const note = await page.locator('.pic-progress').textContent();
    check(/couldn.t be read/.test(note), 'says when a picture couldn’t be read', note);
    const sizes = await page.evaluate(() => new Promise(resolve => {
      indexedDB.open('pictures').onsuccess = ev => {
        ev.target.result.transaction('photos').objectStore('photos').getAll().onsuccess = async e2 => {
          resolve(await Promise.all(e2.target.result.map(async p => { const b = await createImageBitmap(p.full); return [b.width, b.height, p.full.type]; })));
        };
      };
    }));
    check(sizes.length && sizes[0][0] === 2048 && sizes[0][1] === 1024 && sizes[0][2] === 'image/jpeg', 'big pictures are shrunk to screen size', JSON.stringify(sizes));

    // Done: straight into the pictures (only one album, so no album choice)
    await page.getByRole('button', { name: 'Done' }).click();
    await page.waitForTimeout(500);
    const onScreen = () => page.evaluate(() => {
      const s = [...document.querySelectorAll('.slide')].find(e => e.style.left === '0%');
      const img = s && s.querySelector('.photo');
      return { id: s && s.dataset.photo, shown: !!(img && img.complete && img.naturalWidth) };
    });
    const first = await onScreen();
    check(await visible('#viewer') && first.shown, 'shows the first picture after closing the settings');
    check(!(await visible('#home')), 'no albums button with only one album');

    const { width, height } = page.viewportSize();
    await page.mouse.move(width * 0.7, height * 0.3); await page.mouse.down();
    await page.mouse.move(width * 0.4, height * 0.3, { steps: 5 }); await page.mouse.move(width * 0.1, height * 0.3, { steps: 5 });
    await page.mouse.up();
    await page.waitForTimeout(700);
    const second = await onScreen();
    check(second.id !== first.id && second.shown, 'swiping shows the next picture');
    await page.mouse.click(width / 2, height / 2);
    await page.waitForTimeout(700);
    check((await onScreen()).id === first.id, 'tapping shows the next picture (and goes round again at the end)');
    await page.locator('#prev').click();
    await page.waitForTimeout(700);
    check((await onScreen()).id === second.id, 'with a mouse, the arrow goes back a picture');

    // Pictures are still there offline, after the game is closed and reopened
    await waitUntilSaved(page, 5000);
    setSignal('offline');
    await page.reload();
    await page.waitForTimeout(800);
    check(await visible('#viewer') && (await onScreen()).shown, 'pictures are still there offline after reopening');
    setSignal('fast');

    // A second album: now there's a choice of albums. (Opening the settings
    // from the keyboard this time: Tab to the button, hold down Enter.)
    await page.locator('.gs-hold').focus();
    await page.keyboard.down('Enter'); await page.waitForTimeout(3400); await page.keyboard.up('Enter');
    check(await visible('.gs-panel'), 'holding Enter on the settings button opens them');
    await page.getByRole('button', { name: 'New album' }).click();
    await page.locator('.gs-panel input[type=file]').setInputFiles([images[1]]);
    await page.waitForFunction(() => document.querySelectorAll('.pic-grid button').length === 1, null, { timeout: 10000 }).catch(() => {});
    await page.keyboard.press('Escape');
    await page.waitForTimeout(500);
    check(await visible('.gs-panel') && await page.getByRole('button', { name: 'New album' }).isVisible(), "going back from an album's settings goes to the list of albums");
    await page.getByRole('button', { name: 'Done' }).click();
    await page.waitForTimeout(500);
    check(await visible('#viewer') && await visible('#home'), 'stays on the same pictures, now with an albums button');
    await page.locator('#home').click();
    await page.waitForTimeout(500);
    check(await visible('#albums') && await page.locator('.album').count() === 2, 'the albums button shows a choice of both albums');
    await page.locator('.album').last().click();
    await page.waitForTimeout(500);
    check(await visible('#viewer') && (await onScreen()).shown, 'choosing an album shows its pictures');
    await page.keyboard.press('Escape');
    await page.waitForTimeout(300);
    check(await visible('#albums'), 'going back from the pictures goes to the albums');

    check(!errors.length, 'no script errors', errors.slice(0, 3).join('; '));
    await ctx.close();
  }

  // ---------- Updates reach saved copies ----------
  // Each scenario puts out a "new version" (by bumping ENGINE_VERSION) while
  // a saved game is open, and checks when the game swaps over to it.
  const markOld = page => page.evaluate(() => { window.__oldVersion = true; });
  const isOld = page => page.evaluate(() => !!window.__oldVersion).catch(() => true);   // mid-reload counts as old
  const newVersionSaved = (page, n) => page.evaluate(n => caches.keys().then(k => k.some(x => x.endsWith(`-engine${n}`))), n).catch(() => false);
  async function waitFor(fn, ms) {
    const end = Date.now() + ms;
    while (Date.now() < end) { if (await fn()) return true; await new Promise(r => setTimeout(r, 250)); }
    return false;
  }
  async function openSaved(game) {
    const [ctx, page] = await fresh();
    await open(page, `${BASE}/${game}/`);
    await waitUntilSaved(page, 5000);
    await page.reload();               // now running from the saved copy
    await page.waitForTimeout(500);
    return [ctx, page];
  }
  const ENGINE_NOW = +fs.readFileSync(path.join(ROOT, 'engine/sw.js'), 'utf8').match(/ENGINE_VERSION = (\d+)/)[1];
  const newVersionSaved2 = (page) => newVersionSaved(page, ENGINE_NOW + engineBump);

  for (const game of GAMES) {
    console.log(`\n${game}: updates`);
    setSignal('fast');

    // Just opened, not played yet: swaps straight away
    let [ctx, page] = await openSaved(game);
    await markOld(page);
    engineBump++;
    await page.evaluate(() => window.dispatchEvent(new Event('online')));
    check(await waitFor(() => newVersionSaved2(page), 10000), 'downloads a new version when the signal comes back');
    check(await waitFor(async () => !(await isOld(page)), 8000), 'swaps to it straight away if no one has played yet');
    await ctx.close();

    // Being played: doesn't interrupt, then swaps when put away
    [ctx, page] = await openSaved(game);
    const { width, height } = page.viewportSize();
    await page.mouse.click(width / 2, height / 2);
    await markOld(page);
    engineBump++;
    await page.evaluate(() => window.dispatchEvent(new Event('online')));
    await waitFor(() => newVersionSaved2(page), 10000);
    let interrupted = false;
    for (let i = 0; i < 8; i++) {
      await page.mouse.click(width / 2, height / 2);
      await page.waitForTimeout(1000);
      if (!(await isOld(page))) interrupted = true;
    }
    check(!interrupted, "doesn't reload while someone is playing");
    await page.evaluate(() => {
      Object.defineProperty(document, 'visibilityState', { value: 'hidden', configurable: true });
      document.dispatchEvent(new Event('visibilitychange'));
    });
    check(await waitFor(async () => !(await isOld(page)), 5000), 'swaps to the new version when put away');
    await ctx.close();

    // Played, then left alone: swaps after 30 seconds with no taps
    if (game === GAMES[0]) {
      [ctx, page] = await openSaved(game);
      await page.mouse.click(width / 2, height / 2);
      await markOld(page);
      engineBump++;
      await page.evaluate(() => window.dispatchEvent(new Event('online')));
      await waitFor(() => newVersionSaved2(page), 10000);
      await page.waitForTimeout(20000);
      const tooSoon = !(await isOld(page));
      check(!tooSoon && await waitFor(async () => !(await isOld(page)), 15000), 'swaps after 30 seconds left alone');
      await ctx.close();
    }
    engineBump = 0;
  }

  // ---------- Squares: fair puzzles, light and dark, and solving one ----------
  if (GAMES.includes('squares')) {
    console.log('\nsquares: puzzles, looks and solving');
    setSignal('fast');
    const [ctx, page] = await fresh();
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.emulateMedia({ colorScheme: 'light' });
    await open(page, `${BASE}/squares/`);
    const puzzles = await page.evaluate(async () => (await import('./puzzles.js')).PUZZLES.map(p => ({ ...p, row: null, col: null })));
    const unfair = puzzles.filter(p => {
      if (p.art.some(r => r.length !== p.w)) return true;
      try { return solver.solve(p).solved !== true; } catch (_) { return true; }
    });
    check(puzzles.length && !unfair.length, 'every puzzle can be solved without guessing', unfair.map(p => p.id).join(', ') || `${puzzles.length} puzzles`);
    check(new Set(puzzles.map(p => p.id)).size === puzzles.length, 'every puzzle has its own id');
    // Single numbers fade once they're clearly found (. blank, # filled, x crossed)
    const fades = await page.evaluate(async () => {
      const { found } = await import('./puzzles.js');
      const line = s => [...s].map(c => '.#x'.indexOf(c));
      return [
        [[5, 3], '......x###x.', 'ft'],   // the 3, closed off with crosses
        [[5, 3], '.........###', 'ff'],   // a blank next to it: could be longer
        [[5, 3], '#####x......', 'tf'],   // the 5, from the edge
        [[3, 3], '....x###x...', 'ff'],   // could be either 3
        [[3, 3], 'x###x.......', 'tf'],   // the first 3, in order from the edge
        [[3, 3], '....x...x###', 'ft'],   // the last 3, in order from the other edge
      ].filter(([clue, s, want]) => found(clue, line(s)).map(v => (v ? 't' : 'f')).join('') !== want).map(([, s]) => s);
    });
    check(!fades.length, 'a number fades on its own once it\'s clearly found', fades.join(', '));

    // Looks: follows the device, then remembers what's chosen, settings too
    const lookNow = () => page.evaluate(() => document.documentElement.dataset.look);
    check(await lookNow() === 'light', 'starts light on a light device');
    await page.emulateMedia({ colorScheme: 'dark' });
    check(await waitFor(async () => await lookNow() === 'dark', 3000), 'follows the device into the dark');
    await page.emulateMedia({ colorScheme: 'light' });
    await waitFor(async () => await lookNow() === 'light', 3000);
    // Open puzzles: one in each group to start with, and a tab for each group
    const openTiles = async () => {
      let n = 0;
      for (const t of await page.locator('[role="tab"]').all()) { await t.click(); n += await page.locator('.tile:not(:disabled)').count(); }
      await page.locator('[role="tab"]').first().click();
      return n;
    };
    check(await page.locator('[role="tab"]').count() === 3, 'a tab for each group of puzzles');
    check(await openTiles() === 3, 'only the first puzzle of each group is open to start with');
    check(await page.locator('.tile').first().innerText() === 'Next puzzle' && await page.locator('.tile').nth(1).isDisabled(),
      'the open one is the "Next puzzle", and the rest are locked');

    const savedLook = () => page.evaluate(() => localStorage.getItem('squares:look'));
    await page.locator('#look').click();
    check(await savedLook() === 'light' && await lookNow() === 'light', 'the look button goes from matching the device to light');
    await page.locator('#look').click();
    await page.reload();
    check(await lookNow() === 'dark', 'then dark, and remembers it, even on a light device');
    await page.locator('#look').click();
    check(await savedLook() === 'auto' && await lookNow() === 'light', 'then back to matching the device');
    await page.locator('#look').click(); await page.locator('#look').click();
    const holdSettings = async () => {
      const b = await page.locator('.gs-hold').boundingBox();
      await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2);
      await page.mouse.down(); await page.waitForTimeout(3400); await page.mouse.up();
    };
    await holdSettings();
    const panel = await page.evaluate(() => getComputedStyle(document.querySelector('.gs-panel')).backgroundColor);
    check(panel === 'rgb(23, 22, 28)', 'the settings are dark too, even on a light device', panel);
    check(await page.locator('.gs-range').count() === 0, 'the celebration setting is just a switch');
    await page.getByRole('button', { name: 'Done' }).click();

    // Play one from the keyboard: undo, check, carry on after a reload, solve
    const solveIt = async (p, from = 0) => {
      for (let i = from; i < p.answer.length; i++) {
        if (p.answer[i]) await page.keyboard.press(' ');
        await page.keyboard.press('ArrowRight');
        if (i % p.w === p.w - 1) await page.keyboard.press('ArrowDown');
      }
    };
    const kept = () => page.evaluate(() => JSON.parse(localStorage.getItem('squares:progress') || '{}'));
    const brightest = () => page.evaluate(() => {   // how bright the brightest part of the board is
      const c = document.getElementById('board'), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data;
      let most = 0;
      for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 200) most = Math.max(most, 0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2]);
      return Math.round(most);
    });
    const [heart, house] = puzzles;
    await page.locator(`[data-id="${heart.id}"]`).click();
    await page.keyboard.press('ArrowRight');           // marks the first square
    await page.keyboard.press(' ');                    // a mistake: it's empty
    const shook = await page.evaluate(() => document.getElementById('board').classList.contains('shake'));
    check((await kept()).heart.marks[0] === '3' && shook, 'filling a square that should be empty shakes, and crosses it in red');
    await page.keyboard.press(' ');
    check((await kept()).heart.marks[0] === '3' && await page.locator('#undo').isDisabled(), 'and the red cross stays, with nothing to undo');
    await page.keyboard.press('ArrowRight'); await page.keyboard.press(' ');
    check((await kept()).heart.marks[1] === '1', 'filling a square is saved straight away');
    await page.locator('#undo').click();
    check((await kept()).heart.marks[1] === '0', 'undo takes it back');
    await page.locator('#board').focus();
    await page.keyboard.press(' ');
    const colourAt = () => page.evaluate(() => {   // the middle of the second square
      const c = document.getElementById('board'), [x, y, s] = c.dataset.grid.split(' ').map(Number), k = c.height / innerHeight;
      return [...c.getContext('2d').getImageData(Math.round((x + s * 1.5) * k), Math.round((y + s / 2) * k), 1, 1).data].slice(0, 3).join();
    });
    check(await page.locator('#colour').getAttribute('aria-pressed') === 'false', 'squares are in one colour to start with');
    const before = await colourAt();
    await page.locator('#colour').click();
    await page.waitForTimeout(100);
    check(await page.locator('#colour').getAttribute('aria-pressed') === 'true' && await page.evaluate(() => localStorage.getItem('squares:colour')) === 'true',
      'the colour button switches to colour, and is remembered');
    const after = await colourAt();
    check(after !== before, 'a filled square shows the picture\'s colour', `${before} to ${after}`);
    await page.locator('#colour').click();
    check(await page.locator('#colour').getAttribute('aria-pressed') === 'false', 'and back to one colour');
    await page.locator('#board').focus();
    await page.reload();
    check(await page.locator('#play').isVisible() && (await kept()).heart.marks[1] === '1', 'goes back to the same puzzle after a reload');
    await page.keyboard.press('ArrowRight');           // back to the first square
    await page.keyboard.press('ArrowRight'); await page.keyboard.press('ArrowRight');
    // (Confetti should show even on a device set to reduce motion: it has its
    // own switch in the settings)
    await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'reduce' });
    await page.evaluate(() => {
      const make = AudioContext.prototype.createOscillator;
      window.__notes = 0;
      Object.defineProperty(navigator, 'vibrate', { value: p => { window.__buzz = String(p); return true; }, configurable: true });
      AudioContext.prototype.createOscillator = function () { window.__notes++; return make.call(this); };
    });
    // the square before: rub it out, cross it, rub that out, then fill it again
    for (const k of ['ArrowLeft', ' ', 'x', 'x', ' ', 'ArrowRight']) await page.keyboard.press(k);
    check(await page.evaluate(() => window.__buzz) === undefined, "placing a square or cross doesn't buzz");
    await page.evaluate(() => { window.__notes = 0; });
    await solveIt(heart, 2);
    check((await kept()).heart.solved && await page.locator('#name').innerText().then(t => t.startsWith('Heart')), 'solving it shows the picture and its name');
    await page.waitForTimeout(100);
    const early = await brightest();
    await page.waitForTimeout(700);
    const later = await brightest();
    const below = await page.evaluate(() => {        // anything drawn under the picture is confetti
      const c = document.getElementById('board'), [, y, s] = c.dataset.grid.split(' ').map(Number), k = c.height / innerHeight;
      const top = Math.ceil((y + s * 5 + 4) * k), d = c.getContext('2d').getImageData(0, top, c.width, c.height - top).data;
      return d.some((v, i) => i % 4 === 3 && v > 0);
    });
    check(below, 'solving it throws confetti');
    check(await page.evaluate(() => window.__buzz) === '12,90,12', 'and buzzes gently');
    // a tick for each square, then the 6 notes of the fanfare
    const filled = heart.answer.filter((v, i) => v && i >= 2).length, notes = await page.evaluate(() => window.__notes);
    check(notes === filled + 6, 'and plays the fanfare', `${notes} notes, ${filled} from filling squares`);
    check(early > 0 && Math.max(early, later) < 200, 'the celebration has nothing glaring in it in the dark', `brightest ${Math.max(early, later)} of 255`);

    // Next puzzle, solved by sliding a finger (well, a mouse) along the rows
    await page.locator('#next').click();
    check((await page.locator('#name').innerText()).startsWith('Next puzzle') && await page.evaluate(() => sessionStorage.getItem('squares:open')) === 'house',
      'finishing one opens the next, and next puzzle goes to it');
    await page.waitForTimeout(200);
    const [gx, gy, size] = (await page.locator('#board').getAttribute('data-grid')).split(' ').map(Number);
    const px = x => gx + (x + 0.5) * size, py = y => gy + (y + 0.5) * size;
    for (let y = 0; y < house.h; y++) {
      const row = house.answer.slice(y * house.w, (y + 1) * house.w), a = row.indexOf(1), b = row.lastIndexOf(1);
      await page.mouse.move(px(a), py(y)); await page.mouse.down(); await page.mouse.move(px(b), py(y)); await page.mouse.up();
    }
    check(!!(await kept()).house?.solved, 'sliding along a row fills it');

    // Going back: one screen at a time, settings then puzzle then the list
    const inPuzzle = () => page.locator('#play').isVisible(), inSettings = () => page.locator('.gs-panel').isVisible();
    await page.locator('#next').click();
    await holdSettings();
    const opened = await inPuzzle() && await inSettings();
    await page.keyboard.press('Escape');
    check(opened && await inPuzzle() && !(await inSettings()), 'going back from the settings goes to the puzzle');
    await page.keyboard.press('Escape');
    check(!(await inPuzzle()) && await page.locator('#list').isVisible(), 'and going back again goes to the list');

    // A back swipe that starts on the board: the device cancels the touch
    await page.locator('.tile:not(:disabled)').last().click();
    await page.waitForTimeout(200);
    await page.mouse.move(2, 400);   // off the board
    await page.waitForTimeout(100);
    const swiped = await page.evaluate(() => {
      const board = document.getElementById('board'), [x, y, s] = board.dataset.grid.split(' ').map(Number);
      const seen = () => { const c = board.getContext('2d'), k = board.height / innerHeight; return c.getImageData(x * k, y * k, s * 5 * k, s * 5 * k).data.join(); };
      const frame = () => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
      const touch = (type, col) => board.dispatchEvent(new PointerEvent(type, { pointerId: 50, pointerType: 'touch', clientX: x + (col + 0.5) * s, clientY: y + s / 2, bubbles: true }));
      return (async () => {
        const before = seen();
        touch('pointerdown', 4); touch('pointermove', 1); await frame();
        const during = seen();
        touch('pointercancel', 1); await frame();
        return during !== before && seen() === before;
      })();
    });
    check(swiped, "a back swipe over the board doesn't mark any squares");
    check(!errors.length, 'no errors along the way', errors.slice(0, 3).join('; '));
    await ctx.close();
  }

  await browser.close();
  server.close();
  console.log(failures ? `\n${failures} check(s) failed` : '\nAll checks passed');
  process.exit(failures ? 1 : 0);
})();
