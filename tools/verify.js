/* Independent check of every question generator: the oracle recomputes each answer from the raw
   numbers (m), mostly by counting or brute force rather than the generator's own formula. */
const fs = require('fs'), path = require('path'), vm = require('vm');
const src = ['core.js', 'art.js', 'gen.js'].map(f => fs.readFileSync(path.join(__dirname, '..', 'src', f), 'utf8')).join('\n');
const ctx = { console, Math, Date }; vm.createContext(ctx);
vm.runInContext(src + '\n;globalThis.api = { GEN, setSeed, LANG };', ctx);
const { GEN, setSeed } = ctx.api;
const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
const count = (n, f) => range(1, n).filter(f).length;
const sum = a => a.reduce((x, y) => x + y, 0);
const search = (f, lo, hi, step) => { const out = []; for (let v = lo; v <= hi; v += step || 1) if (f(v)) out.push(v); if (out.length !== 1) throw new Error('not unique: ' + out.length); return out[0]; };
const evalExpr = s => Function('"use strict";return (' + s.replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-') + ')')();
const g = (a, b) => b ? g(b, a % b) : a;
const red = (n, d) => [n / g(n, d), d / g(n, d)];
const perms = (arr, k) => k === 0 ? [[]] : arr.flatMap((x, i) => perms(arr.filter((_, j) => j !== i), k - 1).map(p => [x, ...p]));
const EULER = { cube: [6, 12, 8], cuboid: [6, 12, 8], triprism: [5, 9, 6], sqpyr: [5, 8, 5], tetra: [4, 6, 4], pentprism: [7, 15, 10], hexprism: [8, 18, 12] };
const hanoi = n => n === 0 ? 0 : 2 * hanoi(n - 1) + 1;
const paths = (m, n) => m === 0 || n === 0 ? 1 : paths(m - 1, n) + paths(m, n - 1);
const DAYSIN = i => new Date(2027, i + 1, 0).getDate();           // 2027 is not a leap year

const O = {
  n1: m => m.k === 'count' ? m.n : m.k === 'after' ? m.x + 1 : m.x - 1,
  n2: m => m.k === 'build' ? +`${m.th}${m.h}${m.t}${m.o}` : (() => { const s = String(m.num), i = s.indexOf(String(m.digit)); return +(s[i] + '0'.repeat(s.length - 1 - i)); })(),
  n3: m => (m.op ? evalExpr(`${m.a} ${m.op} ${m.b}`) : m.a) % 2 === 0 ? 'even' : 'odd',
  n4: m => m.k === 'cmp' ? (m.a > m.b ? '>' : m.a < m.b ? '<' : '=') : m.k === 'mid' ? search(v => v - m.a === m.b - v, m.a, m.b) : m.k === 'jump' ? range(1, m.j).reduce(v => v + (m.left ? -1 : 1), m.a) : NaN,
  n5: m => { const hole = m.seq.indexOf(null); return search(v => { const s = m.seq.slice(); s[hole] = v; const diff = s.slice(1).map((x, i) => x - s[i]), rat = s.slice(1).map((x, i) => x / s[i]); return m.type === 'double' ? rat.every(r => r === rat[0]) : diff.every(d => d === diff[0]); }, -100, 2000); },
  n6: m => m.k === 'cold' ? range(1, m.dr).reduce(v => v - 1, m.t) : search(v => v % m.to === 0 && m.n - v >= -m.to / 2 && m.n - v < m.to / 2, 0, m.n + m.to),
  a1: m => m.a + m.b, a2: m => search(v => v + m.b === m.a, 0, m.a),
  a3: m => sum(range(1, m.a).map(() => m.b)), a4: m => m.miss ? search(v => m.a * v === m.a * m.b, 0, 200) : sum(range(1, m.a).map(() => m.b)),
  a5: m => { let q = 0, r = m.N; while (r >= m.n) { r -= m.n; q++; } return m.ask === 'r' ? r : q; },
  a6: m => evalExpr(m.ex),
  f1: m => m.k === 'of' ? count(m.tot, i => i % m.n < m.num && i % m.n >= 0) : red(m.num, m.n),
  f2: m => m.k === 'fill' ? search(v => v * m.b === m.a * m.B, 0, 200) : m.k === 'simp' ? red(m.a, m.b) : (m.a / m.b > m.c / m.e ? `${m.a}/${m.b}` : `${m.c}/${m.e}`),
  f3: m => { const n = m.op === '+' ? m.a * m.e + m.c * m.b : m.a * m.e - m.c * m.b; if (n <= 0) throw new Error('non-positive fraction'); return red(n, m.b * m.e); },
  f4: m => m.k === 'tenth' ? m.num * 0.1 : m.k === 'add' ? m.a / 10 + m.b / 10 : (m.a / 100) * m.mul,
  f5: m => m.k === 'grid' ? m.n : m.k === 'of' ? (m.base / 100) * m.p : search(v => Math.abs(v * m.tot - m.got * 100) < 1e-9, 0, 100),
  f6: m => m.k === 'simp' ? `${red(m.x, m.y)[0]} : ${red(m.x, m.y)[1]}` : m.k === 'recipe' ? search(v => v * m.a === m.b * m.flour, 1, 500) : search(v => v * (m.a + m.b) === m.a * m.tot, 1, 500),
  m1: m => sum(m.list) / 100,
  m2: m => (m.paid - m.price - m.two) / 100,
  m3: m => m.k === 'weeks' ? search(v => v * m.w === m.price, 1, 100) : m.k === 'left' ? m.a - (m.b + m.c) : range(0, 500).find(n => m.have + n * m.w >= m.price),
  m4: m => m.k === 'rm' ? m.p - m.off : m.p * (100 - m.pc) / 100,
  t1: m => [m.h, m.m],
  t2: m => m.k === 'dow' ? range(1, m.n).reduce(d => d === 6 ? 0 : d + 1, m.a) : m.k === 'month' ? DAYSIN(m.i) : (() => { const d = new Date(2027, m.i, m.day + m.n, 12); if (d.getMonth() !== m.i + 1) throw new Error('not next month'); return d.getDate(); })(),
  t3: m => m.k === 'len' ? m.end - m.start : (() => { let h = Math.floor(m.start / 60), mi = m.start % 60; for (let i = 0; i < m.dur; i++) { mi++; if (mi === 60) { mi = 0; h = (h + 1) % 24; } } return [h, mi]; })(),
  t4: m => m.k === 'h12' ? [m.h % 12, m.m] : m.k === 'ride' ? m.f - m.s : Math.min(...m.deps.filter(x => x >= m.arrive)) - m.arrive,
  u1: m => m.k === 'mc' ? m.m * 100 + m.c : m.f - m.s,
  u2: m => m.k === 'mul' ? sum(Array(m.n).fill(m.w)) : m.k === 'kg' ? m.kg * 1000 + m.g : (m.g / 1000) * m.n,
  u3: m => m.k === 'jug' ? m.v : m.k === 'cups' ? search(v => v * m.c === m.l * 1000, 1, 100) : m.l * 1000 - (m.a + m.b),
  u4: m => m.k === 'read' ? m.t : m.k === 'diff' ? Math.abs(m.a - m.b) : m.c * 1.8 + 32,
  u5: m => m.back ? m.v / m.f : m.v * m.f,
  g1: m => m.k === 'sum' ? [...Array(m.a).fill(3), ...Array(m.b).fill(4), ...Array(m.c).fill(6)].reduce((x, y) => x + y, 0) : m.n,
  g2: m => { const [f, e, v] = EULER[m.id]; if (v - e + f !== 2) throw new Error('euler'); return { f, e, v }[m.ask]; },
  g3: m => m.k === 'ref' ? search(v => v - m.axis === m.axis - m.x, 0, 20) : [4, 2, 3, 1, 5, 6, 1, 2, 0, 1, 0, 0][m.i],
  g4: m => m.k === 'kind' ? (m.deg < 90 ? 'acute' : m.deg === 90 ? 'right' : m.deg < 180 ? 'obtuse' : m.deg === 180 ? 'straight' : 'reflex') : m.k === 'line' ? 180 - m.a : (() => { const v = (m.k === 'point' ? 360 - m.a - m.b - m.c : 180 - m.a - m.b); if (v <= 0) throw new Error('angle <= 0'); return v; })(),
  g5: m => m.k === 'area' ? sum(range(1, m.h).map(() => m.w)) : m.k === 'perim' ? m.w + m.h + m.w + m.h : m.k === 'tri' ? 0.5 * m.b * m.t : (() => { let c = 0; for (let i = 0; i < m.W; i++) for (let j = 0; j < m.H; j++) if (!(i >= m.W - m.x && j >= m.H - m.y)) c++; return c; })(),
  g6: m => { if (m.k === 'h') return search(v => m.l * m.w * v === m.V, 1, 100); let c = 0; for (let i = 0; i < m.l; i++) for (let j = 0; j < m.w; j++) for (let k = 0; k < m.h; k++) c++; return c; },
  g7: m => m.k === 'cube' ? 6 * m.s ** 2 : m.k === 'cuboid' ? [m.l * m.w, m.l * m.w, m.l * m.h, m.l * m.h, m.w * m.h, m.w * m.h].reduce((a, b) => a + b) : search(s => 6 * s * s === m.sa, 1, 100) ** 3,
  d1: m => m.k === 'read' ? m.vals[m.i] : m.k === 'more' ? m.vals[m.i] - m.vals[m.j] : sum(m.vals),
  d2: m => m.k === 'pict' ? m.n * m.key + (m.half ? m.key / 2 : 0) : (m.tot / m.f[1]) * m.f[0],
  d3: m => { if (m.k === 'missing') return search(v => (sum(m.shown) + v) / m.n === m.mean, -50, 200);
    const s = m.data.slice().sort((a, b) => a - b);
    if (m.k === 'mode') { const f = {}; s.forEach(x => f[x] = (f[x] || 0) + 1); const mx = Math.max(...Object.values(f)); const best = Object.keys(f).filter(k => f[k] === mx); if (best.length !== 1) throw new Error('mode not unique'); return +best[0]; }
    if (m.k === 'range') return s.at(-1) - s[0]; if (m.k === 'mean') return sum(s) / s.length;
    if (s.length % 2 === 0) throw new Error('even-length median'); const c = s.slice(); while (c.length > 1) { c.shift(); c.pop(); } return c[0]; },
  d4: m => { if (m.k === 'dice') { let w = 0; for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) if (a + b === m.sum) w++; return red(w, 36); } const bag = [...Array(m.r).fill('r'), ...Array(m.b).fill('b'), ...Array(m.y).fill('y')]; return red(bag.filter(c => m.notRed ? c !== 'r' : c === 'r').length, bag.length); },
  b1: m => { const d = m.t2 - m.t1; let v = m.t1; for (let i = 1; i < m.k; i++) v += d; return v; },
  b2: m => search(x => m.k === 'add' ? x + m.a === m.c : m.k === 'sub' ? x - m.a === m.c : m.k === 'mul' ? x * m.a === m.c : m.k === 'div' ? Math.abs(x / m.a - m.c) < 1e-9 : m.a * x + m.b === m.c, 0, 1000),
  b3: m => m.k === 'fwd' ? m.a * m.x + m.b : m.k === 'back' ? search(x => m.a * x + m.b === m.out, 0, 1000) : m.o1 + (m.o2 - m.o1) * (m.x - 1),
  b4: m => search(x => m.a * x + m.b === m.c * x + m.e, -100, 1000),
  l1: m => { const f = m.first, d = f.slice(1).map((x, i) => x - f[i]);
    if (m.type === 'square') { const r = Math.sqrt(f[0]); return (r + 5) ** 2; }
    if (m.type === 'tri' || m.type === 'grow') { const dd = d[1] - d[0]; return f[4] + d[3] + dd; }
    if (m.type === 'fib') return f[3] + f[4];
    return f[4] + d[0]; },
  l2: m => { if (m.k === 'pile') { let c = 0; m.grid.forEach(r => r.forEach(h => { for (let z = 0; z < h; z++) c++; })); return c; }
    let c = 0; const n = m.n; for (let x = 0; x < n; x++) for (let y = 0; y < n; y++) for (let z = 0; z < n; z++) { const p = [x, y, z].filter(v => v === 0 || v === n - 1).length; if (p === m.faces) c++; } return c; },
  l3: m => { const sols = perms(range(0, m.n - 1), m.n).filter(o => m.clues.every(([i, j]) => o.indexOf(i) < o.indexOf(j))); if (sols.length !== 1) throw new Error('clues ambiguous'); return sols[0][m.pos]; },
  l4: m => { if (m.k === 'hanoi') return hanoi(m.n); const sols = range(1, 200).filter(v => { const q = m.sq.map(r => r.map(x => x === null ? v : x)); const lines = [...q, ...[0, 1, 2].map(c => q.map(r => r[c])), [q[0][0], q[1][1], q[2][2]], [q[0][2], q[1][1], q[2][0]]]; return lines.every(l => sum(l) === sum(lines[0])); }); if (sols.length !== 1) throw new Error('magic ambiguous'); return sols[0]; },
  o1: m => { let s = 0; for (let v = m.a; v <= m.last; v += m.step) s += v; return s; },
  o2: m => { if (m.k === 'outfit') { let c = 0; for (let i = 0; i < m.a; i++) for (let j = 0; j < m.b; j++) for (let k = 0; k < m.c; k++) c++; return c; }
    if (m.k === 'arrange') return perms(range(1, m.n), m.n).length; if (m.k === 'hand') { let c = 0; for (let i = 0; i < m.n; i++) for (let j = i + 1; j < m.n; j++) c++; return c; }
    if (m.k === 'paths') return paths(m.m, m.n); return new Set(perms(m.pool, 3).filter(p => p[0] !== 0).map(p => p.join(''))).size; },
  o3: m => { if (m.k === 'factors') return count(m.n, i => m.n % i === 0); if (m.k === 'lcm') return range(1, 1000).find(v => v % m.a === 0 && v % m.b === 0); if (m.k === 'last') { let r = 1; for (let i = 0; i < m.e; i++) r = (r * m.base) % 10; return r; } return range(1, 1000).find(v => v % m.a === m.r && v % m.b === m.s); },
  o4: m => { if (m.k === 'squares') { let c = 0; for (let s = 1; s <= m.n; s++) for (let x = 0; x + s <= m.n; x++) for (let y = 0; y + s <= m.n; y++) c++; return c; }
    if (m.k === 'angsum') return 180 * m.n - 360; if (m.k === 'regular') return 180 - 360 / m.n;
    if (m.k === 'rects') { let c = 0; for (let a = 0; a <= m.m; a++) for (let b = a + 1; b <= m.m; b++) for (let p = 0; p <= m.n; p++) for (let q = p + 1; q <= m.n; q++) c++; return c; }
    return m.s * m.s - 4 * (0.5 * (m.s / 2) * (m.s / 2)); },
  o5: m => { if (m.k === 'legs') { const c = search(c => 2 * c + 4 * (m.heads - c) === m.legs, 0, m.heads); return m.askC ? c : m.heads - c; }
    if (m.k === 'socks') { let n = 1; while (n <= m.c) n++; return n; } if (m.k === 'same') { let n = 0; while (Math.ceil(n / m.c) < m.n) n++; return n; }
    return search(x => x * m.c + m.b - m.a === m.out, 0, 1000); },
  o6: m => { if (m.k === 'dist') { let d = 0; for (let h = 0; h < m.t; h++) d += m.s; return d; } if (m.k === 'meet') { let h = 0, gap = m.D; while (gap > 0) { gap -= m.a + m.b; h++; } if (gap !== 0) throw new Error('meet'); return h; }
    if (m.k === 'work') return 1 / (1 / m.a + 1 / m.b); return search(n => m.parent + n === 2 * (m.child + n), 0, 200); }
};

const same = (a, b) => Array.isArray(a) ? Array.isArray(b) && a.length === b.length && a.every((x, i) => same(x, b[i])) : typeof a === 'number' ? Math.abs(a - b) < 1e-6 : a === b;
const PER = +process.argv[2] || 2000;
let total = 0; const fails = {};
for (const id of Object.keys(GEN)) {
  if (!O[id]) { fails[id] = 'no oracle'; continue; }
  for (let d = 1; d <= 3; d++) for (let i = 0; i < PER; i++) {
    const seed = (i * 7919 + d * 104729 + id.charCodeAt(0) * 31 + +id.slice(1)) >>> 0; setSeed(seed);
    let q, why = '';
    try {
      q = GEN[id](d); total++;
      const exp = O[id](q.m);
      if (q.t === 'frac') { const [n, dd] = q.a, [en, ed] = exp; if (n * ed !== en * dd) why = `frac ${q.a} != ${exp}`; if (q.simplest && g(n, dd) !== 1) why = 'not simplest'; if (!Number.isInteger(n) || !Number.isInteger(dd) || dd <= 0 || n <= 0) why = 'bad fraction ' + q.a; }
      else if (!same(q.a, exp)) why = `answer ${JSON.stringify(q.a)} != ${JSON.stringify(exp)}`;
      if (q.t === 'num') { if (!Number.isFinite(q.a)) why = 'not a number'; if (q.a < 0 && !['n4', 'n6'].includes(id)) why = 'negative ' + q.a; if (Math.abs(q.a * 1000 - Math.round(q.a * 1000)) > 1e-6) why = 'more than 3 decimals ' + q.a; }
      if (q.t === 'mc') { const v = q.o.map(o => String(o[0])); if (new Set(v).size !== v.length) why = 'duplicate options ' + v; if (v.filter(x => x === String(q.a)).length !== 1) why = 'answer not in options'; if (v.length < 2) why = 'one option'; }
      if (q.t === 'time' && (q.a[1] < 0 || q.a[1] > 59 || !Number.isInteger(q.a[0]) || q.a[0] < 0 || q.a[0] > 23)) why = 'bad time';
      for (const [k, v] of [['q', q.q], ['e', q.e], ...q.h.map((h, j) => ['h' + j, h])]) for (const s of v) { if (typeof s !== 'string' || !s.trim() || /undefined|NaN|\[object|Infinity|\.\d{7}/.test(s)) why = `bad text in ${k}: ${s}`; }
      if (q.h.length < 2) why = 'needs two hints';
      if (q.w && Object.keys(q.w).some(k => String(k) === String(q.a) || (q.t === 'frac' && k === q.a.join('/')))) delete q.w;
      if (q.fig && /NaN|undefined/.test(q.fig)) why = 'bad figure';
    } catch (e) { why = 'threw ' + e.message; }
    if (why) { (fails[id] = fails[id] || []).push(`d${d} seed ${seed}: ${why} | ${q ? q.q[0] : ''}`); if (fails[id].length > 3) { d = 4; break; } }
  }
}
console.log(`${Object.keys(GEN).length} generators, ${total} questions checked`);
console.log(Object.keys(fails).length ? fails : 'ALL ANSWERS MATCH');
process.exit(Object.keys(fails).length ? 1 : 0);
