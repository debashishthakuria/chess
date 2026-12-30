import { Chess } from './chess.js';

/* Piece art: Colin M.L. Burnett, CC BY-SA 3.0 (via Lichess). Inlined so the board needs no extra requests. */
const PIECES = {"bB": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 45 45\"><g fill=\"none\" fill-rule=\"evenodd\" stroke=\"#000\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"1.5\"><g fill=\"#000\" stroke-linecap=\"butt\"><path d=\"M9 36c3.4-1 10.1.4 13.5-2 3.4 2.4 10.1 1 13.5 2 0 0 1.6.5 3 2-.7 1-1.6 1-3 .5-3.4-1-10.1.5-13.5-1-3.4 1.5-10.1 0-13.5 1-1.4.5-2.3.5-3-.5 1.4-2 3-2 3-2z\"/><path d=\"M15 32c2.5 2.5 12.5 2.5 15 0 .5-1.5 0-2 0-2 0-2.5-2.5-4-2.5-4 5.5-1.5 6-11.5-5-15.5-11 4-10.5 14-5 15.5 0 0-2.5 1.5-2.5 4 0 0-.5.5 0 2z\"/><path d=\"M25 8a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0z\"/></g><path stroke=\"#ececec\" stroke-linejoin=\"miter\" d=\"M17.5 26h10M15 30h15m-7.5-14.5v5M20 18h5\"/></g></svg>", "bK": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 45 45\"><g fill=\"none\" fill-rule=\"evenodd\" stroke=\"#000\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"1.5\"><path stroke-linejoin=\"miter\" d=\"M22.5 11.6V6\"/><path fill=\"#000\" stroke-linecap=\"butt\" stroke-linejoin=\"miter\" d=\"M22.5 25s4.5-7.5 3-10.5c0 0-1-2.5-3-2.5s-3 2.5-3 2.5c-1.5 3 3 10.5 3 10.5\"/><path fill=\"#000\" d=\"M11.5 37a22.3 22.3 0 0 0 21 0v-7s9-4.5 6-10.5c-4-6.5-13.5-3.5-16 4V27v-3.5c-3.5-7.5-13-10.5-16-4-3 6 5 10 5 10z\"/><path stroke-linejoin=\"miter\" d=\"M20 8h5\"/><path stroke=\"#ececec\" d=\"M32 29.5s8.5-4 6-9.7C34.1 14 25 18 22.5 24.6v2.1-2.1C20 18 9.9 14 7 19.9c-2.5 5.6 4.8 9 4.8 9\"/><path stroke=\"#ececec\" d=\"M11.5 30c5.5-3 15.5-3 21 0m-21 3.5c5.5-3 15.5-3 21 0m-21 3.5c5.5-3 15.5-3 21 0\"/></g></svg>", "bN": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 45 45\"><g fill=\"none\" fill-rule=\"evenodd\" stroke=\"#000\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"1.5\"><path fill=\"#000\" d=\"M22 10c10.5 1 16.5 8 16 29H15c0-9 10-6.5 8-21\"/><path fill=\"#000\" d=\"M24 18c.38 2.91-5.55 7.37-8 9-3 2-2.82 4.34-5 4-1.04-.94 1.41-3.04 0-3-1 0 .19 1.23-1 2-1 0-4 1-4-4 0-2 6-12 6-12s1.89-1.9 2-3.5c-.73-1-.5-2-.5-3 1-1 3 2.5 3 2.5h2s.78-2 2.5-3c1 0 1 3 1 3\"/><path fill=\"#ececec\" stroke=\"#ececec\" d=\"M9.5 25.5a.5.5 0 1 1-1 0 .5.5 0 1 1 1 0m5.43-9.75a.5 1.5 30 1 1-.86-.5.5 1.5 30 1 1 .86.5\"/><path fill=\"#ececec\" stroke=\"none\" d=\"m24.55 10.4-.45 1.45.5.15c3.15 1 5.65 2.49 7.9 6.75S35.75 29.06 35.25 39l-.05.5h2.25l.05-.5c.5-10.06-.88-16.85-3.25-21.34s-5.79-6.64-9.19-7.16z\"/></g></svg>", "bP": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 45 45\"><path stroke=\"#000\" stroke-linecap=\"round\" stroke-width=\"1.5\" d=\"M22.5 9a4 4 0 0 0-3.22 6.38 6.48 6.48 0 0 0-.87 10.65c-3 1.06-7.41 5.55-7.41 13.47h23c0-7.92-4.41-12.41-7.41-13.47a6.46 6.46 0 0 0-.87-10.65A4.01 4.01 0 0 0 22.5 9z\"/></svg>", "bQ": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 45 45\"><g fill-rule=\"evenodd\" stroke=\"#000\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"1.5\"><g stroke=\"none\"><circle cx=\"6\" cy=\"12\" r=\"2.75\"/><circle cx=\"14\" cy=\"9\" r=\"2.75\"/><circle cx=\"22.5\" cy=\"8\" r=\"2.75\"/><circle cx=\"31\" cy=\"9\" r=\"2.75\"/><circle cx=\"39\" cy=\"12\" r=\"2.75\"/></g><path stroke-linecap=\"butt\" d=\"M9 26c8.5-1.5 21-1.5 27 0l2.5-12.5L31 25l-.3-14.1-5.2 13.6-3-14.5-3 14.5-5.2-13.6L14 25 6.5 13.5z\"/><path stroke-linecap=\"butt\" d=\"M9 26c0 2 1.5 2 2.5 4 1 1.5 1 1 .5 3.5-1.5 1-1.5 2.5-1.5 2.5-1.5 1.5.5 2.5.5 2.5 6.5 1 16.5 1 23 0 0 0 1.5-1 0-2.5 0 0 .5-1.5-1-2.5-.5-2.5-.5-2 .5-3.5 1-2 2.5-2 2.5-4-8.5-1.5-18.5-1.5-27 0z\"/><path fill=\"none\" stroke-linecap=\"butt\" d=\"M11 38.5a35 35 1 0 0 23 0\"/><path fill=\"none\" stroke=\"#ececec\" d=\"M11 29a35 35 1 0 1 23 0m-21.5 2.5h20m-21 3a35 35 1 0 0 22 0m-23 3a35 35 1 0 0 24 0\"/></g></svg>", "bR": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 45 45\"><g fill-rule=\"evenodd\" stroke=\"#000\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"1.5\"><path stroke-linecap=\"butt\" d=\"M9 39h27v-3H9zm3.5-7 1.5-2.5h17l1.5 2.5zm-.5 4v-4h21v4z\"/><path stroke-linecap=\"butt\" stroke-linejoin=\"miter\" d=\"M14 29.5v-13h17v13z\"/><path stroke-linecap=\"butt\" d=\"M14 16.5 11 14h23l-3 2.5zM11 14V9h4v2h5V9h5v2h5V9h4v5z\"/><path fill=\"none\" stroke=\"#ececec\" stroke-linejoin=\"miter\" stroke-width=\"1\" d=\"M12 35.5h21m-20-4h19m-18-2h17m-17-13h17M11 14h23\"/></g></svg>", "wB": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 45 45\"><g fill=\"none\" fill-rule=\"evenodd\" stroke=\"#000\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"1.5\"><g fill=\"#fff\" stroke-linecap=\"butt\"><path d=\"M9 36c3.39-.97 10.11.43 13.5-2 3.39 2.43 10.11 1.03 13.5 2 0 0 1.65.54 3 2-.68.97-1.65.99-3 .5-3.39-.97-10.11.46-13.5-1-3.39 1.46-10.11.03-13.5 1-1.35.49-2.32.47-3-.5 1.35-1.94 3-2 3-2z\"/><path d=\"M15 32c2.5 2.5 12.5 2.5 15 0 .5-1.5 0-2 0-2 0-2.5-2.5-4-2.5-4 5.5-1.5 6-11.5-5-15.5-11 4-10.5 14-5 15.5 0 0-2.5 1.5-2.5 4 0 0-.5.5 0 2z\"/><path d=\"M25 8a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0z\"/></g><path stroke-linejoin=\"miter\" d=\"M17.5 26h10M15 30h15m-7.5-14.5v5M20 18h5\"/></g></svg>", "wK": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 45 45\"><g fill=\"none\" fill-rule=\"evenodd\" stroke=\"#000\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"1.5\"><path stroke-linejoin=\"miter\" d=\"M22.5 11.63V6M20 8h5\"/><path fill=\"#fff\" stroke-linecap=\"butt\" stroke-linejoin=\"miter\" d=\"M22.5 25s4.5-7.5 3-10.5c0 0-1-2.5-3-2.5s-3 2.5-3 2.5c-1.5 3 3 10.5 3 10.5\"/><path fill=\"#fff\" d=\"M11.5 37c5.5 3.5 15.5 3.5 21 0v-7s9-4.5 6-10.5c-4-6.5-13.5-3.5-16 4V27v-3.5c-3.5-7.5-13-10.5-16-4-3 6 5 10 5 10z\"/><path d=\"M11.5 30c5.5-3 15.5-3 21 0m-21 3.5c5.5-3 15.5-3 21 0m-21 3.5c5.5-3 15.5-3 21 0\"/></g></svg>", "wN": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 45 45\"><g fill=\"none\" fill-rule=\"evenodd\" stroke=\"#000\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"1.5\"><path fill=\"#fff\" d=\"M22 10c10.5 1 16.5 8 16 29H15c0-9 10-6.5 8-21\"/><path fill=\"#fff\" d=\"M24 18c.38 2.91-5.55 7.37-8 9-3 2-2.82 4.34-5 4-1.042-.94 1.41-3.04 0-3-1 0 .19 1.23-1 2-1 0-4.003 1-4-4 0-2 6-12 6-12s1.89-1.9 2-3.5c-.73-.994-.5-2-.5-3 1-1 3 2.5 3 2.5h2s.78-1.992 2.5-3c1 0 1 3 1 3\"/><path fill=\"#000\" d=\"M9.5 25.5a.5.5 0 1 1-1 0 .5.5 0 1 1 1 0m5.433-9.75a.5 1.5 30 1 1-.866-.5.5 1.5 30 1 1 .866.5\"/></g></svg>", "wP": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 45 45\"><path fill=\"#fff\" stroke=\"#000\" stroke-linecap=\"round\" stroke-width=\"1.5\" d=\"M22.5 9c-2.21 0-4 1.79-4 4 0 .89.29 1.71.78 2.38C17.33 16.5 16 18.59 16 21c0 2.03.94 3.84 2.41 5.03-3 1.06-7.41 5.55-7.41 13.47h23c0-7.92-4.41-12.41-7.41-13.47 1.47-1.19 2.41-3 2.41-5.03 0-2.41-1.33-4.5-3.28-5.62.49-.67.78-1.49.78-2.38 0-2.21-1.79-4-4-4z\"/></svg>", "wQ": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 45 45\"><g fill=\"#fff\" fill-rule=\"evenodd\" stroke=\"#000\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"1.5\"><path d=\"M8 12a2 2 0 1 1-4 0 2 2 0 1 1 4 0m16.5-4.5a2 2 0 1 1-4 0 2 2 0 1 1 4 0M41 12a2 2 0 1 1-4 0 2 2 0 1 1 4 0M16 8.5a2 2 0 1 1-4 0 2 2 0 1 1 4 0M33 9a2 2 0 1 1-4 0 2 2 0 1 1 4 0\"/><path stroke-linecap=\"butt\" d=\"M9 26c8.5-1.5 21-1.5 27 0l2-12-7 11V11l-5.5 13.5-3-15-3 15-5.5-14V25L7 14z\"/><path stroke-linecap=\"butt\" d=\"M9 26c0 2 1.5 2 2.5 4 1 1.5 1 1 .5 3.5-1.5 1-1.5 2.5-1.5 2.5-1.5 1.5.5 2.5.5 2.5 6.5 1 16.5 1 23 0 0 0 1.5-1 0-2.5 0 0 .5-1.5-1-2.5-.5-2.5-.5-2 .5-3.5 1-2 2.5-2 2.5-4-8.5-1.5-18.5-1.5-27 0z\"/><path fill=\"none\" d=\"M11.5 30c3.5-1 18.5-1 22 0M12 33.5c6-1 15-1 21 0\"/></g></svg>", "wR": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 45 45\"><g fill=\"#fff\" fill-rule=\"evenodd\" stroke=\"#000\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"1.5\"><path stroke-linecap=\"butt\" d=\"M9 39h27v-3H9zm3-3v-4h21v4zm-1-22V9h4v2h5V9h5v2h5V9h4v5\"/><path d=\"m34 14-3 3H14l-3-3\"/><path stroke-linecap=\"butt\" stroke-linejoin=\"miter\" d=\"M31 17v12.5H14V17\"/><path d=\"m31 29.5 1.5 2.5h-20l1.5-2.5\"/><path fill=\"none\" stroke-linejoin=\"miter\" d=\"M11 14h23\"/></g></svg>"};

const FILES = 'abcdefgh';
const FS_PROJECT = 'chess-rooms-e5800';
const FS_BASE = `https://firestore.googleapis.com/v1/projects/${FS_PROJECT}/databases/(default)/documents/rooms`;
const POLL_MS = 1000;
const PING_MS = 8000;
const PRESENT_MS = 22000;

const $ = (s) => document.querySelector(s);
const el = (id) => document.getElementById(id);

const G = {
  game: new Chess(),
  mode: 'home',          // offline | computer | host | guest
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
  busy: false,
};

/* ---------- identity ---------- */
function cid() {
  let c = null;
  try { c = localStorage.getItem('chess.cid'); } catch (e) {}
  if (!c) {
    c = Array.from(crypto.getRandomValues(new Uint8Array(8)))
      .map((x) => x.toString(16).padStart(2, '0')).join('');
    try { localStorage.setItem('chess.cid', c); } catch (e) {}
  }
  return c;
}

/* ---------- firestore REST (no SDK, no key: rules allow get/create/update on rooms/{code}) ---------- */
function encVal(v) {
  if (typeof v === 'number') return { integerValue: String(Math.round(v)) };
  if (typeof v === 'boolean') return { booleanValue: v };
  return { stringValue: String(v) };
}
function decVal(v) {
  if (!v) return null;
  if ('stringValue' in v) return v.stringValue;
  if ('integerValue' in v) return Number(v.integerValue);
  if ('booleanValue' in v) return v.booleanValue;
  return null;
}
async function fsGet(code) {
  const r = await fetch(`${FS_BASE}/${code}`, { cache: 'no-store' });
  if (r.status === 404) return null;
  if (!r.ok) throw new Error('read failed: ' + r.status);
  const j = await r.json();
  const f = j.fields || {};
  return {
    seq: decVal(f.seq) || 0,
    state: f.state ? decVal(f.state) : null,
    hostCid: f.hostCid ? decVal(f.hostCid) : null,
    guestCid: f.guestCid ? decVal(f.guestCid) : null,
    hostSeen: decVal(f.hostSeen) || 0,
    guestSeen: decVal(f.guestSeen) || 0,
    createdAt: decVal(f.createdAt) || 0,
  };
}
async function fsPatch(code, obj, mask) {
  const q = mask.map((m) => 'updateMask.fieldPaths=' + encodeURIComponent(m)).join('&');
  const fields = {};
  for (const k of mask) fields[k] = encVal(obj[k]);
  const r = await fetch(`${FS_BASE}/${code}?${q}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ fields }),
  });
  if (!r.ok) throw new Error('write failed: ' + r.status);
  return r.json();
}

/* ---------- helpers ---------- */
function toast(msg) {
  const t = el('toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toast._t);
  toast._t = setTimeout(() => t.classList.remove('show'), 2600);
}
function pieceSvg(key) {
  return PIECES[key] || '';
}
function squareAt(row, col) {
  const rank = G.orient === 'w' ? 8 - row : row + 1;
  const file = G.orient === 'w' ? col : 7 - col;
  return FILES[file] + rank;
}

/* ---------- board ---------- */
function buildBoard() {
  const b = el('board');
  if (b.dataset.built) return;
  b.innerHTML = '';
  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 8; col++) {
      const d = document.createElement('div');
      d.className = 'sq';
      d.dataset.row = row;
      d.dataset.col = col;
      d.addEventListener('click', () => onSquare(d.dataset.row * 1, d.dataset.col * 1));
      b.appendChild(d);
    }
  }
  b.dataset.built = '1';
}

function kingSquare(color) {
  const board = G.game.board();
  for (const row of board) for (const p of row) if (p && p.type === 'k' && p.color === color) return p.square;
  return null;
}

function render() {
  buildBoard();
  const b = el('board');
  const cells = b.children;
  const checkSq = G.game.isCheck() ? kingSquare(G.game.turn()) : null;
  const targets = new Set(G.legal.map((m) => m.to));
  for (let i = 0; i < 64; i++) {
    const row = Math.floor(i / 8), col = i % 8;
    const sq = squareAt(row, col);
    const cell = cells[i];
    const light = (row + col) % 2 === 0;
    cell.className = 'sq ' + (light ? 'l' : 'd');
    if (G.lastMove && (G.lastMove.from === sq || G.lastMove.to === sq)) cell.classList.add('last');
    if (G.sel === sq) cell.classList.add('sel');
    if (checkSq === sq) cell.classList.add('chk');
    const p = G.game.get(sq);
    let html = '';
    if (p) html += `<span class="pc">${pieceSvg(p.color + p.type.toUpperCase())}</span>`;
    if (targets.has(sq)) html += p ? '<span class="ring"></span>' : '<span class="dot"></span>';
    if (row === 7) html += `<span class="coord f">${FILES[G.orient === 'w' ? col : 7 - col]}</span>`;
    if (col === 0) html += `<span class="coord r">${G.orient === 'w' ? 8 - row : row + 1}</span>`;
    cell.innerHTML = html;
  }
  renderChrome();
}

function renderChrome() {
  const turn = G.game.turn();
  el('turnLabel').textContent = G.over ? '' : (turn === 'w' ? 'White to move' : 'Black to move');
  el('moves').innerHTML = G.moves.length
    ? G.moves.map((m, i) => (i % 2 === 0 ? `<b>${Math.floor(i / 2) + 1}.</b> ${m}` : m)).join(' ')
    : '<span style="opacity:.6">No moves yet.</span>';

  const status = el('status');
  if (G.over) {
    status.className = 'status over';
    status.innerHTML = `<b>${G.over.title}</b> ${G.over.text}`;
  } else if (G.mode === 'host' && !G.guestPresent) {
    status.className = 'status';
    status.innerHTML = `Room <b>${G.room}</b> is ready. Waiting for the other player to join with this code.`;
  } else if (G.thinking) {
    status.className = 'status';
    status.textContent = 'Thinking…';
  } else if (G.mode === 'offline' || G.mode === 'computer') {
    status.className = 'status';
    const side = turn === 'w' ? 'White' : 'Black';
    status.innerHTML = G.game.isCheck() ? `<b>${side} is in check.</b>` : `${side} to move.`;
  } else {
    const mine = turn === G.myColor;
    status.className = 'status';
    status.innerHTML = G.game.isCheck()
      ? `<b>${mine ? 'You are' : 'Opponent is'} in check.</b>`
      : (mine ? 'Your move.' : 'Waiting for the other player…');
  }

  // presence + labels for rooms
  const live = el('live'), live2 = el('live2');
  if (G.mode === 'host' || G.mode === 'guest') {
    const oppThere = G.mode === 'host' ? G.guestPresent : G.hostPresent;
    live.className = 'dotlive ' + (oppThere ? 'on' : 'wait');
    live2.className = 'dotlive on';
    el('roomLabel').textContent = `Room ${G.room}`;
    el('meLabel').textContent = G.myColor === 'w' ? 'You · White' : 'You · Black';
    el('oppLabel').textContent = (G.myColor === 'w' ? 'Black' : 'White') + (oppThere ? '' : ' · not here yet');
  } else {
    el('roomLabel').textContent = '';
    el('meLabel').textContent = 'White';
    el('oppLabel').textContent = 'Black';
    live.className = 'dotlive'; live2.className = 'dotlive on';
    if (G.orient === 'b') { el('meLabel').textContent = 'Black'; el('oppLabel').textContent = 'White'; }
  }
  el('btnUndo').disabled = !!G.over || G.mode === 'host' || G.mode === 'guest' || !G.moves.length || G.thinking;
}

/* ---------- interaction ---------- */
function onSquare(row, col) {
  if (G.over || G.thinking) return;
  const sq = squareAt(row, col);
  if (G.mode === 'host' || G.mode === 'guest') {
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
  if (p && p.color === G.game.turn() && (!G.mode.startsWith('host') && !G.mode.startsWith('guest') || p.color === G.myColor)) {
    G.sel = sq;
    G.legal = G.game.moves({ square: sq, verbose: true });
    render();
  } else {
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
      el('promoModal').classList.remove('show');
      playMove(from, to, t);
    });
    box.appendChild(b);
  }
  el('promoModal').classList.add('show');
}

function playMove(from, to, promotion) {
  const mv = G.game.move({ from, to, promotion });
  if (!mv) return;
  G.moves.push(mv.san);
  G.lastMove = { from: mv.from, to: mv.to };
  G.sel = null; G.legal = [];
  finishTurn();
}

function finishTurn() {
  const end = checkEnd();
  if (end) { G.over = end; showEnd(); }
  render();
  if (G.mode === 'host' || G.mode === 'guest') pushState();
  if (G.mode === 'computer' && !G.over && G.game.turn() !== G.myColor) scheduleBot();
}

function checkEnd() {
  const g = G.game;
  if (g.isCheckmate()) return { title: (g.turn() === 'w' ? 'Black' : 'White') + ' wins.', text: 'Checkmate.' };
  if (g.isStalemate()) return { title: 'Draw.', text: 'Stalemate: no legal moves, no check.' };
  if (g.isInsufficientMaterial()) return { title: 'Draw.', text: 'Not enough pieces left to mate.' };
  if (g.isThreefoldRepetition()) return { title: 'Draw.', text: 'Same position three times.' };
  if (g.isDraw()) return { title: 'Draw.', text: 'Fifty moves without a pawn move or capture.' };
  return null;
}

function showEnd() {
  el('endTitle').textContent = G.over.title;
  el('endText').textContent = G.over.text;
  el('endNew').style.display = (G.mode === 'host' || G.mode === 'guest') ? 'none' : '';
  setTimeout(() => el('endModal').classList.add('show'), 350);
}

/* ---------- computer ---------- */
const VAL = { p: 100, n: 320, b: 330, r: 500, q: 900, k: 0 };
const CENTER = [0, 1, 2, 3, 3, 2, 1, 0];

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
  if (state.nodes % 400 === 0 && performance.now() > deadline) { state.aborted = true; }
  if (state.aborted) return g.turn() === 'w' ? evaluate(g) : -evaluate(g);
  const moves = g.moves({ verbose: true });
  if (!moves.length) {
    if (g.isCheckmate()) return g.turn() === 'w' ? -99999 : 99999;
    return 0;
  }
  if (depth === 0) {
    const e = evaluate(g);
    return g.turn() === 'w' ? e : -e;
  }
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

function pickComputerMove(g, budgetMs) {
  const deadline = performance.now() + budgetMs;
  const state = { nodes: 0, aborted: false };
  let best = null;
  for (let depth = 1; depth <= 4; depth++) {
    const moves = g.moves({ verbose: true });
    moves.sort((a, b) => (b.captured ? VAL[b.captured] : 0) - (a.captured ? VAL[a.captured] : 0));
    let bestScore = -Infinity, bestMove = null;
    for (const m of moves) {
      g.move(m);
      const v = -search(g, depth - 1, -Infinity, Infinity, deadline, state);
      g.undo();
      if (v > bestScore) { bestScore = v; bestMove = m; }
      if (state.aborted) break;
    }
    if (bestMove) best = bestMove;
    if (state.aborted || performance.now() > deadline) break;
  }
  return best;
}

function scheduleBot() {
  G.thinking = true;
  renderChrome();
  setTimeout(() => {
    const mv = pickComputerMove(G.game, 1100);
    G.thinking = false;
    if (mv) {
      const done = G.game.move({ from: mv.from, to: mv.to, promotion: mv.promotion });
      if (done) {
        G.moves.push(done.san);
        G.lastMove = { from: done.from, to: done.to };
      }
    }
    const end = checkEnd();
    if (end) { G.over = end; showEnd(); }
    render();
  }, 120);
}

/* ---------- rooms ---------- */
function randomCode() {
  const bytes = crypto.getRandomValues(new Uint8Array(6));
  return Array.from(bytes).map((b) => (b % 16).toString(16).toUpperCase()).join('');
}
function encodeState() {
  return JSON.stringify({
    fen: G.game.fen(),
    moves: G.moves,
    lastMove: G.lastMove,
    over: G.over,
    startedAt: G.startedAt,
  });
}
async function pushState() {
  if (!G.room) return;
  G.seq++;
  const field = G.mode === 'host' ? 'hostSeen' : 'guestSeen';
  const payload = { state: encodeState(), seq: G.seq };
  payload[field] = Date.now();
  try {
    await fsPatch(G.room, payload, ['state', 'seq', field]);
  } catch (e) {
    toast('Could not reach the room. Moves are not saving.');
  }
}
function adopt(d) {
  if (!d.state) return;
  let st;
  try { st = JSON.parse(d.state); } catch (e) { return; }
  G.seq = d.seq;
  if (st.fen && st.fen !== G.game.fen()) {
    try { G.game.load(st.fen); } catch (e) { return; }
  }
  G.moves = st.moves || [];
  G.lastMove = st.lastMove || null;
  G.startedAt = st.startedAt || 0;
  G.over = st.over || null;
  G.sel = null; G.legal = [];
  if (G.over) showEnd();
  render();
}
async function pollOnce() {
  if (!G.room) return;
  try {
    const d = await fsGet(G.room);
    if (!d) { toast('This room no longer exists.'); leaveRoom(); return; }
    const now = Date.now();
    G.hostPresent = d.hostSeen && now - d.hostSeen < PRESENT_MS;
    G.guestPresent = !!d.guestCid && d.guestSeen && now - d.guestSeen < PRESENT_MS;
    if (G.mode === 'guest' && d.hostCid && !G.hostPresent) G.hostPresent = false;
    if (d.seq > G.seq) adopt(d);
    else renderChrome();
  } catch (e) {
    el('live').className = 'dotlive';
  }
}
function startRoom(code, mode) {
  G.room = code;
  G.mode = mode;
  G.myColor = mode === 'host' ? 'w' : 'b';
  G.orient = G.myColor;
  G.seq = 0;
  G.moves = [];
  G.lastMove = null;
  G.over = null;
  G.startedAt = Date.now();
  G.game = new Chess();
  el('home').classList.add('hidden');
  el('game').classList.remove('hidden');
  el('topTag').textContent = 'room ' + code;
  history.replaceState(null, '', '#room=' + code);
  render();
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
  const btn = el('btnCreate');
  btn.disabled = true;
  try {
    let code = randomCode();
    for (let i = 0; i < 4; i++) {
      const existing = await fsGet(code);
      if (!existing) break;
      code = randomCode();
    }
    const now = Date.now();
    await fsPatch(code, {
      hostCid: G.cid, hostSeen: now, guestCid: '', guestSeen: 0, createdAt: now, seq: 0,
      state: JSON.stringify({ fen: new Chess().fen(), moves: [], lastMove: null, over: null, startedAt: now }),
    }, ['hostCid', 'hostSeen', 'guestCid', 'guestSeen', 'createdAt', 'seq', 'state']);
    startRoom(code, 'host');
    el('status').innerHTML = `Room <b>${code}</b> is ready. Send this code to the other player.`;
  } catch (e) {
    toast('Could not create a room. Check the connection and try again.');
  } finally {
    btn.disabled = false;
  }
}

async function joinRoom(code) {
  code = (code || '').trim().toUpperCase();
  if (!/^[0-9A-F]{6}$/.test(code)) { toast('A room code is six characters: 0-9 and A-F.'); return; }
  const btn = el('btnJoin');
  btn.disabled = true;
  try {
    const d = await fsGet(code);
    if (!d) { toast('No room with that code. Check it and try again.'); return; }
    if (d.hostCid === G.cid) {
      startRoom(code, 'host');
      if (d.state) adopt(d);
      return;
    }
    if (d.guestCid && d.guestCid !== G.cid) { toast('That room already has two players.'); return; }
    await fsPatch(code, { guestCid: G.cid, guestSeen: Date.now() }, ['guestCid', 'guestSeen']);
    startRoom(code, 'guest');
    if (d.state) adopt(d);
  } catch (e) {
    toast('Could not join that room. Check the connection and try again.');
  } finally {
    btn.disabled = false;
  }
}

function leaveRoom() {
  clearInterval(G.pollTimer); clearInterval(G.pingTimer);
  G.pollTimer = G.pingTimer = null;
  G.room = null;
  history.replaceState(null, '', location.pathname);
  goHome();
}

/* ---------- screens ---------- */
function goHome() {
  G.mode = 'home';
  G.over = null;
  G.thinking = false;
  G.sel = null; G.legal = [];
  G.game = new Chess();
  G.moves = []; G.lastMove = null; G.orient = 'w';
  el('game').classList.add('hidden');
  el('home').classList.remove('hidden');
  el('topTag').textContent = 'offline & rooms';
  el('endModal').classList.remove('show');
}

function startOffline(vsComputer) {
  G.mode = vsComputer ? 'computer' : 'offline';
  G.myColor = 'w';
  G.orient = 'w';
  G.game = new Chess();
  G.moves = []; G.lastMove = null; G.over = null; G.sel = null; G.legal = [];
  G.room = null;
  clearInterval(G.pollTimer); clearInterval(G.pingTimer);
  el('home').classList.add('hidden');
  el('game').classList.remove('hidden');
  el('topTag').textContent = vsComputer ? 'vs computer' : 'offline';
  history.replaceState(null, '', location.pathname);
  render();
}

/* ---------- wiring ---------- */
el('btnOffline').addEventListener('click', () => startOffline(false));
el('btnComputer').addEventListener('click', () => startOffline(true));
el('btnCreate').addEventListener('click', createRoom);
el('btnJoin').addEventListener('click', () => joinRoom(el('joinCode').value));
el('joinCode').addEventListener('input', (e) => {
  e.target.value = e.target.value.toUpperCase().replace(/[^0-9A-F]/g, '').slice(0, 6);
});
el('joinCode').addEventListener('keydown', (e) => { if (e.key === 'Enter') joinRoom(el('joinCode').value); });
el('btnFlip').addEventListener('click', () => { G.orient = G.orient === 'w' ? 'b' : 'w'; render(); });
el('btnUndo').addEventListener('click', () => {
  if (G.mode === 'host' || G.mode === 'guest' || G.over) return;
  const times = G.mode === 'computer' ? 2 : 1;
  for (let i = 0; i < times; i++) { if (G.game.undo()) G.moves.pop(); }
  G.lastMove = null; G.sel = null; G.legal = [];
  render();
});
el('btnResign').addEventListener('click', () => {
  if (G.over) return;
  if (!confirm('Resign this game?')) return;
  const loser = G.mode === 'host' || G.mode === 'guest' ? G.myColor : G.game.turn();
  G.over = { title: (loser === 'w' ? 'Black' : 'White') + ' wins.', text: 'Resignation.' };
  showEnd();
  render();
  if (G.mode === 'host' || G.mode === 'guest') pushState();
});
el('btnLeave').addEventListener('click', () => {
  if (G.mode === 'host' || G.mode === 'guest') leaveRoom(); else goHome();
});
el('endNew').addEventListener('click', () => {
  el('endModal').classList.remove('show');
  startOffline(G.mode === 'computer');
});
el('endHome').addEventListener('click', () => {
  el('endModal').classList.remove('show');
  goHome();
});

G.cid = cid();
const hash = new URLSearchParams(location.hash.replace(/^#/, ''));
if (hash.get('room')) {
  joinRoom(hash.get('room'));
} else {
  render();
}
