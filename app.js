import { Chess } from './chess.js';

const FILES = 'abcdefgh';
const FS_PROJECT = 'chess-rooms-e5800';
const FS_BASE = `https://firestore.googleapis.com/v1/projects/${FS_PROJECT}/databases/(default)/documents/rooms`;
const POLL_MS = 1000;
const PING_MS = 8000;
const PRESENT_MS = 22000;
const REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const BUILD = '12';

const el = (id) => document.getElementById(id);
const setText = (n, v) => { if (n && n.textContent !== v) n.textContent = v; };

/* ============================================================
   Pieces: drawn for this game, one set per design.
   Each is a flat silhouette built from the same six shapes with
   a different weight, corner radius and palette per design.
   ============================================================ */
const STYLES = {
  night: { light: '#fdfbff', dark: '#221d3d', lineLight: '#2b2550', lineDark: '#cfc9e6', sw: 3.2, r: 8 },
  paper: { light: '#ffffff', dark: '#2b2550', lineLight: '#2b2550', lineDark: '#8f88b8', sw: 3.4, r: 4 },
  clay: { light: '#fdf2e4', dark: '#4a2d1c', lineLight: '#a5502f', lineDark: '#f2d9c1', sw: 3.2, r: 1 },
};

function shape(type, r) {
  switch (type) {
    case 'P':
      return `<circle cx="50" cy="31" r="12.5"/>
        <path d="M40 44 h20 l6 24 h-32 z"/>
        <rect x="28" y="68" width="44" height="12" rx="${r}"/>`;
    case 'R':
      return `<path d="M30 20 h9 v7 h7 v-7 h8 v7 h7 v-7 h9 v15 h-40 z"/>
        <rect x="39" y="35" width="22" height="33" rx="${r * 0.4}"/>
        <rect x="28" y="68" width="44" height="12" rx="${r}"/>`;
    case 'N':
      return `<path d="M33 68c-4-13-1-24 8-30l4-8-2-9 9 6c9-4 17 1 19 9l11 5c3 2 2 7-2 8l-9 1c-1 8-4 14-8 18z"/>
        <circle cx="55" cy="34" r="2.4" fill="none"/>`;
    case 'B':
      return `<path d="M50 14c12 11 18 21 18 30a18 18 0 0 1-36 0c0-9 6-19 18-30z"/>
        <path d="M50 27 L60 37" fill="none" stroke-width="4"/>
        <rect x="38" y="56" width="24" height="7" rx="${r * 0.5}"/>
        <rect x="28" y="68" width="44" height="12" rx="${r}"/>`;
    case 'Q':
      return `<path d="M25 29 l10 16 7-20 8 20 8-20 7 20 10-16 3 25 h-56 z"/>
        <circle cx="35" cy="27" r="3.4"/><circle cx="50" cy="23" r="3.4"/><circle cx="65" cy="27" r="3.4"/>
        <rect x="34" y="54" width="32" height="10" rx="${r * 0.5}"/>
        <rect x="28" y="68" width="44" height="12" rx="${r}"/>`;
    case 'K':
      return `<rect x="45.5" y="6" width="9" height="20" rx="2"/>
        <rect x="37" y="12" width="26" height="8" rx="2"/>
        <path d="M31 28 h38 l-5 17 h-28 z"/>
        <rect x="36" y="45" width="28" height="11" rx="${r * 0.5}"/>
        <rect x="28" y="68" width="44" height="12" rx="${r}"/>`;
    default:
      return '';
  }
}

function pieceSvg(key) {
  const theme = document.documentElement.dataset.theme || 'paper';
  const st = STYLES[theme] || STYLES.paper;
  const white = key[0] === 'w';
  const fill = white ? st.light : st.dark;
  const line = white ? st.lineLight : st.lineDark;
  return `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
    <g fill="${fill}" stroke="${line}" stroke-width="${st.sw}" stroke-linejoin="round" stroke-linecap="round">
      ${shape(key[1], st.r)}
    </g></svg>`;
}

/* ---------- designs ---------- */
const THEMES = [
  { id: 'night', name: 'Night', desc: 'Deep navy, one warm accent.', sw: ['#6b64a8', '#cfc9e6', '#171533'] },
  { id: 'paper', name: 'Paper', desc: 'Light and quiet, crisp pieces.', sw: ['#a9a2cf', '#f1ecf9', '#ffffff'] },
  { id: 'clay', name: 'Clay', desc: 'Warm brown, terracotta pieces.', sw: ['#a97b56', '#e8d6bf', '#2b201a'] },
];

/* ---------- state ---------- */
const G = {
  game: new Chess(),
  screen: 'home',
  mode: 'home',
  myColor: 'w',
  orient: 'w',
  room: null,
  seq: 0,
  moves: [],
  sel: null,
  legal: [],
  lastMove: null,
  over: null,
  thinking: false,
  cid: null,
  pollTimer: null,
  pingTimer: null,
  hostPresent: false,
  guestPresent: false,
  startedAt: 0,
  soundOn: true,
  hapticsOn: true,
  theme: 'night',
  lastMode: 'computer',
  pendingTheme: null,
  pendingMode: null,
  pendingLevel: 'amateur',
  afterTheme: null,
  movesSig: null,
  sideSig: null,
  cellW: 0,
  soundWarned: false,
};

const LEVELS = [
  { id: 'easy', name: 'Easy', desc: 'Almost random, takes a free piece now and then.' },
  { id: 'beginner', name: 'Beginner', desc: 'One move ahead, takes what is hanging.' },
  { id: 'amateur', name: 'Amateur', desc: 'Three moves ahead, defends its pieces.' },
  { id: 'expert', name: 'Expert', desc: 'Four moves ahead, punishes mistakes.' },
];

/* ---------- sound ---------- */
const Sound = (() => {
  let ctx = null, noiseBuf = null;
  function ac() {
    if (ctx) return ctx;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    try { ctx = new AC(); } catch (e) { ctx = null; }
    return ctx;
  }
  function unlock() { const c = ac(); if (c && c.state === 'suspended') c.resume().catch(() => {}); }
  function tone(freq, dur, { type = 'triangle', vol = 0.09, delay = 0, slide = null } = {}) {
    const c = ac();
    if (!c || !G.soundOn) return;
    if (c.state === 'suspended') c.resume().catch(() => {});
    const t0 = c.currentTime + delay;
    const o = c.createOscillator(), g = c.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t0);
    if (slide) o.frequency.exponentialRampToValueAtTime(slide, t0 + dur);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(vol, t0 + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g); g.connect(c.destination);
    o.start(t0); o.stop(t0 + dur + 0.02);
  }
  function knock(dur, { vol = 0.12, freq = 1400, q = 0.9, delay = 0 } = {}) {
    const c = ac();
    if (!c || !G.soundOn) return;
    if (c.state === 'suspended') c.resume().catch(() => {});
    if (!noiseBuf) {
      noiseBuf = c.createBuffer(1, Math.ceil(c.sampleRate * 0.12), c.sampleRate);
      const d = noiseBuf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
    }
    const t0 = c.currentTime + delay;
    const s = c.createBufferSource(); s.buffer = noiseBuf;
    const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = q;
    const g = c.createGain();
    g.gain.setValueAtTime(vol, t0);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    s.connect(f); f.connect(g); g.connect(c.destination);
    s.start(t0); s.stop(t0 + dur + 0.01);
  }
  let musicTimer = null, musicStep = 0;
  const MUSIC = [261.63, 329.63, 392.0, 329.63, 293.66, 349.23, 440.0, 349.23];
  function musicStart() {
    if (musicTimer) return;
    musicTimer = setInterval(() => {
      if (!G.soundOn) return;
      const f = MUSIC[musicStep++ % MUSIC.length];
      tone(f, 1.3, { type: 'sine', vol: 0.018 });
      tone(f / 2, 1.7, { type: 'sine', vol: 0.01 });
    }, 1150);
  }
  function musicStop() { if (musicTimer) { clearInterval(musicTimer); musicTimer = null; } }
  return {
    unlock,
    state() { const c = ac(); return c ? c.state : 'none'; },
    testTone() { unlock(); tone(660, 0.18, { vol: 0.16 }); tone(990, 0.14, { vol: 0.1, delay: 0.16 }); },
    move(quiet) { knock(0.045, { vol: quiet ? 0.06 : 0.1, freq: 1500 }); tone(150, 0.06, { type: 'sine', vol: quiet ? 0.03 : 0.05 }); },
    capture(quiet) { knock(0.09, { vol: quiet ? 0.09 : 0.15, freq: 850, q: 0.7 }); tone(105, 0.11, { type: 'sine', vol: quiet ? 0.05 : 0.09, slide: 70 }); },
    check() { tone(880, 0.06, { type: 'square', vol: 0.05 }); tone(1180, 0.09, { type: 'square', vol: 0.05, delay: 0.09 }); },
    over(win) { (win ? [523, 659, 784] : [440, 370, 294]).forEach((f, i) => tone(f, 0.16, { type: 'triangle', vol: 0.07, delay: i * 0.12 })); },
    musicStart, musicStop,
  };
})();

function haptic(kind) {
  if (!G.hapticsOn || typeof navigator.vibrate !== 'function') return;
  const p = { move: [18], capture: [16, 26, 18], check: [20, 34, 20], over: [24, 40, 24, 40, 70], opp: [10] };
  try { navigator.vibrate(p[kind] || [15]); } catch (e) {}
}

/* ---------- storage ---------- */
function cid() {
  let c = null;
  try { c = localStorage.getItem('chess.cid'); } catch (e) {}
  if (!c) {
    c = Array.from(crypto.getRandomValues(new Uint8Array(8))).map((x) => x.toString(16).padStart(2, '0')).join('');
    try { localStorage.setItem('chess.cid', c); } catch (e) {}
  }
  return c;
}
const pref = (k, d) => { try { const v = localStorage.getItem(k); return v === null ? d : v === '1'; } catch (e) { return d; } };
const setPref = (k, v) => { try { localStorage.setItem(k, v ? '1' : '0'); } catch (e) {} };

/* ---------- firestore ---------- */
const encVal = (v) => (typeof v === 'number' ? { integerValue: String(Math.round(v)) } : { stringValue: String(v) });
function decVal(v) {
  if (!v) return null;
  if ('stringValue' in v) return v.stringValue;
  if ('integerValue' in v) return Number(v.integerValue);
  return null;
}
async function fsGet(code) {
  const r = await fetch(`${FS_BASE}/${code}`, { cache: 'no-store' });
  if (r.status === 404) return null;
  if (!r.ok) throw new Error('read ' + r.status);
  const f = (await r.json()).fields || {};
  return {
    seq: decVal(f.seq) || 0,
    state: f.state ? decVal(f.state) : null,
    hostCid: decVal(f.hostCid),
    guestCid: decVal(f.guestCid),
    hostSeen: decVal(f.hostSeen) || 0,
    guestSeen: decVal(f.guestSeen) || 0,
    theme: decVal(f.theme) || null,
  };
}
async function fsPatch(code, obj, mask) {
  const q = mask.map((m) => 'updateMask.fieldPaths=' + encodeURIComponent(m)).join('&');
  const fields = {};
  for (const k of mask) fields[k] = encVal(obj[k]);
  const r = await fetch(`${FS_BASE}/${code}?${q}`, {
    method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ fields }),
  });
  if (!r.ok) throw new Error('write ' + r.status);
  return r.json();
}

/* ---------- toast ---------- */
function toast(msg) {
  const t = el('toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toast._t);
  toast._t = setTimeout(() => t.classList.remove('show'), 2800);
}

/* ---------- theme ---------- */
function applyTheme(id, opts = {}) {
  const t = THEMES.find((x) => x.id === id) || THEMES[0];
  G.theme = t.id;
  document.documentElement.dataset.theme = t.id;
  try { localStorage.setItem('chess.theme', t.id); } catch (e) {}
  const board = el('board');
  if (board.dataset.built) for (const c of board.children) c.children[0].dataset.k = '';
  G.cellW = 0;
  renderThemeList();
  paintThemeNames();
  if (!opts.silent) render();
}

function renderThemeList() {
  const box = el('themeList');
  box.innerHTML = '';
  for (const t of THEMES) {
    const b = document.createElement('button');
    b.className = 'trow' + (t.id === G.theme ? ' on' : '');
    b.innerHTML = `<span class="swatch">
        <i style="background:${t.sw[0]}"></i><i style="background:${t.sw[1]}"></i>
        <i style="background:${t.sw[1]}"></i><i style="background:${t.sw[0]}"></i>
      </span>
      <span class="tt"><b>${t.name}</b><span>${t.desc}</span></span>
      <span class="tick">✓</span>`;
    b.addEventListener('click', () => {
      applyTheme(t.id);
      if (G.afterTheme) {
        const back = G.afterTheme;
        G.afterTheme = null;
        showScreen('home');
        openSheet(back === 'room' ? 'room' : G.pendingMode || 'computer');
      } else {
        showScreen('home');
      }
    });
    box.appendChild(b);
  }
}

function paintThemeNames() {
  const name = (THEMES.find((t) => t.id === G.theme) || THEMES[0]).name;
  setText(el('sheetThemeName'), name);
  setText(el('roomThemeName'), name);
  setText(el('setThemeNote'), `Current design: ${name}. Change it in Designs.`);
}

/* ---------- screens & sheets ---------- */
function showScreen(name) {
  for (const s of ['home', 'game', 'themes', 'settings']) {
    const node = el(s);
    if (!node) continue;
    node.classList.toggle('show', s === name);
  }
  G.screen = name;
  for (const nav of document.querySelectorAll('.bar')) {
    for (const b of nav.querySelectorAll('button[data-go]')) b.classList.toggle('on', b.dataset.go === name);
  }
}
function closeSheets() {
  for (const id of ['sheet', 'roomSheet', 'joinSheet', 'movesSheet', 'promoSheet', 'endSheet']) el(id).classList.remove('show');
}
function openSheet(kind) {
  closeSheets();
  G.pendingMode = kind === 'room' ? 'host' : kind;
  if (kind === 'room') { paintThemeNames(); el('roomSheet').classList.add('show'); return; }
  setText(el('sheetTitle'), kind === 'computer' ? 'Play the computer' : 'Two players');
  setText(el('sheetNote'), kind === 'computer' ? 'Choose a level. The design is only how it looks.' : 'One device, one board.');
  const box = el('sheetLevels');
  box.innerHTML = '';
  if (kind === 'computer') {
    for (const L of LEVELS) {
      const b = document.createElement('button');
      b.className = 'opt' + (L.id === G.pendingLevel ? ' on' : '');
      b.dataset.level = L.id;
      b.innerHTML = `<span><b>${L.name}</b><small>${L.desc}</small></span><span class="tick">✓</span>`;
      b.addEventListener('click', () => {
        G.pendingLevel = L.id;
        for (const o of box.children) o.classList.toggle('on', o.dataset.level === L.id);
      });
      box.appendChild(b);
    }
  }
  paintThemeNames();
  el('sheet').classList.add('show');
}

/* ---------- board ---------- */
function buildBoard() {
  const b = el('board');
  if (b.dataset.built) return;
  const frag = document.createDocumentFragment();
  for (let i = 0; i < 64; i++) {
    const d = document.createElement('div');
    d.className = 'sq';
    d.dataset.row = Math.floor(i / 8);
    d.dataset.col = i % 8;
    d.innerHTML = '<span class="pc"></span><span class="ov"></span>';
    frag.appendChild(d);
  }
  b.appendChild(frag);
  b.dataset.built = '1';
}
function squareAt(row, col) {
  const rank = G.orient === 'w' ? 8 - row : row + 1;
  const file = G.orient === 'w' ? col : 7 - col;
  return FILES[file] + rank;
}
function cellFor(sq) {
  const file = FILES.indexOf(sq[0]);
  const rank = parseInt(sq[1], 10);
  const row = G.orient === 'w' ? 8 - rank : rank - 1;
  const col = G.orient === 'w' ? file : 7 - file;
  return el('board').children[row * 8 + col];
}
function kingSquare(color) {
  for (const row of G.game.board()) for (const p of row) if (p && p.type === 'k' && p.color === color) return p.square;
  return null;
}

function render() {
  buildBoard();
  const w = el('board').clientWidth;
  if (w && w !== G.cellW) { G.cellW = w; el('board').style.setProperty('--cell', (w / 8) + 'px'); }
  const cells = el('board').children;
  const checkSq = G.game.isCheck() ? kingSquare(G.game.turn()) : null;
  const targets = new Set(G.legal.map((m) => m.to));
  const lm = G.lastMove;
  for (let i = 0; i < 64; i++) {
    const row = Math.floor(i / 8), col = i % 8;
    const sq = squareAt(row, col);
    const cell = cells[i];
    let cls = 'sq ' + ((row + col) % 2 === 0 ? 'l' : 'd');
    if (lm && (lm.from === sq || lm.to === sq)) cls += ' last';
    if (G.sel === sq) cls += ' sel';
    if (checkSq === sq) cls += ' chk';
    if (cell.className !== cls) cell.className = cls;
    const p = G.game.get(sq);
    const key = p ? p.color + p.type.toUpperCase() : '';
    const pc = cell.children[0];
    if (pc.dataset.k !== key) {
      pc.dataset.k = key;
      pc.innerHTML = key ? pieceSvg(key) : '';
    }
    const ov = cell.children[1];
    const ovc = 'ov' + (targets.has(sq) ? (p ? ' cap' : ' dot') : '');
    if (ov.className !== ovc) ov.className = ovc;
  }
  renderChrome();
}

function renderChrome() {
  const turn = G.game.turn();
  const online = G.mode === 'host' || G.mode === 'guest';
  let note = '';
  if (G.over) note = `${G.over.title} ${G.over.text}`;
  else if (G.mode === 'host' && !G.guestPresent) note = `Room ${G.room}. Send this code to your friend.`;
  else if (G.thinking) note = 'Thinking…';
  else if (G.game.isCheck()) note = 'Check.';
  else if (online) note = turn === G.myColor ? 'Your move.' : 'Their move.';
  else if (G.mode === 'computer') note = turn === 'w' ? 'Your move.' : 'Robot is thinking.';
  else note = (turn === 'w' ? 'White' : 'Black') + ' to move.';
  if (el('status').textContent !== note) el('status').textContent = note;

  if (online) {
    setText(el('meName'), 'You');
    setText(el('meMeta'), G.myColor === 'w' ? 'White' : 'Black');
    setText(el('meAv'), G.myColor === 'w' ? 'W' : 'B');
    setText(el('oppName'), 'Friend');
    setText(el('oppMeta'), (G.myColor === 'w' ? 'Black' : 'White') + (G.mode === 'host' ? (G.guestPresent ? '' : ' · not here') : (G.hostPresent ? '' : ' · not here')));
    setText(el('oppAv'), G.myColor === 'w' ? 'B' : 'W');
    el('stripMe').classList.toggle('turn', turn === G.myColor && !G.over);
    el('stripOpp').classList.toggle('turn', turn !== G.myColor && !G.over);
  } else if (G.mode === 'computer') {
    setText(el('meName'), 'You');
    setText(el('meMeta'), 'White');
    setText(el('meAv'), 'W');
    setText(el('oppName'), 'Robot');
    setText(el('oppMeta'), 'Black · ' + G.pendingLevel);
    setText(el('oppAv'), 'R');
    el('stripMe').classList.toggle('turn', turn === 'w' && !G.over);
    el('stripOpp').classList.toggle('turn', turn === 'b' && !G.over);
  } else {
    setText(el('meName'), 'White');
    setText(el('meMeta'), 'Player 1');
    setText(el('meAv'), 'W');
    setText(el('oppName'), 'Black');
    setText(el('oppMeta'), 'Player 2');
    setText(el('oppAv'), 'B');
    el('stripMe').classList.toggle('turn', turn === 'w' && !G.over);
    el('stripOpp').classList.toggle('turn', turn === 'b' && !G.over);
  }
  setText(el('topTag'), online ? 'room ' + G.room : (G.mode === 'computer' ? 'vs robot' : 'two players'));
  renderMoves();
  el('btnUndo').disabled = !!G.over || online || !G.moves.length || G.thinking;
}

function renderMoves() {
  const box = el('moves');
  const sig = G.moves.join('|');
  if (sig === G.movesSig) return;
  G.movesSig = sig;
  if (!G.moves.length) { box.innerHTML = '<div class="mempty">No moves yet.</div>'; return; }
  const frag = document.createDocumentFragment();
  G.moves.forEach((san, i) => {
    const row = document.createElement('div');
    row.className = 'mvrow';
    row.innerHTML = `<span class="n">${Math.floor(i / 2) + 1}${i % 2 === 0 ? '.' : '…'}</span><span class="s">${san}</span>`;
    frag.appendChild(row);
  });
  box.innerHTML = '';
  box.appendChild(frag);
  box.scrollTop = box.scrollHeight;
}

function animateMove(from, to) {
  if (REDUCED) return;
  const toCell = cellFor(to), fromCell = cellFor(from);
  if (!toCell || !fromCell) return;
  const pc = toCell.children[0];
  if (!pc || !pc.firstChild) return;
  const a = fromCell.getBoundingClientRect(), b = toCell.getBoundingClientRect();
  const dx = a.left - b.left, dy = a.top - b.top;
  if (!dx && !dy) return;
  pc.style.transition = 'none';
  pc.style.transform = `translate(${dx}px, ${dy}px)`;
  requestAnimationFrame(() => {
    pc.style.transition = 'transform 140ms cubic-bezier(.22,.8,.28,1)';
    pc.style.transform = 'translate(0,0)';
    setTimeout(() => { pc.style.transition = ''; pc.style.transform = ''; }, 170);
  });
}

/* ---------- play ---------- */
function onSquare(row, col) {
  if (G.over || G.thinking) return;
  const sq = squareAt(row, col);
  const online = G.mode === 'host' || G.mode === 'guest';
  if (online) {
    if (G.game.turn() !== G.myColor) return;
    if (G.mode === 'host' && !G.guestPresent) return;
  }
  if (G.mode === 'computer' && G.game.turn() !== G.myColor) return;
  const target = G.legal.find((m) => m.to === sq);
  if (target) {
    if (target.promotion) { askPromotion(G.sel, sq); return; }
    playMove(G.sel, sq);
    return;
  }
  const p = G.game.get(sq);
  const mine = !online || (p && p.color === G.myColor);
  if (p && p.color === G.game.turn() && mine) {
    if (G.sel === sq) { G.sel = null; G.legal = []; render(); return; }
    G.sel = sq;
    G.legal = G.game.moves({ square: sq, verbose: true });
    render();
  } else if (G.sel) {
    G.sel = null; G.legal = [];
    render();
  }
}

function askPromotion(from, to) {
  const box = el('promoChoices');
  const color = G.game.turn();
  box.innerHTML = '';
  for (const t of ['q', 'r', 'b', 'n']) {
    const b = document.createElement('button');
    b.innerHTML = pieceSvg(color + t.toUpperCase());
    b.addEventListener('click', () => {
      el('promoSheet').classList.remove('show');
      playMove(from, to, t);
    });
    box.appendChild(b);
  }
  el('promoSheet').classList.add('show');
}

function playMove(from, to, promotion) {
  const mv = G.game.move({ from, to, promotion });
  if (!mv) return;
  G.moves.push(mv.san);
  G.lastMove = { from: mv.from, to: mv.to };
  G.sel = null; G.legal = [];
  if (mv.captured) { Sound.capture(); haptic('capture'); } else { Sound.move(); haptic('move'); }
  finishTurn();
  animateMove(mv.from, mv.to);
  if (!G.soundWarned && Sound.state() === 'suspended') {
    G.soundWarned = true;
    toast('Sound is blocked until you tap the page once.');
  }
}

function checkEnd() {
  const g = G.game;
  if (g.isCheckmate()) return { title: (g.turn() === 'w' ? 'Black' : 'White') + ' wins.', text: 'Checkmate.' };
  if (g.isStalemate()) return { title: 'Draw.', text: 'Stalemate: no legal moves and no check.' };
  if (g.isInsufficientMaterial()) return { title: 'Draw.', text: 'Not enough pieces left to mate.' };
  if (g.isThreefoldRepetition()) return { title: 'Draw.', text: 'Same position three times.' };
  if (g.isDraw()) return { title: 'Draw.', text: 'Fifty moves without a pawn move or capture.' };
  return null;
}

function finishTurn() {
  const end = checkEnd();
  if (end) {
    G.over = end;
    Sound.over(end.title.indexOf('wins') > -1);
    haptic('over');
    showEnd();
  } else if (G.game.isCheck()) {
    Sound.check();
    haptic('check');
  }
  render();
  if (G.mode === 'host' || G.mode === 'guest') pushState();
  if (G.mode === 'computer' && !G.over && G.game.turn() !== G.myColor) scheduleBot();
}

function showEnd() {
  setText(el('endTitle'), G.over.title);
  setText(el('endText'), G.over.text);
  setTimeout(() => el('endSheet').classList.add('show'), 300);
}

/* ---------- computer ---------- */
const VAL = { p: 100, n: 320, b: 330, r: 500, q: 900, k: 0 };
const CENTER = [0, 1, 2, 3, 3, 2, 1, 0];
const BUDGET = { easy: 40, beginner: 120, amateur: 450, expert: 1600 };
const DEPTH = { easy: 0, beginner: 1, amateur: 3, expert: 4 };

function evaluate(g) {
  let score = 0;
  const board = g.board();
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const p = board[r][c];
      if (!p) continue;
      const sign = p.color === 'w' ? 1 : -1;
      let v = VAL[p.type] || 0;
      if (p.type === 'n' || p.type === 'b') v += (CENTER[c] + CENTER[r]) * 4;
      if (p.type === 'p') v += (p.color === 'w' ? (6 - r) : (r - 1)) * 6;
      score += sign * v;
    }
  }
  return score;
}

function search(g, depth, alpha, beta, deadline, state) {
  state.nodes++;
  if (state.nodes % 400 === 0 && performance.now() > deadline) state.aborted = true;
  if (state.aborted) { const e = evaluate(g); return g.turn() === 'w' ? e : -e; }
  const moves = g.moves({ verbose: true });
  if (!moves.length) return g.isCheckmate() ? (g.turn() === 'w' ? -99999 : 99999) : 0;
  if (depth === 0) { const e = evaluate(g); return g.turn() === 'w' ? e : -e; }
  moves.sort((a, b) => (b.captured ? VAL[b.captured] : 0) - (a.captured ? VAL[a.captured] : 0));
  let best = -Infinity;
  for (const m of moves) {
    g.move(m);
    const v = -search(g, depth - 1, -beta, -alpha, deadline, state);
    g.undo();
    if (v > best) best = v;
    if (best > alpha) alpha = best;
    if (alpha >= beta) break;
    if (state.aborted) break;
  }
  return best;
}

function pickMove(level) {
  const g = G.game;
  const moves = g.moves({ verbose: true });
  if (!moves.length) return null;
  const botSign = G.myColor === 'w' ? 1 : -1;
  if (level === 'easy') {
    const caps = moves.filter((m) => m.captured);
    if (caps.length && Math.random() < 0.4) return caps[Math.floor(Math.random() * caps.length)];
    return moves[Math.floor(Math.random() * moves.length)];
  }
  const depth = DEPTH[level] || 2;
  const deadline = performance.now() + (BUDGET[level] || 400);
  const state = { nodes: 0, aborted: false };
  const scored = [];
  moves.sort((a, b) => (b.captured ? VAL[b.captured] : 0) - (a.captured ? VAL[a.captured] : 0));
  for (const m of moves) {
    g.move(m);
    const v = depth === 1 ? botSign * evaluate(g) : -search(g, depth - 1, -Infinity, Infinity, deadline, state);
    g.undo();
    scored.push([m, v]);
    if (state.aborted) break;
  }
  if (!scored.length) return moves[0];
  scored.sort((a, b) => b[1] - a[1]);
  const slack = level === 'beginner' ? 40 : 12;
  const near = scored.filter((x) => scored[0][1] - x[1] <= slack);
  return near[Math.floor(Math.random() * near.length)][0];
}

let pendingAnim = null;
function scheduleBot() {
  G.thinking = true;
  renderChrome();
  setTimeout(() => {
    const mv = pickMove(G.pendingLevel);
    G.thinking = false;
    if (mv) {
      const done = G.game.move({ from: mv.from, to: mv.to, promotion: mv.promotion });
      if (done) {
        G.moves.push(done.san);
        G.lastMove = { from: done.from, to: done.to };
        Sound.move(true);
        haptic('opp');
        pendingAnim = { from: done.from, to: done.to };
      }
    }
    const end = checkEnd();
    if (end) { G.over = end; Sound.over(false); haptic('over'); showEnd(); }
    render();
    if (pendingAnim) { animateMove(pendingAnim.from, pendingAnim.to); pendingAnim = null; }
  }, 90);
}

/* ---------- rooms ---------- */
function randomCode() {
  return Array.from(crypto.getRandomValues(new Uint8Array(6))).map((b) => (b % 16).toString(16).toUpperCase()).join('');
}
function encodeState() {
  return JSON.stringify({ fen: G.game.fen(), moves: G.moves, lastMove: G.lastMove, over: G.over, startedAt: G.startedAt });
}
async function pushState() {
  if (!G.room) return;
  G.seq++;
  const field = G.mode === 'host' ? 'hostSeen' : 'guestSeen';
  const payload = { state: encodeState(), seq: G.seq };
  payload[field] = Date.now();
  try { await fsPatch(G.room, payload, ['state', 'seq', field]); }
  catch (e) { toast('Could not reach the room.'); }
}
function adopt(d) {
  if (!d.state) return;
  let st;
  try { st = JSON.parse(d.state); } catch (e) { return; }
  const prev = G.lastMove ? G.lastMove.from + G.lastMove.to : '';
  G.seq = d.seq;
  if (st.fen && st.fen !== G.game.fen()) { try { G.game.load(st.fen); } catch (e) { return; } }
  G.moves = st.moves || [];
  G.lastMove = st.lastMove || null;
  G.over = st.over || null;
  G.sel = null; G.legal = [];
  const now = G.lastMove ? G.lastMove.from + G.lastMove.to : '';
  const moved = !!(now && now !== prev);
  if (G.over) showEnd();
  render();
  if (moved) {
    Sound.move(true);
    haptic('opp');
    animateMove(G.lastMove.from, G.lastMove.to);
    if (G.over) { Sound.over(false); haptic('over'); } else if (G.game.isCheck()) Sound.check();
  }
}
async function pollOnce() {
  if (!G.room) return;
  try {
    const d = await fsGet(G.room);
    if (!d) { toast('This room is gone.'); leaveRoom(); return; }
    const now = Date.now();
    G.hostPresent = !!(d.hostSeen && now - d.hostSeen < PRESENT_MS);
    G.guestPresent = !!(d.guestCid && d.guestSeen && now - d.guestSeen < PRESENT_MS);
    if (d.seq > G.seq) adopt(d); else renderChrome();
  } catch (e) {}
}
function startRoom(code, mode, theme) {
  G.room = code;
  G.mode = mode;
  G.myColor = mode === 'host' ? 'w' : 'b';
  G.orient = G.myColor;
  G.seq = 0;
  G.moves = []; G.lastMove = null; G.over = null; G.sel = null; G.legal = [];
  G.game = new Chess();
  G.movesSig = null; G.sideSig = null;
  if (theme) applyTheme(theme, { silent: true });
  closeSheets();
  showScreen('game');
  setText(el('topTag'), 'room ' + code);
  history.replaceState(null, '', '#room=' + code);
  render();
  Sound.musicStart();
  clearInterval(G.pollTimer); clearInterval(G.pingTimer);
  G.pollTimer = setInterval(pollOnce, POLL_MS);
  G.pingTimer = setInterval(() => {
    const field = G.mode === 'host' ? 'hostSeen' : 'guestSeen';
    const p = {}; p[field] = Date.now();
    fsPatch(G.room, p, [field]).catch(() => {});
  }, PING_MS);
  pollOnce();
}

async function createRoom() {
  const theme = G.theme;
  const btn = el('roomStart');
  btn.disabled = true;
  try {
    let code = randomCode();
    for (let i = 0; i < 4; i++) { if (!(await fsGet(code))) break; code = randomCode(); }
    const now = Date.now();
    await fsPatch(code, {
      hostCid: G.cid, hostSeen: now, guestCid: '', guestSeen: 0, createdAt: now, seq: 0, theme,
      state: JSON.stringify({ fen: new Chess().fen(), moves: [], lastMove: null, over: null, startedAt: now }),
    }, ['hostCid', 'hostSeen', 'guestCid', 'guestSeen', 'createdAt', 'seq', 'theme', 'state']);
    startRoom(code, 'host', theme);
  } catch (e) {
    toast('Could not create a room. Try again.');
  } finally {
    btn.disabled = false;
  }
}

async function joinRoom(code) {
  code = (code || '').trim().toUpperCase();
  if (!/^[0-9A-F]{6}$/.test(code)) { toast('A room code is six characters: 0-9 and A-F.'); return; }
  try {
    const d = await fsGet(code);
    if (!d) { toast('No room with that code.'); return; }
    if (d.hostCid === G.cid) { startRoom(code, 'host', d.theme); if (d.state) adopt(d); return; }
    if (d.guestCid && d.guestCid !== G.cid) { toast('That room already has two players.'); return; }
    await fsPatch(code, { guestCid: G.cid, guestSeen: Date.now() }, ['guestCid', 'guestSeen']);
    startRoom(code, 'guest', d.theme);
    if (d.state) adopt(d);
  } catch (e) {
    toast('Could not join that room. Try again.');
  }
}

function leaveRoom() {
  Sound.musicStop();
  clearInterval(G.pollTimer); clearInterval(G.pingTimer);
  G.pollTimer = G.pingTimer = null;
  G.room = null;
  history.replaceState(null, '', location.pathname);
  goHome();
}

/* ---------- start / leave ---------- */
function startGame(kind, level) {
  G.mode = kind === 'computer' ? 'computer' : 'offline';
  G.lastMode = kind;
  if (level) G.pendingLevel = level;
  G.myColor = 'w';
  G.orient = 'w';
  G.game = new Chess();
  G.moves = []; G.lastMove = null; G.over = null; G.sel = null; G.legal = [];
  G.room = null;
  G.movesSig = null; G.sideSig = null;
  clearInterval(G.pollTimer); clearInterval(G.pingTimer);
  closeSheets();
  showScreen('game');
  setText(el('topTag'), kind === 'computer' ? 'computer · ' + G.pendingLevel : 'two players');
  history.replaceState(null, '', location.pathname);
  render();
  Sound.musicStart();
}

function goHome() {
  G.mode = 'home';
  G.over = null; G.thinking = false; G.sel = null; G.legal = [];
  G.game = new Chess();
  G.moves = []; G.lastMove = null; G.orient = 'w';
  G.movesSig = null; G.sideSig = null;
  Sound.musicStop();
  closeSheets();
  showScreen('home');
  setText(el('topTag'), '');
  paintThemeNames();
}

/* ---------- settings ---------- */
function paintSettings() {
  el('swSound').classList.toggle('on', G.soundOn);
  el('swHaptic').classList.toggle('on', G.hapticsOn);
  setText(el('buildStamp'), 'build ' + BUILD);
  paintThemeNames();
}

/* ---------- wiring ---------- */
const on = (id, ev, fn) => { const n = el(id); if (n) n.addEventListener(ev, fn); };
el('goComputer').addEventListener('click', () => openSheet('computer'));
el('goOffline').addEventListener('click', () => openSheet('offline'));
el('goCreate').addEventListener('click', () => openSheet('room'));
el('goJoin').addEventListener('click', () => { closeSheets(); el('joinSheet').classList.add('show'); setTimeout(() => el('joinCode').focus(), 120); });
el('joinCancel').addEventListener('click', closeSheets);
el('btnMoves').addEventListener('click', () => { renderMoves(); el('movesSheet').classList.add('show'); });
el('movesClose').addEventListener('click', () => el('movesSheet').classList.remove('show'));
el('btnPlay').addEventListener('click', () => openSheet(G.lastMode));
el('btnJoin').addEventListener('click', () => joinRoom(el('joinCode').value));
el('joinCode').addEventListener('input', (e) => {
  e.target.value = e.target.value.toUpperCase().replace(/[^0-9A-F]/g, '').slice(0, 6);
});
el('joinCode').addEventListener('keydown', (e) => { if (e.key === 'Enter') joinRoom(el('joinCode').value); });

el('sheetStart').addEventListener('click', () => startGame(G.pendingMode, G.pendingLevel));
el('sheetCancel').addEventListener('click', closeSheets);
el('sheetTheme').addEventListener('click', () => { G.afterTheme = 'sheet'; closeSheets(); showScreen('themes'); });
el('roomTheme').addEventListener('click', () => { G.afterTheme = 'room'; closeSheets(); showScreen('themes'); });
el('roomStart').addEventListener('click', createRoom);
el('roomCancel').addEventListener('click', closeSheets);
const themesBack = el('themesBack'); if (themesBack) themesBack.addEventListener('click', () => showScreen('home'));
el('endNew').addEventListener('click', () => { closeSheets(); startGame(G.mode === 'computer' ? 'computer' : 'offline'); });
el('endHome').addEventListener('click', goHome);

el('btnUndo').addEventListener('click', () => {
  if (G.mode === 'host' || G.mode === 'guest' || G.over) return;
  const times = G.mode === 'computer' ? 2 : 1;
  for (let i = 0; i < times; i++) { if (G.game.undo()) G.moves.pop(); }
  G.lastMove = null; G.sel = null; G.legal = [];
  render();
});
el('btnFlip').addEventListener('click', () => { G.orient = G.orient === 'w' ? 'b' : 'w'; render(); });
el('btnResign').addEventListener('click', () => {
  if (G.over) return;
  if (!confirm('Resign this game?')) return;
  const loser = (G.mode === 'host' || G.mode === 'guest') ? G.myColor : G.game.turn();
  G.over = { title: (loser === 'w' ? 'Black' : 'White') + ' wins.', text: 'Resignation.' };
  Sound.over(false); haptic('over');
  showEnd();
  render();
  if (G.mode === 'host' || G.mode === 'guest') pushState();
});
el('btnLeave').addEventListener('click', () => {
  if (G.mode === 'host' || G.mode === 'guest') leaveRoom(); else goHome();
});

el('swSound').addEventListener('click', () => {
  G.soundOn = !G.soundOn; setPref('chess.sound', G.soundOn); paintSettings();
  if (G.soundOn) { Sound.unlock(); Sound.testTone(); }
});
el('swHaptic').addEventListener('click', () => {
  G.hapticsOn = !G.hapticsOn; setPref('chess.haptics', G.hapticsOn); paintSettings();
  if (G.hapticsOn) haptic('move');
});
el('btnTestSound').addEventListener('click', () => {
  Sound.unlock(); Sound.testTone();
  setTimeout(() => {
    const st = Sound.state();
    setText(el('avStatus'), st === 'running' ? 'Sound is working.' :
      st === 'suspended' ? 'The browser is holding sound back. Tap again, and make sure the phone is not on silent.' :
      st === 'none' ? 'This browser has no Web Audio, so it cannot play sound.' : 'Sound state: ' + st);
  }, 260);
});
el('btnTestVibe').addEventListener('click', () => {
  if (typeof navigator.vibrate !== 'function') { setText(el('avStatus'), 'This browser has no vibration.'); return; }
  const ok = navigator.vibrate([40, 80, 40]);
  setText(el('avStatus'), ok ? 'Vibration sent. If you felt nothing, the phone is on silent or touch vibration is off.' :
    'The phone refused the vibration: silent mode, or vibration is off for the browser.');
});

for (const nav of document.querySelectorAll('.bar')) {
  nav.addEventListener('click', (e) => {
    const b = e.target.closest('button[data-go]');
    if (!b) return;
    if (b.dataset.go === 'home' && (G.mode === 'host' || G.mode === 'guest')) { showScreen('home'); return; }
    showScreen(b.dataset.go);
  });
}

el('board').addEventListener('pointerdown', (e) => {
  const cell = e.target.closest('.sq');
  if (!cell) return;
  if (e.pointerType === 'mouse' && e.button !== 0) return;
  Sound.unlock();
  onSquare(Number(cell.dataset.row), Number(cell.dataset.col));
});
document.addEventListener('pointerdown', () => Sound.unlock(), { capture: true, once: true });

/* ---------- boot ---------- */
G.cid = cid();
G.soundOn = pref('chess.sound', true);
G.hapticsOn = pref('chess.haptics', true);
let savedTheme = 'night';
try { savedTheme = localStorage.getItem('chess.theme') || 'night'; } catch (e) {}
if (!THEMES.some((t) => t.id === savedTheme)) savedTheme = 'night';
applyTheme(savedTheme, { silent: true });
buildBoard();
renderThemeList();
paintSettings();
showScreen('home');

const hash = new URLSearchParams(location.hash.replace(/^#/, ''));
if (hash.get('room')) joinRoom(hash.get('room'));
