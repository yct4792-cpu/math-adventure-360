'use strict';
/* Math Adventure 360 — core: language, random numbers, saved progress, adaptivity, badges */
const G = typeof window !== 'undefined' ? window : globalThis;
const LANG = { i: 0 };                       // 0 English, 1 简体中文
const T = a => Array.isArray(a) ? a[LANG.i] : a;

/* ---------- random ---------- */
let _seed = null;
function setSeed(s) { _seed = s >>> 0; }
function rand() {
  if (_seed === null) return Math.random();
  _seed = (_seed + 0x6D2B79F5) >>> 0; let t = _seed;
  t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
const ri = (a, b) => a + Math.floor(rand() * (b - a + 1));
const pick = a => a[Math.floor(rand() * a.length)];
function shuffle(a) { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; }
const gcd = (a, b) => b ? gcd(b, a % b) : Math.abs(a);
const rm = sen => 'RM' + (sen / 100).toFixed(2);
const pad = n => String(n).padStart(2, '0');
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

/* ---------- saved progress ---------- */
const KEY = 'mathAdventure360';
const today = (d = new Date()) => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const addDays = (s, n) => { const d = new Date(s + 'T12:00:00'); d.setDate(d.getDate() + n); return today(d); };
const AVATARS = ['momo', 'kiki', 'bolt'];
function newKid(name, age, avatar) {
  return { name, age, level: age <= 7 ? 1 : age <= 9 ? 2 : age <= 11 ? 3 : 4, avatar: avatar || 'momo', xp: 0,
    stars: {}, skills: {}, badges: {}, log: {}, hist: [], boss: {}, best: {}, seen: {} };
}
function newSave() { return { v: 1, lang: 0, sound: true, cur: 0, kids: [newKid('', 8)], started: false }; }
let SAVE = newSave(), STORAGE_OK = true;
function cleanSave(o) {                       // validates a loaded or restored backup
  if (!o || typeof o !== 'object' || !Array.isArray(o.kids) || !o.kids.length) return null;
  const out = newSave(); out.lang = o.lang === 1 ? 1 : 0; out.sound = o.sound !== false; out.started = !!o.started;
  const obj = v => v && typeof v === 'object' && !Array.isArray(v) ? v : {};
  const num = (v, a, b, d) => Number.isFinite(+v) ? Math.min(b, Math.max(a, +v)) : d;
  out.kids = o.kids.slice(0, 6).map(k => {
    k = obj(k); const n = newKid(String(k.name || '').slice(0, 20), num(k.age, 5, 13, 8), AVATARS.includes(k.avatar) ? k.avatar : 'momo');
    n.level = num(k.level, 1, 4, n.level); n.xp = num(k.xp, 0, 1e7, 0);
    for (const [id, v] of Object.entries(obj(k.stars))) n.stars[id] = num(v, 0, 3, 0);
    for (const [id, s] of Object.entries(obj(k.skills))) {
      const x = obj(s); n.skills[id] = { n: num(x.n, 0, 1e6, 0), c: num(x.c, 0, 1e6, 0), m: num(x.m, 0, 1, 0), d: num(x.d, 1, 3, 1),
        up: num(x.up, 0, 9, 0), down: num(x.down, 0, 9, 0), box: num(x.box, 0, 5, 0), due: /^\d{4}-\d\d-\d\d$/.test(x.due) ? x.due : today() };
    }
    for (const [id, v] of Object.entries(obj(k.badges))) n.badges[id] = String(v).slice(0, 10);
    for (const [d, v] of Object.entries(obj(k.log))) if (/^\d{4}-\d\d-\d\d$/.test(d)) n.log[d] = { n: num(v.n, 0, 1e5, 0), c: num(v.c, 0, 1e5, 0) };
    n.hist = (Array.isArray(k.hist) ? k.hist : []).slice(-200).map(h => ({ t: num(h.t, 0, 1e14, 0), id: String(h.id).slice(0, 12), ok: h.ok ? 1 : 0, q: String(h.q || '').slice(0, 160) }));
    for (const [id, v] of Object.entries(obj(k.boss))) n.boss[id] = num(v, 0, 10, 0);
    for (const [id, v] of Object.entries(obj(k.best))) n.best[id] = num(v, 0, 1e6, 0);
    for (const id of Object.keys(obj(k.seen))) n.seen[id] = 1;
    return n;
  });
  out.cur = num(o.cur, 0, out.kids.length - 1, 0) | 0;
  return out;
}
function loadSave() {
  try { const s = G.localStorage.getItem(KEY); if (s) SAVE = cleanSave(JSON.parse(s)) || newSave(); }
  catch (e) { STORAGE_OK = false; }
  LANG.i = SAVE.lang;
}
function persist() { try { G.localStorage.setItem(KEY, JSON.stringify(SAVE)); STORAGE_OK = true; } catch (e) { STORAGE_OK = false; } }
const kid = () => SAVE.kids[SAVE.cur];

/* ---------- adaptive difficulty + spaced repetition ---------- */
const BOX_DAYS = [0, 1, 2, 4, 8, 16];
function skillOf(k, id) {
  if (!k.skills[id]) k.skills[id] = { n: 0, c: 0, m: 0, d: 1, up: 0, down: 0, box: 0, due: today() };
  return k.skills[id];
}
/* first: was this the first try?  hints: how many hints used */
function record(k, id, ok, opts) {
  const s = skillOf(k, id), o = opts || {}, day = today();
  s.n++; if (ok) s.c++;
  const score = ok ? (o.hints ? 0.7 : 1) * (0.7 + 0.15 * s.d) : 0;   // harder questions count for more
  s.m = Math.max(0, Math.min(1, s.n === 1 ? score * 0.6 : s.m * 0.75 + Math.min(1, score) * 0.25));
  if (ok && !o.hints) { s.up++; s.down = 0; if (s.up >= 3 && s.d < 3) { s.d++; s.up = 0; } }
  else if (!ok) { s.down++; s.up = 0; if (s.down >= 2 && s.d > 1) { s.d--; s.down = 0; } }
  if (ok) { if (s.due <= day && !o.hints) { s.box = Math.min(5, s.box + 1); s.due = addDays(day, BOX_DAYS[s.box]); } }
  else { s.box = Math.max(0, s.box - 2); s.due = day; }
  const l = k.log[day] || (k.log[day] = { n: 0, c: 0 }); l.n++; if (ok) l.c++;
  k.hist.push({ t: Date.now(), id, ok: ok ? 1 : 0, q: o.q || '' }); if (k.hist.length > 200) k.hist.splice(0, k.hist.length - 200);
  if (ok) k.xp += o.hints ? 6 : 8 + 2 * s.d;
  return s;
}
const mastered = (k, id) => { const s = k.skills[id]; return !!s && s.n >= 6 && s.m >= 0.7; };
const weak = (k, id) => { const s = k.skills[id]; return !!s && s.n >= 3 && (s.m < 0.45 || s.c / s.n < 0.6); };
const due = (k, id) => { const s = k.skills[id]; return !!s && s.n > 0 && s.due <= today(); };
const RANKS = [[0, ['Beginner', '小新手'], '🌱'], [150, ['Explorer', '探险家'], '🧭'], [500, ['Adventurer', '冒险家'], '🎒'],
  [1200, ['Problem Solver', '解题能手'], '🧩'], [2500, ['Math Hero', '数学英雄'], '🦸'], [5000, ['Math Champion', '数学冠军'], '🏆']];
const rankOf = xp => { let i = 0; while (i < RANKS.length - 1 && xp >= RANKS[i + 1][0]) i++; return { i, name: RANKS[i][1], icon: RANKS[i][2], next: RANKS[i + 1] ? RANKS[i + 1][0] : null, base: RANKS[i][0] }; };
const BADGES = [
  ['first', '👣', ['First step', '第一步'], ['Answer your first question', '回答第一道题']],
  ['ten', '🔟', ['Ten right', '答对十题'], ['10 correct answers', '答对 10 题']],
  ['century', '💯', ['Century', '百题达人'], ['100 correct answers', '答对 100 题']],
  ['star3', '🌟', ['Triple star', '三星任务'], ['Get 3 stars on a mission', '在一个任务中得三星']],
  ['stars10', '✨', ['Star collector', '集星家'], ['Collect 30 stars', '收集 30 颗星']],
  ['boss', '🛡️', ['Gate opener', '闯关者'], ['Pass a world challenge', '通过一个世界挑战']],
  ['boss5', '⚔️', ['World traveller', '环游世界'], ['Pass 5 world challenges', '通过 5 个世界挑战']],
  ['boss11', '👑', ['Grand champion', '全能冠军'], ['Pass all 11 world challenges', '通过全部 11 个世界挑战']],
  ['oly', '🏔️', ['Peak climber', '登峰者'], ['Solve 10 Olympiad problems', '解出 10 道奥数题']],
  ['persist', '🌈', ['Never give up', '永不放弃'], ['Get one right after a wrong try', '答错后再试成功']],
  ['review', '🔁', ['Memory keeper', '记忆守护者'], ['Finish a revision round', '完成一次复习']],
  ['days3', '📅', ['Three days', '三天小树'], ['Practise on 3 different days', '在 3 个不同的日子练习']]
];
function checkBadges(k, ctx) {
  const got = [], give = id => { if (!k.badges[id]) { k.badges[id] = today(); got.push(BADGES.find(b => b[0] === id)); } };
  const vals = Object.values(k.skills), n = vals.reduce((a, s) => a + s.n, 0), c = vals.reduce((a, s) => a + s.c, 0);
  const stars = Object.values(k.stars).reduce((a, b) => a + b, 0), boss = Object.values(k.boss).filter(v => v >= 7).length;
  if (n >= 1) give('first'); if (c >= 10) give('ten'); if (c >= 100) give('century');
  if (Object.values(k.stars).includes(3)) give('star3'); if (stars >= 30) give('stars10');
  if (boss >= 1) give('boss'); if (boss >= 5) give('boss5'); if (boss >= 11) give('boss11');
  if (Object.entries(k.skills).filter(([id]) => id[0] === 'o').reduce((a, [, s]) => a + s.c, 0) >= 10) give('oly');
  if (ctx && ctx.persisted) give('persist'); if (ctx && ctx.review) give('review');
  if (Object.keys(k.log).length >= 3) give('days3');
  return got;
}
