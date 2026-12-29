// The basics every game needs: a full-screen canvas, a locked-down screen
// that little fingers can't zoom, scroll or select, keeping the screen awake,
// and keeping the saved copy up to date.

// Call once at the start of every game. (The first save for offline play
// isn't here: it lives in each game's page, so it still runs even if these
// engine files didn't download on a poor signal.)
export function startGame() {
  lockDown();
  keepUpToDate();
  splash();
}

// The game's icon and name for a moment when it's opened, which then fades
// away. Only when it's opened, not when it reloads itself (for a new version,
// or Refresh app in the settings). A tap makes it go straight away.
// The icon's own colours carry on to the edges of the screen, as one smooth
// background (its top, middle and bottom colours), and the icon's edges
// soften into it, so it sits there with no edge.
const SPLASH_FOR = 1500, SPLASH_FADE = 500;   // ms
export function splash() {
  const key = `splash:${gameName()}`;
  try { if (sessionStorage.getItem(key)) return; sessionStorage.setItem(key, '1'); } catch (_) {}
  const root = document.documentElement, meta = document.querySelector('meta[name="theme-color"]');
  const link = document.querySelector('link[rel="icon"]');
  const el = document.createElement('div');
  el.id = 'splash';
  el.setAttribute('aria-hidden', 'true');
  el.style.background = root.style.background || (meta && meta.content) || '#222';
  el.style.color = light(el.style.background) ? '#27272a' : '#ffffff';
  el.innerHTML = '<canvas></canvas><img alt=""><span></span>';
  el.querySelector('span').textContent = document.title;
  document.body.append(el);
  const canvas = el.querySelector('canvas'), img = el.querySelector('img');
  let colours = null;
  const paint = () => {
    if (!img.naturalWidth) return;
    const n = img.naturalWidth;
    if (!colours) {
      // the icon's average colour along its top, its two sides and its bottom
      const t = document.createElement('canvas'); t.width = t.height = n;
      const tc = t.getContext('2d'); tc.drawImage(img, 0, 0);
      const avg = (x, y, w, h) => {
        const d = tc.getImageData(x, y, w, h).data, sum = [0, 0, 0];
        for (let i = 0; i < d.length; i += 4) { sum[0] += d[i]; sum[1] += d[i + 1]; sum[2] += d[i + 2]; }
        return `rgb(${sum.map(v => Math.round(v / (d.length / 4))).join(',')})`;
      };
      const e = Math.max(2, Math.round(n * 0.02));
      colours = { top: avg(0, e, n, e), middle: avg(e, Math.round(n * 0.4), e, Math.round(n * 0.2)), bottom: avg(0, n - 2 * e, n, e) };
    }
    const dpr = devicePixelRatio || 1, W = innerWidth, H = innerHeight, r = img.getBoundingClientRect();
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    const c = canvas.getContext('2d');
    c.scale(dpr, dpr);
    // the colours change near the icon, so they match it where they meet
    const at = v => Math.min(1, Math.max(0, v / H)), reach = Math.max(r.height, H * 0.12);
    const sky = c.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(at(r.top - reach), colours.top);
    sky.addColorStop(at(r.top + r.height / 2), colours.middle);
    sky.addColorStop(at(r.bottom + reach), colours.bottom);
    c.fillStyle = sky; c.fillRect(0, 0, W, H);
    // the icon, its edges faded out
    const size = Math.round(r.width * dpr), f = document.createElement('canvas');
    f.width = f.height = size;
    const fc = f.getContext('2d');
    fc.drawImage(img, 0, 0, size, size);
    fc.globalCompositeOperation = 'destination-in';
    for (const [x1, y1] of [[size, 0], [0, size]]) {
      const g = fc.createLinearGradient(0, 0, x1, y1);
      g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(0.3, '#000'); g.addColorStop(0.7, '#000'); g.addColorStop(1, 'rgba(0,0,0,0)');
      fc.fillStyle = g; fc.fillRect(0, 0, size, size);
    }
    c.drawImage(f, r.left, r.top, r.width, r.height);
    img.style.visibility = 'hidden';   // it's drawn on the canvas instead, in the same place
    // the name is written to suit the colour under it
    const [R, G, B] = c.getImageData(Math.round((r.left + r.width / 2) * dpr), Math.round((r.bottom + 30) * dpr), 1, 1).data;
    el.style.color = 0.2126 * R + 0.7152 * G + 0.0722 * B > 160 ? '#27272a' : '#ffffff';
  };
  img.addEventListener('load', paint);
  addEventListener('resize', paint);
  // the big icon, for a sharp picture on any screen (falls back to the small one)
  if (link) {
    const small = link.getAttribute('href');
    img.addEventListener('error', () => { if (img.getAttribute('src') !== small) img.src = small; }, { once: true });
    img.src = small.replace('192', '512');
  }
  let gone = false;
  const go = () => {
    if (gone) return;
    gone = true;
    el.classList.add('gone');
    setTimeout(() => { el.remove(); removeEventListener('resize', paint); }, SPLASH_FADE);
  };
  setTimeout(go, SPLASH_FOR);
  el.addEventListener('pointerdown', ev => { ev.stopPropagation(); go(); });
}
// Is a colour light enough to need dark writing on it?
function light(colour) {
  const c = document.createElement('canvas').getContext('2d');
  c.fillStyle = colour;
  const hex = c.fillStyle;   // always comes back as #rrggbb (or rgba for see-through)
  const m = hex.match(/^#(..)(..)(..)$/);
  if (!m) return false;
  const [r, g, b] = m.slice(1).map(v => parseInt(v, 16));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 160;
}

// Stop long-presses, zooming, text selection, scrolling and key presses from
// doing anything except play the game.
//
// Anything inside an element marked data-unlocked (such as the grown-ups'
// settings in engine/settings.js) is left alone, so it can scroll and be
// typed into as normal.
const unlocked = ev => ev.target instanceof Element && !!ev.target.closest('[data-unlocked]');
export function lockDown() {
  const block = ev => { if (!unlocked(ev)) ev.preventDefault(); };
  ['contextmenu', 'dragstart', 'selectstart', 'gesturestart'].forEach(e => document.addEventListener(e, block));
  document.addEventListener('touchmove', block, { passive: false });
  document.addEventListener('keydown', block);
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') keepAwake(); });
}

// Keep the screen awake while playing (if the device allows it). Call on a tap.
let wakeLock = null;
export async function keepAwake() {
  try { if ('wakeLock' in navigator) wakeLock = await navigator.wakeLock.request('screen'); } catch (_) {}
}

// Look for a new version of the game whenever there's a chance of signal, and
// swap to it at a moment that won't interrupt play.
//
// Devices only check for a new version when a game is opened from scratch. But
// a device often just wakes a game back up from the background, or the game is
// left open for ages, so this also checks:
//   - whenever the game comes back on screen
//   - when the signal comes back
//   - every 30 minutes while it's open
// A new version downloads in the background. When it's ready, engine/sw.js
// tells the game, and the game reloads into it straight away if no one has
// played yet, otherwise when it's put away or after 30 seconds with no taps,
// so no one is cut off mid-play.
const UPDATE_EVERY = 30 * 60 * 1000;   // ms
const RELOAD_WHEN_IDLE = 30 * 1000;    // ms with no taps before swapping
export function keepUpToDate() {
  if (!('serviceWorker' in navigator)) return;
  const sw = navigator.serviceWorker;
  const check = () => sw.getRegistration().then(reg => reg && reg.update()).catch(() => {});
  window.addEventListener('online', check);
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') check(); });
  setInterval(check, UPDATE_EVERY);

  let lastPlayed = 0, waiting = false;   // 0 = not touched since it opened
  const played = () => { lastPlayed = Date.now(); };
  ['pointerdown', 'wheel'].forEach(e => document.addEventListener(e, played, { capture: true, passive: true }));

  sw.addEventListener('message', ev => {
    if (!ev.data || ev.data.type !== 'new-version' || waiting) return;
    waiting = true;
    if (ev.ports[0]) ev.ports[0].postMessage('will-reload');   // so engine/sw.js leaves it to us
    const reload = () => location.reload();
    // put away, or only just opened and not played yet: swap straight away
    if (document.visibilityState === 'hidden' || !lastPlayed) return reload();
    // put away (or brought back before the reload could happen)
    document.addEventListener('visibilitychange', reload);
    setInterval(() => { if (Date.now() - lastPlayed >= RELOAD_WHEN_IDLE) reload(); }, 1000);
  });
  sw.startMessages();
}

// Make a canvas fill the screen sharply, and keep it that way when the screen
// turns or resizes. onResize(width, height) runs straight away and after every
// change, so the game can work out its own sizes. Returns the drawing context.
export function fitCanvas(canvas, onResize) {
  const ctx = canvas.getContext('2d');
  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = window.innerWidth, h = window.innerHeight;
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (onResize) onResize(w, h);
  }
  window.addEventListener('resize', resize);
  resize();
  return ctx;
}

// This game's folder name, e.g. "dolphins" for /dolphins/. Saved copies and
// saved settings are named after it, so games never mix theirs up.
export function gameName() {
  const dirs = location.pathname.split('/').filter(Boolean);
  if (dirs.length && /\.[a-z0-9]+$/i.test(dirs[dirs.length - 1])) dirs.pop();   // .../index.html
  return dirs[dirs.length - 1] || 'game';
}
