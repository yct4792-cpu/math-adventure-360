'use strict';
/* Virtual manipulatives and simulations. LAB[id](box) builds an interactive model inside box. */
const h = (tag, attrs, ...kids) => {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else if (k === 'html') e.innerHTML = v;
    else if (v !== false && v != null) e.setAttribute(k, v === true ? '' : v);
  }
  for (const c of kids.flat(3)) if (c != null && c !== false) e.append(c.nodeType ? c : document.createTextNode(c));
  return e;
};
function slider(label, min, max, val, on, step, fmt) {
  const out = h('b', {}, fmt ? fmt(val) : val);
  const inp = h('input', { type: 'range', min, max, step: step || 1, value: val, 'aria-label': T(label), oninput: e => { const v = +e.target.value; out.textContent = fmt ? fmt(v) : v; on(v); } });
  const el = h('label', { class: 'sl' }, h('span', {}, T(label), ' ', out), inp);
  el.set = v => { inp.value = v; out.textContent = fmt ? fmt(v) : v; };
  return el;
}
const btn = (label, fn, cls) => h('button', { type: 'button', class: 'btn ' + (cls || ''), onclick: fn }, label);
const note = () => h('p', { class: 'readout', 'aria-live': 'polite' });
const stage = () => h('div', { class: 'stage' });

/* drag an element (finger or mouse) and drop it on any [data-drop] target; tapping also works */
function draggable(el, onDrop) {
  el.classList.add('drag');
  el.addEventListener('pointerdown', ev => {
    ev.preventDefault();
    const sx = ev.clientX, sy = ev.clientY; let ghost = null;
    const move = e => {
      if (!ghost && Math.hypot(e.clientX - sx, e.clientY - sy) < 6) return;
      if (!ghost) { ghost = el.cloneNode(true); ghost.classList.add('ghost'); document.body.append(ghost); el.classList.add('lifted'); }
      ghost.style.left = e.clientX + 'px'; ghost.style.top = e.clientY + 'px';
    };
    const up = e => {
      window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up);
      el.classList.remove('lifted');
      if (ghost) { ghost.remove(); const t = document.elementFromPoint(e.clientX, e.clientY); const z = t && t.closest('[data-drop]'); if (z && e.type === 'pointerup') onDrop(z.dataset.drop, el); }
      else if (e.type === 'pointerup') onDrop(null, el);
    };
    window.addEventListener('pointermove', move); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up);
  });
  el.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onDrop(null, el); } });
  el.tabIndex = 0;
  return el;
}

/* ---------- small 3-D engine (canvas, drag to rotate) ---------- */
function view3d(box, getFaces, opt) {
  opt = opt || {};
  const cv = h('canvas', { class: 'cv3d', width: 640, height: 480, role: 'img', 'aria-label': T(['3D model, drag to turn', '立体模型，拖动旋转']) });
  box.append(cv);
  const c = cv.getContext('2d'); let yaw = opt.yaw == null ? 0.65 : opt.yaw, pitch = opt.pitch == null ? 0.5 : opt.pitch, spin = opt.spin !== false, last = null;
  const rot = p => { const [x, y, z] = p, cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch); const x1 = x * cy + z * sy, z1 = -x * sy + z * cy; return [x1, y * cp - z1 * sp, y * sp + z1 * cp]; };
  function draw() {
    if (!c) return;
    c.clearRect(0, 0, 640, 480);
    const faces = getFaces(); let R = 1; faces.forEach(f => f.p.forEach(p => R = Math.max(R, Math.hypot(...p))));
    const scale = 200 / R;
    const proj = faces.map(f => { const p = f.p.map(rot); return { f, p, z: p.reduce((a, q) => a + q[2], 0) / p.length }; }).sort((a, b) => a.z - b.z);
    for (const { f, p } of proj) {
      const [a, b, d] = p, u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [d[0] - a[0], d[1] - a[1], d[2] - a[2]];
      const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], len = Math.hypot(...n) || 1;
      const light = 0.62 + 0.38 * Math.abs((n[0] * -0.3 + n[1] * 0.6 + n[2] * 0.74) / len);
      c.beginPath();
      p.forEach((q, i) => { const k = 9 * R / (9 * R - q[2]); const X = 320 + q[0] * scale * k, Y = 240 - q[1] * scale * k; i ? c.lineTo(X, Y) : c.moveTo(X, Y); });
      c.closePath();
      const [r, g, bl] = f.c; c.fillStyle = `rgba(${r * light | 0},${g * light | 0},${bl * light | 0},${opt.alpha || 1})`; c.fill();
      c.strokeStyle = f.soft ? 'rgba(36,48,86,.12)' : '#243056'; c.lineWidth = f.soft ? 1 : 2.5; c.stroke();
    }
  }
  cv.addEventListener('pointerdown', e => { last = [e.clientX, e.clientY]; spin = false; try { cv.setPointerCapture(e.pointerId); } catch (x) { /* not supported */ } });
  cv.addEventListener('pointermove', e => { if (!last) return; yaw += (e.clientX - last[0]) * 0.012; pitch = Math.max(-1.5, Math.min(1.5, pitch + (e.clientY - last[1]) * 0.012)); last = [e.clientX, e.clientY]; draw(); });
  cv.addEventListener('pointerup', () => last = null); cv.addEventListener('pointercancel', () => last = null);
  const reduce = G.matchMedia && G.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function tick() { if (!cv.isConnected) return; if (spin && !reduce) { yaw += 0.008; draw(); } G.requestAnimationFrame(tick); }
  draw(); G.requestAnimationFrame(tick);
  return { redraw: draw, canvas: cv };
}
const RGB = [[255, 120, 120], [255, 176, 80], [254, 211, 80], [70, 214, 165], [90, 205, 248], [120, 150, 255], [180, 125, 240], [255, 135, 200]];
function prismFaces(n, r, hgt, soft) {
  const y = hgt / 2, ring = yy => Array.from({ length: n }, (_, i) => { const a = i / n * 2 * Math.PI + (n === 4 ? Math.PI / 4 : 0); return [r * Math.cos(a), yy, r * Math.sin(a)]; });
  const top = ring(y), bot = ring(-y), f = [{ p: top, c: RGB[2] }, { p: bot.slice().reverse(), c: RGB[2] }];
  for (let i = 0; i < n; i++) { const j = (i + 1) % n; f.push({ p: [bot[i], bot[j], top[j], top[i]], c: soft ? RGB[4] : RGB[i % 2 ? 4 : 5], soft }); }
  return f;
}
function pyramidFaces(n, r, hgt, soft) {
  const base = Array.from({ length: n }, (_, i) => { const a = i / n * 2 * Math.PI + (n === 4 ? Math.PI / 4 : 0); return [r * Math.cos(a), -hgt / 2, r * Math.sin(a)]; }), apex = [0, hgt / 2, 0];
  return [{ p: base, c: RGB[2] }].concat(base.map((p, i) => ({ p: [p, base[(i + 1) % n], apex], c: soft ? RGB[0] : RGB[[0, 1, 7, 3][i % 4]], soft })));
}
function boxFaces(w, hh, d) {
  const x = w / 2, y = hh / 2, z = d / 2, P3 = (a, b, c) => [a * x, b * y, c * z];
  return [[[-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1], 0], [[1, -1, -1], [-1, -1, -1], [-1, 1, -1], [1, 1, -1], 1], [[1, -1, 1], [1, -1, -1], [1, 1, -1], [1, 1, 1], 3], [[-1, -1, -1], [-1, -1, 1], [-1, 1, 1], [-1, 1, -1], 4], [[-1, 1, 1], [1, 1, 1], [1, 1, -1], [-1, 1, -1], 2], [[-1, -1, -1], [1, -1, -1], [1, -1, 1], [-1, -1, 1], 6]]
    .map(f => ({ p: f.slice(0, 4).map(v => P3(...v)), c: RGB[f[4]] }));
}
function sphereFaces() {
  const f = [], A = 10, B = 16, pt = (i, j) => { const t = i / A * Math.PI, p = j / B * 2 * Math.PI; return [Math.sin(t) * Math.cos(p), Math.cos(t), Math.sin(t) * Math.sin(p)]; };
  for (let i = 0; i < A; i++) for (let j = 0; j < B; j++) f.push({ p: i === 0 ? [pt(0, 0), pt(1, j + 1), pt(1, j)] : [pt(i, j), pt(i, j + 1), pt(i + 1, j + 1), pt(i + 1, j)], c: RGB[(j % 2) ? 7 : 6], soft: true });
  return f;
}
function cubeStack(grid) {                    // only the outer faces of a pile of unit cubes
  const D = grid.length, W = grid[0].length, H = Math.max(...grid.flat(), 1), has = (x, y, z) => z >= 0 && x >= 0 && z < D && x < W && y >= 0 && y < grid[z][x], f = [];
  const o = [W / 2, H / 2, D / 2];
  const dirs = [[[1, 0, 0], [[1, 0, 0], [1, 1, 0], [1, 1, 1], [1, 0, 1]], 3], [[-1, 0, 0], [[0, 0, 0], [0, 0, 1], [0, 1, 1], [0, 1, 0]], 4], [[0, 1, 0], [[0, 1, 0], [0, 1, 1], [1, 1, 1], [1, 1, 0]], 2], [[0, -1, 0], [[0, 0, 0], [1, 0, 0], [1, 0, 1], [0, 0, 1]], 6], [[0, 0, 1], [[0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1]], 0], [[0, 0, -1], [[0, 0, 0], [0, 1, 0], [1, 1, 0], [1, 0, 0]], 1]];
  for (let z = 0; z < D; z++) for (let x = 0; x < W; x++) for (let y = 0; y < grid[z][x]; y++)
    for (const [n, q, col] of dirs) if (!has(x + n[0], y + n[1], z + n[2])) f.push({ p: q.map(v => [v[0] + x - o[0], v[1] + y - o[1], v[2] + z - o[2]]), c: RGB[col] });
  return f;
}
function netFaces(t) {                        // cube net: t = 0 flat, t = 1 folded
  const a = t * Math.PI / 2, c = Math.cos(a), s = Math.sin(a), y = -0.5;
  const base = [[-.5, y, -.5], [.5, y, -.5], [.5, y, .5], [-.5, y, .5]];
  const front = [[-.5, y, .5], [.5, y, .5], [.5, y + s, .5 + c], [-.5, y + s, .5 + c]];
  const back = [[.5, y, -.5], [-.5, y, -.5], [-.5, y + s, -.5 - c], [.5, y + s, -.5 - c]];
  const right = [[.5, y, .5], [.5, y, -.5], [.5 + c, y + s, -.5], [.5 + c, y + s, .5]];
  const left = [[-.5, y, -.5], [-.5, y, .5], [-.5 - c, y + s, .5], [-.5 - c, y + s, -.5]];
  const c2 = Math.cos(2 * a), s2 = Math.sin(2 * a);    // lid turns relative to the back face
  const lid = [back[2], back[3], [back[3][0], back[3][1] + s2, back[3][2] - c2], [back[2][0], back[2][1] + s2, back[2][2] - c2]];
  return [base, front, back, right, left, lid].map((p, i) => ({ p, c: RGB[[6, 0, 3, 4, 1, 2][i]] }));
}
const SOLID_VIEW = {
  cube: [['Cube', '正方体'], () => boxFaces(2, 2, 2), '6 · 12 · 8'], cuboid: [['Cuboid', '长方体'], () => boxFaces(3, 1.8, 1.8), '6 · 12 · 8'],
  sqpyr: [['Square pyramid', '四棱锥'], () => pyramidFaces(4, 1.6, 2), '5 · 8 · 5'], tetra: [['Triangular pyramid', '三棱锥'], () => pyramidFaces(3, 1.5, 2), '4 · 6 · 4'],
  triprism: [['Triangular prism', '三棱柱'], () => prismFaces(3, 1.3, 2.4), '5 · 9 · 6'], pentprism: [['Pentagonal prism', '五棱柱'], () => prismFaces(5, 1.3, 2.2), '7 · 15 · 10'],
  hexprism: [['Hexagonal prism', '六棱柱'], () => prismFaces(6, 1.3, 2), '8 · 18 · 12'], cylinder: [['Cylinder', '圆柱'], () => prismFaces(28, 1.2, 2.4, true), ''],
  cone: [['Cone', '圆锥'], () => pyramidFaces(28, 1.3, 2.4, true), ''], sphere: [['Sphere', '球'], () => sphereFaces(), '']
};

/* ---------- labs ---------- */
const LAB = {
count(box) {
  let n = 0; const tray = h('div', { class: 'tray' }), bask = h('div', { class: 'drop basket', 'data-drop': 'b' }), out = note(), f = pick(FRUIT);
  const upd = () => { out.textContent = T([`In the basket: ${n}  •  ${Math.floor(n / 10)} ten(s) and ${n % 10} one(s)`, `篮子里：${n} 个  •  ${Math.floor(n / 10)} 个十和 ${n % 10} 个一`]); };
  const add = () => { if (n >= 30) return; n++; const it = draggable(h('span', { class: 'token' }, f[2]), () => { it.remove(); n--; upd(); }); bask.append(it); upd(); beep(400 + n * 20, 0.05); };
  const src = draggable(h('span', { class: 'token big' }, f[2]), add);
  tray.append(src, h('small', {}, T(['Drag (or tap) into the basket. Tap a fruit in the basket to take it out.', '把水果拖进（或点一下放进）篮子。点篮子里的水果可拿出来。'])));
  box.append(tray, bask, out); upd();
},
pv(box) {
  const c = [1, 2, 3], st = stage(), out = note(); const names = [['Hundreds', '百'], ['Tens', '十'], ['Ones', '个']];
  const upd = () => { st.innerHTML = P.blocks(c[0], c[1], c[2]); out.innerHTML = `<b class="bignum">${c[0] * 100 + c[1] * 10 + c[2]}</b> = ${c[0] * 100} + ${c[1] * 10} + ${c[2]}`; };
  const row = h('div', { class: 'row' }, names.map((nm, i) => h('div', { class: 'stepper' }, h('small', {}, T(nm)), btn('＋', () => { if (c[i] === 9) { if (i > 0 && c[i - 1] < 9) { c[i] = 0; c[i - 1]++; toast(T(['10 of these were traded for 1 bigger block!', '满十进一：10 个换成 1 个大的！'])); } } else c[i]++; upd(); }), btn('－', () => { if (c[i] > 0) c[i]--; upd(); }))));
  box.append(st, row, out); upd();
},
pairs(box) {
  const st = stage(), out = note(); let n = 7;
  const upd = () => { let s = ''; for (let i = 0; i < n; i++) { const x = 20 + Math.floor(i / 2) * 30, y = 20 + (i % 2) * 30; s += circ(x, y, 12, (i === n - 1 && n % 2) ? '#ff6b6b' : '#48dbfb', pop(i)); } st.innerHTML = svg(Math.max(160, 40 + Math.ceil(n / 2) * 30), 70, s); out.textContent = n % 2 ? T([`${n} is ODD: one has no partner.`, `${n} 是奇数：有一个落单。`]) : T([`${n} is EVEN: everyone has a partner.`, `${n} 是偶数：全部成对。`]); };
  box.append(slider(['Number', '数'], 1, 20, n, v => { n = v; upd(); }), st, out); upd();
},
numline(box) {
  let a = -3, j = 7; const st = stage(), out = note();
  const upd = () => { const b = a + j; st.innerHTML = P.numline(-15, 15, [[a, b, (j >= 0 ? '+' : '−') + Math.abs(j)]], [a, b]); out.textContent = `${a} ${j >= 0 ? '+' : '−'} ${Math.abs(j)} = ${b}`; };
  box.append(slider(['Start', '起点'], -7, 7, a, v => { a = v; upd(); }), slider(['Jump', '跳'], -8, 8, j, v => { j = v; upd(); }), st, out); upd();
},
skip(box) {
  let k = 3; const grid = h('div', { class: 'hgrid' }), out = note();
  const cells = Array.from({ length: 100 }, (_, i) => h('span', {}, i + 1)); grid.append(...cells);
  const upd = () => { cells.forEach((c, i) => c.className = (i + 1) % k === 0 ? 'on' : ''); out.textContent = T([`Counting in ${k}s: ${k}, ${2 * k}, ${3 * k}, ${4 * k}… Look for the pattern!`, `${k} 个 ${k} 个地数：${k}、${2 * k}、${3 * k}、${4 * k}……找一找图案！`]); };
  box.append(slider(['Skip count by', '每次数'], 2, 11, k, v => { k = v; upd(); }), grid, out); upd();
},
rounding(box) {
  let n = 47; const st = stage(), out = note();
  const upd = () => { const lo = Math.floor(n / 10) * 10, r = Math.floor((n + 5) / 10) * 10; st.innerHTML = P.numline(lo, lo + 10, [[n, r, '→']], [n]); out.textContent = T([`${n} rounds to ${r} (nearest ten).`, `${n} 四舍五入到十位是 ${r}。`]); };
  box.append(slider(['Number', '数'], 1, 99, n, v => { n = v; upd(); }), st, out); upd();
},
addsub(box) {
  let a = 8, b = 5, op = 1; const st = stage(), out = note();
  const upd = () => { const c = a + op * b; const t = Math.floor(b / 5); st.innerHTML = P.numline(0, 40, b <= 10 ? Array.from({ length: b }, (_, i) => [a + op * i, a + op * (i + 1), null]) : [[a, a + op * 10, '10'], [a + op * 10, c, String(b - 10)]], [a, c]); out.textContent = `${a} ${op > 0 ? '+' : '−'} ${b} = ${c}`; };
  const s1 = slider(['First number', '第一个数'], 0, 20, a, v => { a = v; if (op < 0 && b > a) { b = a; s2.set(b); } upd(); });
  const s2 = slider(['Second number', '第二个数'], 0, 20, b, v => { b = op < 0 ? Math.min(v, a) : v; s2.set(b); upd(); });
  box.append(h('div', { class: 'row' }, btn(T(['Add ＋', '加 ＋']), () => { op = 1; upd(); }), btn(T(['Take away －', '减 －']), () => { op = -1; if (b > a) { b = a; s2.set(b); } upd(); })), s1, s2, st, out); upd();
},
array(box) {
  let r = 3, c = 4; const st = stage(), out = note();
  const upd = () => { st.innerHTML = P.area(c, r, { w: c, h: r }); out.textContent = `${r} × ${c} = ${Array(r).fill(c).join(' + ')} = ${r * c}`; };
  box.append(slider(['Rows', '行'], 1, 10, r, v => { r = v; upd(); }), slider(['In each row', '每行'], 1, 12, c, v => { c = v; upd(); }), st, btn(T(['Turn it round', '转一转']), () => { [r, c] = [c, Math.min(r, 10)]; r = Math.min(r, 10); box.innerHTML = ''; LAB.array(box); }), out); upd();
},
tables(box) {
  const out = note(), tb = h('table', { class: 'times' }); let max = 9;
  const build = () => { tb.innerHTML = ''; tb.append(h('tr', {}, h('th', {}, '×'), Array.from({ length: max }, (_, i) => h('th', {}, i + 1))));
    for (let a = 1; a <= max; a++) tb.append(h('tr', {}, h('th', {}, a), Array.from({ length: max }, (_, i) => h('td', { onclick: () => sel(a, i + 1) }, a * (i + 1))))); };
  const sel = (a, b) => { [...tb.rows].forEach((row, i) => [...row.cells].forEach((cl, j) => cl.className = i === a && j === b ? 'hit' : (i === a && j <= b) || (j === b && i <= a) ? 'path' : ''));
    const CN = '零一二三四五六七八九'; const zhN = n => n < 10 ? CN[n] : n < 20 ? '十' + (n % 10 ? CN[n % 10] : '') : CN[Math.floor(n / 10)] + '十' + (n % 10 ? CN[n % 10] : '');
    const lo = Math.min(a, b), hi = Math.max(a, b);
    out.textContent = T([`${a} × ${b} = ${a * b}   (also ${b} × ${a} = ${a * b})`, `${a} × ${b} = ${a * b}${hi <= 9 ? '   口诀：' + CN[lo] + CN[hi] + (lo * hi < 10 ? '得' : '') + zhN(lo * hi) : ''}`]); say(out.textContent.split('(')[0]); };
  box.append(h('div', { class: 'row' }, btn('9 × 9  九九乘法表', () => { max = 9; build(); }), btn('12 × 12', () => { max = 12; build(); })), h('div', { class: 'scrollx' }, tb), out); build(); out.textContent = T(['Tap any answer to see its row and column.', '点任意一个积，看它对应的行和列。']);
},
share(box) {
  let total = 13, plates = 3, given = 0; const st = stage(), out = note();
  const upd = () => { const each = Math.floor(given / plates), extra = given % plates; let s = '';
    for (let i = 0; i < plates; i++) { const n = each + (i < extra ? 1 : 0), x = i * 80; s += `<ellipse cx="${x + 40}" cy="80" rx="36" ry="16" fill="#fff4d6" stroke="#f59f2a" stroke-width="2"/>`; for (let j = 0; j < n; j++) s += `<text x="${x + 24 + (j % 3) * 16}" y="${80 - Math.floor(j / 3) * 16}" font-size="15" text-anchor="middle">🍬</text>`; }
    st.innerHTML = `<p class="center">${'🍬'.repeat(total - given)}</p>` + svg(plates * 80, 110, s);
    out.textContent = given === total ? '' : T([`Sweets left to share: ${total - given}`, `还没分的糖：${total - given}`]);
    if (total - given < plates) out.textContent = `${total} ÷ ${plates} = ${Math.floor(total / plates)}${total % plates ? T([' remainder ', ' …… ']) + total % plates : ''}`; };
  const reset = () => { given = 0; upd(); };
  box.append(slider(['Sweets', '糖'], 4, 30, total, v => { total = v; reset(); }), slider(['Plates', '盘子'], 2, 6, plates, v => { plates = v; reset(); }), st,
    h('div', { class: 'row' }, btn(T(['Give one to each plate', '每盘发一颗']), () => { if (total - given >= plates) { given += plates; upd(); } }, 'primary'), btn(T(['Start again', '重来']), reset)), out); upd();
},
order(box) {
  const out = note(), ex = h('div', { class: 'exline' }); let items;
  const start = () => { items = [ri(2, 9), '+', ri(2, 9), '×', ri(2, 6), '−', ri(1, 3)]; out.textContent = T(['Tap the sign you should work out FIRST.', '点一点应该先算哪个符号。']); draw(); };
  const draw = () => { ex.innerHTML = ''; items.forEach((it, i) => ex.append(typeof it === 'number' ? h('span', {}, it) : btn(it, () => {
      const first = items.indexOf('×') >= 0 ? items.indexOf('×') : 1;
      if (i !== first) { out.textContent = T(['Not yet: × comes before + and −. Same level goes left to right.', '还不行：先乘除后加减，同级从左到右。']); beep(180, 0.2); return; }
      const a = items[i - 1], b = items[i + 1], v = it === '×' ? a * b : it === '+' ? a + b : a - b; items.splice(i - 1, 3, v); beep(600, 0.1); out.textContent = `${a} ${it} ${b} = ${v}`; draw(); }, 'op'))); };
  box.append(ex, out, btn(T(['New sum', '换一题']), start)); start();
},
pie(box) {
  let n = 4, k = 3; const st = stage(), out = note();
  const upd = () => { st.innerHTML = `<div class="row">${P.pie(n, k)}${P.bar(n, k)}</div>`; const g2 = gcd(k, n); out.textContent = `${k}/${n}${g2 > 1 && k ? ' = ' + k / g2 + '/' + n / g2 : ''}  = ${+(k / n).toFixed(3)} = ${+(k / n * 100).toFixed(1)}%`; };
  const sk = slider(['Coloured parts', '涂色份数'], 0, 12, k, v => { k = Math.min(v, n); sk.set(k); upd(); });
  box.append(slider(['Equal parts', '平均分成'], 1, 12, n, v => { n = v; if (k > n) { k = n; sk.set(k); } upd(); }), sk, st, out); upd();
},
wall(box) {
  const out = note(), wrap = h('div', { class: 'fwall' });
  const sel = v => { wrap.querySelectorAll('button').forEach(b => b.classList.toggle('on', +b.dataset.i * 1 <= Math.round(v * +b.dataset.n * 1e6) / 1e6)); };
  [1, 2, 3, 4, 5, 6, 8, 10, 12].forEach(n => wrap.append(h('div', {}, Array.from({ length: n }, (_, i) => h('button', { type: 'button', 'data-n': n, 'data-i': i + 1, onclick: () => { const v = (i + 1) / n; sel(v); const eq = [1, 2, 3, 4, 5, 6, 8, 10, 12].filter(d => Math.abs(v * d - Math.round(v * d)) < 1e-9).map(d => `${Math.round(v * d)}/${d}`); out.textContent = T(['Same amount: ', '一样大：']) + eq.join(' = '); } }, n === 1 ? '1' : '1/' + n)))));
  box.append(wrap, out); out.textContent = T(['Tap a piece. All the fractions of the same length are equivalent.', '点一块，长度相同的分数就是等值分数。']);
},
fracadd(box) {
  let a = 1, b = 2, c = 1, d = 3, same = false; const st = stage(), out = note();
  const upd = () => { const L = b * d / gcd(b, d), x = a * L / b, y = c * L / d; st.innerHTML = same ? P.bar(L, x, `${x}/${L}`) + P.bar(L, y, `${y}/${L}`, '#48dbfb') + `<p class="center bignum">${x + y}/${L}</p>` : P.bar(b, a, `${a}/${b}`) + P.bar(d, c, `${c}/${d}`, '#48dbfb');
    out.textContent = same ? `${a}/${b} + ${c}/${d} = ${x}/${L} + ${y}/${L} = ${x + y}/${L}` : T(['The pieces are different sizes. Press the button to cut both into the same size.', '两种分块大小不同。按按钮把它们切成一样大。']); };
  box.append(slider(['First: pieces in a whole', '第一条分成'], 2, 6, b, v => { b = v; a = 1; same = false; upd(); }), slider(['Second: pieces in a whole', '第二条分成'], 2, 6, d, v => { d = v; c = 1; same = false; upd(); }), st, btn(T(['Make the pieces the same size', '通分']), () => { same = true; upd(); }, 'primary'), out); upd();
},
grid100(box) {
  const g = h('div', { class: 'pgrid' }), out = note(); const on = new Set();
  const upd = () => { const n = on.size; out.textContent = `${n}/100 = ${(n / 100).toFixed(2)} = ${n}%`; };
  for (let i = 0; i < 100; i++) { const c = h('button', { type: 'button', 'aria-label': 'square ' + (i + 1), onclick: () => { on.has(i) ? on.delete(i) : on.add(i); c.classList.toggle('on'); upd(); } }); g.append(c); }
  const fill = n => { on.clear(); [...g.children].forEach((c, i) => { const col = i % 10, row = Math.floor(i / 10), k = col * 10 + row; c.classList.toggle('on', k < n); if (k < n) on.add(i); }); upd(); };
  box.append(g, h('div', { class: 'row' }, [['25%', 25], ['0.5', 50], ['3/4', 75], ['0.07', 7], [T(['Clear', '清空']), 0]].map(([l, n]) => btn(l, () => fill(n)))), out); upd();
},
mixer(box) {
  let r = 2, b = 3; const st = stage(), out = note();
  const upd = () => { const t = r + b, col = t ? `rgb(${Math.round(255 * r / t + 40 * b / t)},${Math.round(70 * r / t + 110 * b / t)},${Math.round(80 * r / t + 255 * b / t)})` : '#fff'; const g2 = gcd(r, b) || 1;
    st.innerHTML = svg(300, 120, Array.from({ length: r }, (_, i) => circ(16 + i * 22, 22, 9, '#ff4757', pop(i))).join('') + Array.from({ length: b }, (_, i) => circ(16 + i * 22, 46, 9, '#3867ff', pop(i))).join('') + rect(100, 66, 100, 46, col, 'rx="14" stroke="#243056" stroke-width="3"'));
    out.textContent = T([`Red : blue = ${r} : ${b} = ${r / g2} : ${b / g2}. Same simplest ratio → same colour.`, `红 : 蓝 = ${r} : ${b} = ${r / g2} : ${b / g2}。最简比相同，颜色就相同。`]); };
  const s1 = slider(['Red drops', '红色滴数'], 0, 12, r, v => { r = v; upd(); }), s2 = slider(['Blue drops', '蓝色滴数'], 0, 12, b, v => { b = v; upd(); });
  box.append(s1, s2, btn(T(['Double the recipe', '配方加倍']), () => { if (r <= 6 && b <= 6) { r *= 2; b *= 2; s1.set(r); s2.set(b); upd(); } }), st, out); upd();
},
coins(box) {
  let got = [], target = ri(3, 30) * 10 + (rand() < 0.5 ? 100 : 0); const tray = h('div', { class: 'tray' }), purse = h('div', { class: 'drop basket', 'data-drop': 'p' }), out = note();
  const upd = () => { const t = got.reduce((a, b) => a + b, 0); out.textContent = T([`Make ${rm(target)}. In the purse: ${rm(t)}`, `凑出 ${rm(target)}。钱包里：${rm(t)}`]) + (t === target ? ' ✅ 🎉' : t > target ? T(['  (too much!)', '（太多了！）']) : ''); if (t === target) beep(880, 0.2); };
  const add = v => { got.push(v); const el = draggable(h('span', { class: 'cash', html: money(v) }), () => { el.remove(); got.splice(got.indexOf(v), 1); upd(); }); purse.append(el); upd(); };
  [5, 10, 20, 50, 100, 500, 1000].forEach(v => tray.append(draggable(h('span', { class: 'cash', html: money(v), 'aria-label': rm(v) }), () => add(v))));
  box.append(tray, purse, out, btn(T(['New target', '换个目标']), () => { box.innerHTML = ''; LAB.coins(box); })); upd();
},
shop(box) {
  const goods = [['🍎', 80], ['🥛', 250], ['🍞', 320], ['✏️', 150], ['📘', 690], ['⚽', 1890], ['🧸', 2450]]; let cart = [], paid = 0;
  const shelf = h('div', { class: 'tray' }), out = h('div', { class: 'receipt' });
  const upd = () => { const tot = cart.reduce((a, g2) => a + g2[1], 0); out.innerHTML = `<b>${T(['Receipt', '收据'])}</b><br>${cart.map(g2 => g2[0] + ' ' + rm(g2[1])).join('<br>') || T(['(tap items to buy)', '（点商品购买）'])}<hr>${T(['Total', '总计'])}: <b>${rm(tot)}</b><br>${T(['Paid', '已付'])}: ${rm(paid)}<br>` + (paid ? (paid >= tot ? `${T(['Change', '找回'])}: <b>${rm(paid - tot)}</b>` : `${T(['Still need', '还差'])}: <b>${rm(tot - paid)}</b>`) : ''); };
  goods.forEach(g2 => shelf.append(h('button', { type: 'button', class: 'good', onclick: () => { if (cart.length < 8) cart.push(g2); upd(); beep(500, 0.05); } }, h('span', {}, g2[0]), h('small', {}, rm(g2[1])))));
  box.append(shelf, out, h('div', { class: 'row' }, [500, 1000, 5000].map(v => btn(T(['Pay ', '付 ']) + 'RM' + v / 100, () => { paid += v; upd(); })), btn(T(['Clear', '清空']), () => { cart = []; paid = 0; upd(); }))); upd();
},
savings(box) {
  let w = 5, goal = 60, spend = 0; const st = stage(), out = note();
  const upd = () => { const save = w - spend, weeks = save > 0 ? Math.ceil(goal / save) : 0; const show = Math.min(weeks, 12);
    st.innerHTML = save > 0 ? P.bars(Array.from({ length: show }, (_, i) => Math.min(goal, save * Math.ceil((i + 1) * weeks / show))), Array.from({ length: show }, (_, i) => same2('w' + Math.ceil((i + 1) * weeks / show))), { max: goal }) : '<p class="center bignum">🫙</p>';
    out.textContent = save > 0 ? T([`Save RM${save} a week → RM${goal} after ${weeks} week(s).`, `每周存 RM${save} → ${weeks} 周后存到 RM${goal}。`]) : T(['Spending everything means saving nothing!', '全部花光就存不到钱！']); };
  const same2 = s => [s, s];
  const s2 = slider(['Spend each week (RM)', '每周花费 (RM)'], 0, 20, spend, v => { spend = Math.min(v, w); s2.set(spend); upd(); });
  box.append(slider(['Pocket money each week (RM)', '每周零用钱 (RM)'], 1, 20, w, v => { w = v; if (spend > w) { spend = w; s2.set(w); } upd(); }), s2, slider(['Goal (RM)', '目标 (RM)'], 10, 200, goal, v => { goal = v; upd(); }, 10), st, out); upd();
},
discount(box) {
  let p = 80, d = 25; const st = stage(), out = note();
  const upd = () => { const save = p * d / 100; st.innerHTML = svg(320, 70, rect(10, 10, 300, 34, '#e6e9f5', 'rx="8"') + rect(10, 10, 300 * (100 - d) / 100, 34, '#1dd1a1', 'rx="8"') + txt(160, 62, T([`pay ${100 - d}% · save ${d}%`, `付 ${100 - d}% · 省 ${d}%`]), 14)); out.textContent = T([`RM${p} − RM${save.toFixed(2)} = pay RM${(p - save).toFixed(2)}`, `RM${p} − RM${save.toFixed(2)} = 实付 RM${(p - save).toFixed(2)}`]); };
  box.append(slider(['Price (RM)', '原价 (RM)'], 10, 200, p, v => { p = v; upd(); }, 5), slider(['Discount %', '折扣 %'], 0, 90, d, v => { d = v; upd(); }, 5), st, out); upd();
},
clock(box) {
  let mins = 9 * 60 + 15; const st = stage(), out = note(); let dragging = false;
  const upd = () => { const hh = Math.floor(mins / 60) % 24, m = mins % 60; st.innerHTML = P.clock(hh, m, 'pic clockfig'); const h12 = hh % 12 || 12;
    out.textContent = `${pad(hh)}:${pad(m)}  =  ${h12}:${pad(m)} ${hh < 12 ? 'a.m.' : 'p.m.'}  ${T(['', hh < 12 ? '上午' : '下午'])}  ${m === 0 ? T(["o'clock", '整']) : m === 30 ? T(['half past', '半']) : m === 15 ? T(['quarter past', '一刻']) : m === 45 ? T(['quarter to', '三刻']) : ''}`; };
  const drag = e => { const r = st.firstChild.getBoundingClientRect(), a = (Math.atan2(e.clientX - r.left - r.width / 2, -(e.clientY - r.top - r.height / 2)) * 180 / Math.PI + 360) % 360, m = Math.round(a / 6) % 60, old = mins % 60; let base = mins - old; if (old > 45 && m < 15) base += 60; if (old < 15 && m > 45) base -= 60; mins = (base + m + 1440) % 1440; upd(); };
  st.style.touchAction = 'none'; st.addEventListener('pointerdown', e => { dragging = true; try { st.setPointerCapture(e.pointerId); } catch (x) { /* ok */ } drag(e); }); st.addEventListener('pointermove', e => dragging && drag(e)); st.addEventListener('pointerup', () => dragging = false); st.addEventListener('pointercancel', () => dragging = false);
  box.append(h('small', {}, T(['Drag the long hand round the clock.', '拖着长针转一转。'])), st, h('div', { class: 'row' }, [[-60, '−1h'], [-5, '−5m'], [5, '+5m'], [60, '+1h']].map(([d, l]) => btn(l, () => { mins = (mins + d + 1440) % 1440; upd(); }))), out); upd();
},
calendar(box) {
  const now = new Date(); let y = now.getFullYear(), m = now.getMonth(), a = null, b = null; const g = h('div', { class: 'cal' }), head = h('b'), out = note();
  const upd = () => { g.innerHTML = ''; head.textContent = T([`${MONTHS[m][0]} ${y}`, `${y}年${m + 1}月`]); (LANG.i ? '日一二三四五六' : 'SMTWTFS').split('').forEach(x => g.append(h('small', {}, x)));
    for (let i = 0; i < new Date(y, m, 1).getDay(); i++) g.append(h('span'));
    const n = new Date(y, m + 1, 0).getDate();
    for (let d = 1; d <= n; d++) { const t = Date.UTC(y, m, d); g.append(h('button', { type: 'button', class: t === a || t === b ? 'on' : a != null && b != null && t > Math.min(a, b) && t < Math.max(a, b) ? 'mid' : '', onclick: () => { if (a == null || b != null) { a = t; b = null; } else b = t; upd(); } }, d)); }
    out.textContent = a != null && b != null ? T([`${Math.abs(b - a) / 864e5} days apart = ${Math.floor(Math.abs(b - a) / 6048e5)} week(s) and ${Math.abs(b - a) / 864e5 % 7} day(s)`, `相隔 ${Math.abs(b - a) / 864e5} 天 = ${Math.floor(Math.abs(b - a) / 6048e5)} 周零 ${Math.abs(b - a) / 864e5 % 7} 天`]) : T(['Tap two dates to count the days between them.', '点两个日期，数一数相隔几天。']); };
  const mv = d => { m += d; if (m < 0) { m = 11; y--; } if (m > 11) { m = 0; y++; } upd(); };
  box.append(h('div', { class: 'row between' }, btn('◀', () => mv(-1)), head, btn('▶', () => mv(1))), g, out); upd();
},
duration(box) {
  let s = 14 * 60 + 40, d = 85; const st = stage(), out = note();
  const upd = () => { const e = s + d, nh = Math.ceil((s + 1) / 60) * 60; const jumps = e <= nh ? [[0, d, d + 'm']] : [[0, nh - s, (nh - s) + 'm'], [nh - s, d, (e - nh >= 60 ? Math.floor((e - nh) / 60) + 'h ' : '') + (e - nh) % 60 + 'm']]; st.innerHTML = P.numline(0, Math.max(60, Math.ceil(d / 10) * 10), jumps); out.textContent = `${ord(toT(s))} + ${Math.floor(d / 60)}h ${d % 60}min = ${ord(toT(e))}`; };
  box.append(slider(['Start', '开始'], 360, 1200, s, v => { s = v; upd(); }, 5, v => ord(toT(v))), slider(['Minutes', '分钟'], 5, 240, d, v => { d = v; upd(); }, 5), st, out); upd();
},
timetable(box) {
  const out = note(), stops = [['Home', '家'], ['School', '学校'], ['Market', '市场'], ['Park', '公园']], rows = [0, 1, 2].map(k => stops.map((_, i) => 7 * 60 + 10 + k * 35 + i * 12 + (i > 1 ? 3 : 0))); let sel = [];
  const tb = h('table', { class: 'tt' }, h('tr', {}, h('th', {}, T(['Stop', '站'])), ['A', 'B', 'C'].map(x => h('th', {}, x))), stops.map((s, i) => h('tr', {}, h('th', {}, T(s)), rows.map((r, k) => h('td', {}, btn(ord(toT(r[i])), e => { if (sel.length === 2) sel = []; sel.push(r[i]); tb.querySelectorAll('button').forEach(b => b.classList.remove('primary')); e.currentTarget.classList.add('primary'); out.textContent = sel.length === 2 ? T([`${ord(toT(sel[0]))} → ${ord(toT(sel[1]))}: ${Math.abs(sel[1] - sel[0])} minutes`, `${ord(toT(sel[0]))} → ${ord(toT(sel[1]))}：${Math.abs(sel[1] - sel[0])} 分钟`]) : T(['Now tap a second time.', '再点另一个时间。']); }, 'tiny'))))));
  box.append(h('div', { class: 'scrollx' }, tb), out); out.textContent = T(['Tap two times to find how long between them.', '点两个时间，算出相隔多久。']);
},
ruler(box) {
  let s = 1, len = 6; const st = stage(), out = note();
  const upd = () => { let f = rect(14 + s * 24, 14, len * 24, 22, '#ff9f43', 'rx="10"') + rect(6, 44, 304, 30, '#ffe9a8', 'stroke="#b98900"'); for (let i = 0; i <= 12; i++) { f += line(14 + i * 24, 44, 14 + i * 24, 56, '#243056', 1.5) + txt(14 + i * 24, 70, i, 10); if (i < 12) for (let j = 1; j < 10; j++) f += line(14 + i * 24 + j * 2.4, 44, 14 + i * 24 + j * 2.4, j === 5 ? 52 : 49, '#243056', 0.6); } st.innerHTML = svg(320, 80, f); out.textContent = `${s + len} − ${s} = ${len} cm = ${len * 10} mm`; };
  box.append(slider(['Slide the stick', '移动小棒'], 0, 6, s, v => { s = v; upd(); }), slider(['Stick length', '小棒长度'], 1, 6, len, v => { len = v; upd(); }), st, out); upd();
},
scale(box) {
  const left = 750; let right = []; const st = stage(), tray = h('div', { class: 'tray' }), pan = h('div', { class: 'drop basket', 'data-drop': 's' }), out = note();
  const upd = () => { const t = right.reduce((a, b) => a + b, 0), tilt = Math.max(-14, Math.min(14, (t - left) / 40));
    st.innerHTML = svg(300, 130, poly([[150, 50], [130, 122], [170, 122]], '#9aa4c7') + `<g transform="rotate(${tilt} 150 50)">${line(50, 50, 250, 50, '#243056', 7)}<text x="55" y="46" font-size="34" text-anchor="middle">🍉</text>${rect(225, 22, 50, 26, '#5f8dff', 'rx="6"')}${txt(250, 40, t + ' g', 11, '#fff')}</g>`);
    out.textContent = t === left ? T([`Balanced! The melon is 750 g = 0.75 kg 🎉`, `平衡了！西瓜重 750 克 = 0.75 千克 🎉`]) : T([`Weights: ${t} g. ${t < left ? 'Add more.' : 'Too heavy!'}`, `砝码：${t} 克。${t < left ? '再加一点。' : '太重了！'}`]); };
  [500, 200, 100, 50].forEach(w => tray.append(draggable(h('span', { class: 'weight' }, w + ' g'), () => { right.push(w); const el = draggable(h('span', { class: 'weight' }, w + ' g'), () => { el.remove(); right.splice(right.indexOf(w), 1); upd(); }); pan.append(el); upd(); })));
  box.append(st, tray, pan, out); upd();
},
jug(box) {
  let v = 600, cup = 200; const st = stage(), out = note();
  const upd = () => { let f = rect(70, 10, 90, 160, '#fff', 'stroke="#243056" stroke-width="4" rx="8"') + rect(73, 170 - v * 0.079, 84, Math.max(0, v * 0.079 - 3), '#48dbfb'); for (let i = 250; i <= 2000; i += 250) f += line(70, 170 - i * 0.079, 84, 170 - i * 0.079, '#243056', 2) + txt(186, 174 - i * 0.079, i, 9);
    const n = Math.floor(v / cup); for (let i = 0; i < Math.min(n, 10); i++) f += `<text x="${208 + (i % 4) * 24}" y="${40 + Math.floor(i / 4) * 28}" font-size="22">🥛</text>`; st.innerHTML = svg(310, 180, f); out.textContent = T([`${v} ml = ${v / 1000} L = ${n} cup(s) of ${cup} ml, ${v % cup} ml left`, `${v} 毫升 = ${v / 1000} 升 = ${n} 杯 ${cup} 毫升，余 ${v % cup} 毫升`]); };
  box.append(slider(['Water (ml)', '水 (毫升)'], 0, 2000, v, x => { v = x; upd(); }, 50), slider(['Cup size (ml)', '杯子 (毫升)'], 100, 500, cup, x => { cup = x; upd(); }, 50), st, out); upd();
},
thermo(box) {
  let c = 25; const st = stage(), out = note();
  const upd = () => { let f = rect(95, 10, 22, 170, '#fff', 'stroke="#243056" stroke-width="3" rx="11"') + circ(106, 192, 20, '#ff6b6b', 'stroke="#243056" stroke-width="3"') + rect(101, 140 - c * 1.2, 10, 40 + c * 1.2 + 8, '#ff6b6b'); for (let i = -20; i <= 100; i += 20) f += line(117, 140 - i * 1.2, 126, 140 - i * 1.2, '#243056', 2) + txt(146, 144 - i * 1.2, i, 10); f += `<text x="45" y="100" font-size="40" text-anchor="middle">${c <= 0 ? '🧊' : c < 20 ? '🧥' : c < 36 ? '☀️' : c < 80 ? '🛁' : '♨️'}</text>`; st.innerHTML = svg(200, 220, f); out.textContent = `${c} °C = ${+(c * 9 / 5 + 32).toFixed(1)} °F`; };
  box.append(slider(['Temperature °C', '温度 °C'], -20, 100, c, v => { c = v; upd(); }), st, out); upd();
},
converter(box) { box.append(unitConverter()); },
polygon(box) {
  let n = 5; const st = stage(), out = note();
  const upd = () => { st.innerHTML = P.shape(n, PAL[n % 8]).replace('pic small', 'pic mid'); const nm = POLY[n] || (n === 9 ? ['nonagon', '九边形'] : n === 10 ? ['decagon', '十边形'] : [`${n}-gon`, `${n} 边形`]); out.textContent = T([`${nm[0]}: ${n} sides, ${n} corners, inside angles add to ${(n - 2) * 180}°`, `${nm[1]}：${n} 条边、${n} 个角，内角和 ${(n - 2) * 180}°`]); };
  box.append(slider(['Sides', '边数'], 3, 12, n, v => { n = v; upd(); }), st, out); upd();
},
solids(box, start) {
  let id = start || 'cube'; const holder = h('div'), out = note(); let v;
  const info = () => { const s = SOLID_VIEW[id]; out.textContent = T(s[0]) + (s[2] ? T([`  ·  faces · edges · vertices = ${s[2]}`, `  ·  面 · 棱 · 顶点 = ${s[2]}`]) : T(['  ·  has a curved surface', '  ·  有曲面'])); };
  const faces = () => SOLID_VIEW[id][1]();
  box.append(h('div', { class: 'row wrap' }, Object.entries(SOLID_VIEW).map(([k, s]) => btn(T(s[0]), () => { id = k; v.redraw(); info(); }, 'tiny'))), holder, out, h('small', {}, T(['Drag the model to turn it.', '用手指拖动模型转一转。'])));
  v = view3d(holder, faces); info();
},
cubes3d(box) {
  let l = 4, w = 3, hh = 2; const holder = h('div'), out = note(); let v;
  const upd = () => { v.redraw(); out.textContent = T([`Volume = ${l} × ${w} × ${hh} = ${l * w * hh} unit cubes. Surface area = ${2 * (l * w + l * hh + w * hh)} unit squares.`, `体积 = ${l} × ${w} × ${hh} = ${l * w * hh} 个单位立方体。表面积 = ${2 * (l * w + l * hh + w * hh)} 个单位正方形。`]); };
  box.append(slider(['Length', '长'], 1, 6, l, x => { l = x; upd(); }), slider(['Width', '宽'], 1, 6, w, x => { w = x; upd(); }), slider(['Height', '高'], 1, 6, hh, x => { hh = x; upd(); }), holder, out);
  v = view3d(holder, () => cubeStack(Array.from({ length: w }, () => Array(l).fill(hh)))); upd();
},
net(box) {
  let t = 0; const holder = h('div'); let v, timer;
  const s = slider(['Fold', '折叠'], 0, 100, 0, x => { t = x / 100; v.redraw(); }, 1, x => x + '%');
  box.append(s, holder, btn(T(['▶ Fold it up', '▶ 自动折叠']), () => { clearInterval(timer); let x = 0; timer = setInterval(() => { x += 2; t = x / 100; s.set(x); v.redraw(); if (x >= 100 || !holder.isConnected) clearInterval(timer); }, 40); }, 'primary'), h('p', {}, T(['Six squares become one cube. Surface area = 6 × side × side.', '6 个正方形折成 1 个正方体。表面积 = 6 × 棱长 × 棱长。'])));
  v = view3d(holder, () => netFaces(t), { spin: false, pitch: 0.75 });
},
mirror(box) {
  const N = 8, g = h('div', { class: 'mgrid' }), out = note(), on = new Set(); let diag = false;
  const cells = []; const paint = () => cells.forEach((c, i) => c.className = (on.has(i) ? 'on' : '') + (i % N === N / 2 - 1 ? ' axis' : ''));
  for (let i = 0; i < N * N; i++) { const c = h('button', { type: 'button', 'aria-label': 'cell', onclick: () => { const x = i % N, y = Math.floor(i / N), j = y * N + (N - 1 - x); if (on.has(i)) { on.delete(i); on.delete(j); } else { on.add(i); on.add(j); } paint(); beep(500, 0.04); } }); cells.push(c); g.append(c); }
  box.append(h('small', {}, T(['Paint on one side; the mirror paints the other.', '在一边涂色，镜子会在另一边涂出对称图形。'])), g, btn(T(['Clear', '清空']), () => { on.clear(); paint(); })); paint();
},
angle(box) {
  let a = 50; const st = stage(), out = note(); let drag = false;
  const upd = () => { st.innerHTML = P.angle(a, true).replace(`viewBox="0 0 300 ${a > 180 ? 240 : 134}"`, 'viewBox="0 0 300 240"'); out.textContent = T([`${a}° — ${a < 90 ? 'acute' : a === 90 ? 'right angle' : a < 180 ? 'obtuse' : a === 180 ? 'straight angle' : a < 360 ? 'reflex' : 'full turn'}`, `${a}° —— ${a < 90 ? '锐角' : a === 90 ? '直角' : a < 180 ? '钝角' : a === 180 ? '平角' : a < 360 ? '优角' : '周角'}`]); };
  const s = slider(['Angle', '角度'], 5, 355, a, v => { a = v; upd(); }, 5);
  const move = e => { const r = st.firstChild.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * 300 - 150, y = 120 - (e.clientY - r.top) / r.height * 240; a = Math.max(5, Math.min(355, Math.round(((Math.atan2(y, x) * 180 / Math.PI + 360) % 360) / 5) * 5)); s.set(a); upd(); };
  st.style.touchAction = 'none'; st.addEventListener('pointerdown', e => { drag = true; try { st.setPointerCapture(e.pointerId); } catch (x) { /* ok */ } move(e); }); st.addEventListener('pointermove', e => drag && move(e)); st.addEventListener('pointerup', () => drag = false); st.addEventListener('pointercancel', () => drag = false);
  box.append(s, st, out); upd();
},
geoboard(box) {
  const W = 8, H = 6, on = new Set([9, 10, 11, 17, 18]), g = h('div', { class: 'ggrid' }), out = note();
  const upd = () => { let per = 0; on.forEach(i => { const x = i % W, y = Math.floor(i / W); [[x - 1, y], [x + 1, y], [x, y - 1], [x, y + 1]].forEach(([a, b]) => { if (a < 0 || b < 0 || a >= W || b >= H || !on.has(b * W + a)) per++; }); }); [...g.children].forEach((c, i) => c.className = on.has(i) ? 'on' : ''); out.textContent = T([`Area = ${on.size} squares   ·   Perimeter = ${per} units`, `面积 = ${on.size} 个方格   ·   周长 = ${per} 个单位`]); };
  for (let i = 0; i < W * H; i++) g.append(h('button', { type: 'button', 'aria-label': 'cell', onclick: () => { on.has(i) ? on.delete(i) : on.add(i); upd(); } }));
  box.append(h('small', {}, T(['Challenge: can you make area 6 with a perimeter of 10?', '挑战：你能拼出面积 6、周长 10 的图形吗？'])), g, out, btn(T(['Clear', '清空']), () => { on.clear(); upd(); })); upd();
},
bars(box) {
  const names = [['🍎', '🍎'], ['🍌', '🍌'], ['🥭', '🥭'], ['🍊', '🍊']], v = [5, 3, 8, 4], st = stage(), out = note();
  const upd = () => { st.innerHTML = P.bars(v, names, { max: 10 }); const tot = v.reduce((a, b) => a + b, 0); out.textContent = T([`Total ${tot} · most ${Math.max(...v)} · least ${Math.min(...v)}`, `总数 ${tot} · 最多 ${Math.max(...v)} · 最少 ${Math.min(...v)}`]); };
  box.append(h('div', {}, names.map((n, i) => slider(n, 0, 10, v[i], x => { v[i] = x; upd(); }))), st, out); upd();
},
piemaker(box) {
  const names = [['Walk', '步行'], ['Bus', '巴士'], ['Car', '汽车'], ['Bicycle', '脚车']], v = [4, 3, 2, 1], st = stage(), out = note();
  const upd = () => { const tot = v.reduce((a, b) => a + b, 0) || 1; let a = -Math.PI / 2, s = ''; v.forEach((x, i) => { if (!x) return; const b = a + x / tot * 2 * Math.PI; s += x === tot ? circ(80, 80, 70, PAL[i * 2]) : `<path d="M80 80L${80 + 70 * Math.cos(a)} ${80 + 70 * Math.sin(a)}A70 70 0 ${b - a > Math.PI ? 1 : 0} 1 ${80 + 70 * Math.cos(b)} ${80 + 70 * Math.sin(b)}Z" fill="${PAL[i * 2]}" stroke="#fff" stroke-width="2"/>`; a = b; }); st.innerHTML = svg(160, 160, s, 'pic mid'); out.innerHTML = names.map((n, i) => `<span class="key" style="--c:${PAL[i * 2]}">${T(n)} ${v[i]} = ${Math.round(v[i] / tot * 100)}%</span>`).join(' '); };
  box.append(h('div', {}, names.map((n, i) => slider(n, 0, 12, v[i], x => { v[i] = x; upd(); }))), st, out); upd();
},
leveller(box) {
  let t = [7, 2, 5, 2]; const g = h('div', { class: 'towers' }), out = note(); let from = null;
  const upd = () => { g.innerHTML = ''; const sum = t.reduce((a, b) => a + b, 0); t.forEach((n, i) => g.append(h('button', { type: 'button', class: from === i ? 'sel' : '', 'aria-label': 'tower ' + n, onclick: () => { if (from == null) { if (t[i]) from = i; } else { if (from !== i) { t[from]--; t[i]++; beep(500, 0.05); } from = null; } upd(); } }, Array.from({ length: n }, () => h('i')), h('b', {}, n))));
    const level = Math.max(...t) - Math.min(...t) === 0; out.textContent = level ? T([`All level at ${t[0]}: that is the mean! (${sum} ÷ ${t.length})`, `都一样高：${t[0]}，这就是平均数！（${sum} ÷ ${t.length}）`]) : T(['Tap a tall tower, then a short one, to move one block.', '先点高的塔，再点矮的塔，搬一块过去。']); };
  box.append(g, out, btn(T(['New towers', '换一组']), () => { const mean = ri(3, 6); t = [mean + 2, mean - 2, mean + 1, mean - 1]; from = null; t = shuffle(t); upd(); })); upd();
},
chance(box) {
  let mode = 'die', counts = {}, n = 0; const st = stage(), out = note(), face = h('div', { class: 'bigface' }, '🎲');
  const keys = () => mode === 'die' ? ['1', '2', '3', '4', '5', '6'] : mode === 'coin' ? ['H', 'T'] : ['🔴', '🔵', '🟡'];
  const one = () => mode === 'die' ? String(1 + Math.floor(Math.random() * 6)) : mode === 'coin' ? (Math.random() < 0.5 ? 'H' : 'T') : (() => { const x = Math.random(); return x < 0.5 ? '🔴' : x < 0.8 ? '🔵' : '🟡'; })();
  const upd = last => { const k = keys(); face.textContent = last || (mode === 'die' ? '🎲' : mode === 'coin' ? '🪙' : '🎡'); st.innerHTML = P.bars(k.map(x => counts[x] || 0), k.map(x => [x, x])); out.textContent = T([`${n} tries. ${mode === 'die' ? 'Each face has chance 1/6.' : mode === 'coin' ? 'Heads and tails each 1/2.' : 'Spinner: red 1/2, blue 3/10, yellow 1/5.'} More tries → closer to the chance.`, `试了 ${n} 次。${mode === 'die' ? '每一面的可能性是 1/6。' : mode === 'coin' ? '正反面各 1/2。' : '转盘：红 1/2、蓝 3/10、黄 1/5。'}次数越多，越接近理论值。`]); };
  const run = k => { let last; for (let i = 0; i < k; i++) { last = one(); counts[last] = (counts[last] || 0) + 1; n++; } beep(300 + Math.random() * 300, 0.05); upd(last); };
  const setm = m => { mode = m; counts = {}; n = 0; upd(); };
  box.append(h('div', { class: 'row' }, btn(T(['Die', '骰子']), () => setm('die')), btn(T(['Coin', '硬币']), () => setm('coin')), btn(T(['Spinner', '转盘']), () => setm('spin'))), face, h('div', { class: 'row' }, btn('×1', () => run(1), 'primary'), btn('×10', () => run(10)), btn('×100', () => run(100))), st, out); upd();
},
tiles(box) {
  let a = 3, b = 1, n = 3; const st = stage(), out = note();
  const upd = () => { let s = '', x = 6; for (let k = 1; k <= n; k++) { const tot = a * k + b; for (let i = 0; i < tot; i++) s += rect(x + (i < b ? 0 : Math.floor((i - b) / a) * 14 + (b ? 16 : 0)), i < b ? 90 - i * 14 : 90 - ((i - b) % a) * 14, 12, 12, i < b ? '#ff6b6b' : PAL[k % 7 + 1], 'rx="2"'); const w = k * 14 + (b ? 16 : 0); s += txt(x + w / 2 - 1, 120, tot, 12); x += w + 16; } st.innerHTML = svg(Math.max(x, 200), 126, s); out.textContent = T([`Picture n has ${a} × n + ${b} tiles. Picture 100 has ${a * 100 + b}.`, `第 n 幅有 ${a} × n + ${b} 块。第 100 幅有 ${a * 100 + b} 块。`]); };
  box.append(slider(['Added each time', '每次增加'], 1, 6, a, v => { a = v; upd(); }), slider(['Starting extra', '固定部分'], 0, 5, b, v => { b = v; upd(); }), slider(['Pictures', '图的数量'], 1, 5, n, v => { n = v; upd(); }), h('div', { class: 'scrollx' }, st), out); upd();
},
equation(box) {
  let x = ri(2, 6), a = 2, b = ri(1, 6), L, R, B; const st = stage(), out = note();
  const reset = () => { x = ri(2, 6); a = ri(2, 3); b = ri(1, 6); L = { x: a, u: b }; R = { x: 0, u: a * x + b }; upd(); };
  const pan = (p, ox) => { let s = ''; for (let i = 0; i < p.x; i++) s += rect(ox + i * 30, 46, 26, 26, '#a55eea', 'rx="5"') + txt(ox + 13 + i * 30, 65, 'x', 16, '#fff'); for (let i = 0; i < p.u; i++) s += circ(ox + 6 + (i % 10) * 13, 86 + Math.floor(i / 10) * 13, 5.5, '#ff9f43'); return s; };
  const upd = () => { st.innerHTML = svg(320, 130, pan(L, 10) + pan(R, 180) + line(8, 120, 150, 120, '#243056', 6) + line(170, 120, 312, 120, '#243056', 6) + txt(160, 80, '=', 28));
    out.textContent = `${L.x === 1 ? '' : L.x}x${L.u ? ' + ' + L.u : ''} = ${R.u}` + (L.x === 1 && !L.u ? '  🎉' : ''); };
  box.append(st, out, h('div', { class: 'row' }, btn(T(['Take 1 from BOTH sides', '两边各拿走 1']), () => { if (L.u > 0) { L.u--; R.u--; upd(); } else toast(T(['No loose ones left on the x side.', 'x 那边没有零散的了。'])); }, 'primary'), btn(T(['Split BOTH into equal groups', '两边平均分组']), () => { if (L.u) toast(T(['Remove the loose ones first.', '先把零散的拿掉。'])); else if (L.x > 1) { R.u /= L.x; L.x = 1; upd(); beep(880, 0.2); } }), btn(T(['New', '换一题']), reset))); reset();
},
machine(box) {
  let a = ri(2, 6), b = ri(1, 9), hidden = true; const out = note(), tb = h('table', { class: 'tt' }); let x = 1;
  const head = () => h('tr', {}, h('th', {}, T(['In', '输入'])), h('th', {}, T(['Out', '输出'])));
  const reset = () => { a = ri(2, 6); b = ri(1, 9); hidden = true; x = 1; tb.innerHTML = ''; tb.append(head()); out.textContent = T(['Feed numbers in and guess the secret rule.', '输入数字，猜出秘密规则。']); };
  box.append(h('div', { class: 'machine' }, '⚙️ ❓ ⚙️'), slider(['Put in', '输入'], 0, 12, x, v => x = v), h('div', { class: 'row' }, btn(T(['Run', '运行']), () => { tb.append(h('tr', {}, h('td', {}, x), h('td', {}, a * x + b))); beep(400 + x * 40, 0.1); }, 'primary'), btn(T(['Show the rule', '揭晓规则']), () => out.textContent = T([`Rule: × ${a}, then + ${b}`, `规则：× ${a}，再 + ${b}`])), btn(T(['New machine', '新机器']), reset)), tb, out); reset();
},
sequence(box) {
  const kinds = { add: [['+3', '+3'], i => 2 + 3 * i], sq: [['Squares', '平方数'], i => (i + 1) ** 2], tri: [['Triangles', '三角形数'], i => (i + 1) * (i + 2) / 2], fib: [['Fibonacci', '斐波那契'], i => { let a = 1, b = 1; for (let k = 0; k < i; k++) [a, b] = [b, a + b]; return a; }], dbl: [['Doubling', '翻倍'], i => 2 ** i] };
  const st = stage(), out = note();
  const show = k => { const s = Array.from({ length: 7 }, (_, i) => kinds[k][1](i)), d = s.slice(1).map((v, i) => v - s[i]); let g = ''; s.forEach((v, i) => g += circ(22 + i * 46, 30, 19, PAL[i], pop(i, 0.2)) + txt(22 + i * 46, 35, v, 14, '#243056')); d.forEach((v, i) => g += txt(45 + i * 46, 70, '+' + v, 13, '#c2360a', pop(i + 7, 0.2))); st.innerHTML = svg(320, 80, g); out.textContent = T(['Red numbers are the differences. Do they make their own pattern?', '红色数字是相邻差。它们自己有规律吗？']); };
  box.append(h('div', { class: 'row wrap' }, Object.entries(kinds).map(([k, v]) => btn(T(v[0]), () => show(k), 'tiny'))), st, out); show('sq');
},
blocks3d(box) {
  const grid = [[3, 2, 1], [2, 1, 0], [1, 0, 0]], g = h('div', { class: 'bgrid' }), holder = h('div'), out = note(); let v;
  const upd = () => { [...g.children].forEach((c, i) => c.textContent = grid[Math.floor(i / 3)][i % 3]); v.redraw(); const front = [0, 1, 2].map(x => Math.max(...grid.map(r => r[x]))), side = grid.map(r => Math.max(...r));
    out.textContent = T([`${grid.flat().reduce((a, b) => a + b, 0)} cubes · front view heights ${front.join(' ')} · side view heights ${side.join(' ')}`, `共 ${grid.flat().reduce((a, b) => a + b, 0)} 块 · 正面高度 ${front.join(' ')} · 侧面高度 ${side.join(' ')}`]); };
  for (let i = 0; i < 9; i++) g.append(h('button', { type: 'button', onclick: () => { grid[Math.floor(i / 3)][i % 3] = (grid[Math.floor(i / 3)][i % 3] + 1) % 4; upd(); } }));
  box.append(h('small', {}, T(['Top view: tap a square to stack cubes. The bottom row is the front.', '俯视图：点格子叠积木。最下面一行是前面。'])), g, holder, out);
  v = view3d(holder, () => cubeStack(grid.flat().some(x => x) ? grid : [[1]]), { spin: false }); upd();
},
ranking(box) {
  const people = shuffle(NAMES).slice(0, 4), answer = shuffle([0, 1, 2, 3]); const slots = h('div', { class: 'slots' }), tray = h('div', { class: 'tray' }), out = note(); const put = [null, null, null, null];
  const clues = shuffle([[0, 1], [1, 2], [2, 3]]).map(([i, j]) => T([`${people[answer[i]][0]} is faster than ${people[answer[j]][0]}.`, `${people[answer[i]][1]}比${people[answer[j]][1]}快。`]));
  let chosen = null;
  const upd = () => { tray.innerHTML = ''; slots.innerHTML = ''; people.forEach((p, i) => { if (!put.includes(i)) { const el = draggable(h('span', { class: 'weight' + (chosen === i ? ' sel' : '') }, T(p)), z => { if (z != null) { put[+z] = i; chosen = null; } else chosen = i; upd(); }); tray.append(el); } });
    put.forEach((p, s) => slots.append(h('button', { type: 'button', class: 'drop slot', 'data-drop': s, onclick: () => { if (chosen != null) { put[s] = chosen; chosen = null; } else put[s] = null; upd(); } }, `${s + 1}. ${p == null ? '—' : T(people[p])}`)));
    out.textContent = put.every(x => x != null) ? (put.every((x, i) => x === answer[i]) ? T(['Solved! Every clue fits. 🎉', '破案了！每条线索都符合 🎉']) : T(['A clue is broken. Check again.', '有线索对不上，再检查一下。'])) : T(['Drag (or tap, then tap a place) to order fastest → slowest.', '拖动名字（或先点名字再点位置），从快到慢排好。']); };
  box.append(h('ul', {}, clues.map(c => h('li', {}, c))), tray, slots, out, btn(T(['New mystery', '换一案']), () => { box.innerHTML = ''; LAB.ranking(box); })); upd();
},
hanoi(box) { box.append(hanoiGame(3)); },
gauss(box) {
  let n = 8; const st = stage(), out = note();
  const upd = () => { let s = ''; const c = Math.min(22, 260 / (n + 1), 200 / n); for (let i = 1; i <= n; i++) { for (let j = 0; j <= n; j++) s += rect(20 + j * c, (i - 1) * c + 6, c - 2, c - 2, j < i ? '#5f8dff' : '#ffb84d', 'rx="3" ' + pop(j < i ? i : n + i, 0.12)); } st.innerHTML = svg(40 + (n + 1) * c, n * c + 14, s); out.textContent = T([`Two staircases make a ${n} × ${n + 1} rectangle, so 1 + 2 + … + ${n} = ${n} × ${n + 1} ÷ 2 = ${n * (n + 1) / 2}`, `两个阶梯拼成 ${n} × ${n + 1} 的长方形，所以 1 + 2 + … + ${n} = ${n} × ${n + 1} ÷ 2 = ${n * (n + 1) / 2}`]); };
  box.append(slider(['n', 'n'], 2, 14, n, v => { n = v; upd(); }), st, out); upd();
},
tree(box) {
  let a = 3, b = 2; const st = stage(), out = note(), tops = ['👕', '👚', '🎽', '🧥'], legs = ['👖', '🩳', '👗'];
  const upd = () => { const tot = a * b, W = Math.max(300, tot * 30); let s = circ(W / 2, 14, 7, '#243056'); for (let i = 0; i < a; i++) { const x = (i + 0.5) * W / a; s += line(W / 2, 14, x, 62, '#8a93b8', 2) + `<text x="${x}" y="80" font-size="22" text-anchor="middle">${tops[i]}</text>`; for (let j = 0; j < b; j++) { const xx = i * W / a + (j + 0.5) * W / a / b; s += line(x, 88, xx, 128, '#8a93b8', 2) + `<text x="${xx}" y="148" font-size="20" text-anchor="middle">${legs[j]}</text>` + txt(xx, 168, i * b + j + 1, 11); } } st.innerHTML = svg(W, 174, s); out.textContent = T([`${a} tops × ${b} bottoms = ${a * b} outfits`, `${a} 件上衣 × ${b} 件下装 = ${a * b} 种搭配`]); };
  box.append(slider(['Tops', '上衣'], 1, 4, a, v => { a = v; upd(); }), slider(['Bottoms', '下装'], 1, 3, b, v => { b = v; upd(); }), st, out); upd();
},
paths(box) {
  let m = 3, n = 2; const st = stage(), out = note();
  const upd = () => { const c = 46; let s = ''; const ways = []; for (let y = 0; y <= n; y++) { ways.push([]); for (let x = 0; x <= m; x++) ways[y][x] = x && y ? ways[y - 1][x] + ways[y][x - 1] : 1; }
    for (let y = 0; y <= n; y++) s += line(24, 24 + y * c, 24 + m * c, 24 + y * c, '#c3cae6', 4); for (let x = 0; x <= m; x++) s += line(24 + x * c, 24, 24 + x * c, 24 + n * c, '#c3cae6', 4);
    for (let y = 0; y <= n; y++) for (let x = 0; x <= m; x++) s += `<g ${pop(x + y, 0.3)}>` + circ(24 + x * c, 24 + (n - y) * c, 15, x === m && y === n ? '#feca57' : '#fff', 'stroke="#243056" stroke-width="2"') + txt(24 + x * c, 29 + (n - y) * c, ways[y][x], 13) + '</g>';
    st.innerHTML = svg(48 + m * c, 48 + n * c, s); out.textContent = T([`Start bottom-left. Each circle = circle on the left + circle below. ${ways[n][m]} paths to the top-right.`, `从左下角出发。每个圆里的数 = 左边的 + 下边的。到右上角有 ${ways[n][m]} 条路。`]); };
  box.append(slider(['Steps right', '向右几步'], 1, 5, m, v => { m = v; upd(); }), slider(['Steps up', '向上几步'], 1, 4, n, v => { n = v; upd(); }), st, out); upd();
},
sieve(box) {
  const g = h('div', { class: 'hgrid' }), out = note(); const cells = Array.from({ length: 100 }, (_, i) => h('span', {}, i + 1)); g.append(...cells); let p = 1, gone = new Set([1]);
  const paint = () => cells.forEach((c, i) => c.className = gone.has(i + 1) ? 'out' : (i + 1) <= p ? 'on' : '');
  const next = () => { let q = p + 1; while (gone.has(q)) q++; if (q > 10) { p = 100; paint(); out.textContent = T([`Done! The ${100 - gone.size} numbers left are the primes up to 100.`, `完成！剩下的 ${100 - gone.size} 个数就是 100 以内的质数。`]); return; } p = q; for (let k = 2 * q; k <= 100; k += q) gone.add(k); paint(); out.textContent = T([`${q} is prime. Cross out its other multiples.`, `${q} 是质数，划掉它的其他倍数。`]); };
  box.append(btn(T(['Next prime →', '下一个质数 →']), next, 'primary'), btn(T(['Restart', '重来']), () => { p = 1; gone = new Set([1]); paint(); out.textContent = ''; }), g, out); paint();
},
anglesum(box) {
  const st = stage(), out = note(); let x = 120, moved = false;
  const upd = () => { const A = [30, 150], B = [270, 150], C = [x, 30]; const ang = (p, q, r) => { const a1 = Math.atan2(q[1] - p[1], q[0] - p[0]), a2 = Math.atan2(r[1] - p[1], r[0] - p[0]); let d = Math.abs(a1 - a2); if (d > Math.PI) d = 2 * Math.PI - d; return d * 180 / Math.PI; };
    const a = ang(A, B, C), b = ang(B, A, C), c = 180 - a - b;
    const sector = (cx, cy, from, sweep, col) => { const r = 30, t = d => d * Math.PI / 180; return `<path d="M${cx} ${cy}L${cx + r * Math.cos(t(from))} ${cy + r * Math.sin(t(from))}A${r} ${r} 0 0 1 ${cx + r * Math.cos(t(from + sweep))} ${cy + r * Math.sin(t(from + sweep))}Z" fill="${col}"/>`; };
    let s = poly([A, B, C], '#eef2ff', 'stroke="#243056" stroke-width="3"') + sector(30, 150, -a, a, '#ff6b6b') + sector(270, 150, 180, b, '#48dbfb') + sector(x, 30, b, c, '#feca57');
    if (moved) s += line(60, 215, 240, 215, '#243056', 3) + `<g ${pop(1, 0.4)}>` + sector(150, 215, 180, a, '#ff6b6b') + '</g>' + `<g ${pop(2, 0.4)}>` + sector(150, 215, 180 + a, c, '#feca57') + '</g>' + `<g ${pop(3, 0.4)}>` + sector(150, 215, 180 + a + c, b, '#48dbfb') + '</g>';
    st.innerHTML = svg(300, 225, s); out.textContent = `${Math.round(a)}° + ${Math.round(b)}° + ${180 - Math.round(a) - Math.round(b)}° = 180°`; };
  box.append(slider(['Move the top corner', '移动顶点'], 40, 260, x, v => { x = v; upd(); }), st, btn(T(['✂️ Move the 3 corners together', '✂️ 把三个角拼在一起']), () => { moved = true; upd(); }, 'primary'), out); upd();
},
chickens(box) {
  let c = 6, r = 4; const st = stage(), out = note();
  const upd = () => { st.innerHTML = `<p class="center emo">${'🐔'.repeat(c)}${'🐇'.repeat(r)}</p>`; out.textContent = T([`${c + r} heads · ${2 * c}+${4 * r} = ${2 * c + 4 * r} legs. Swap one chicken for one rabbit: legs +2.`, `${c + r} 个头 · ${2 * c}+${4 * r} = ${2 * c + 4 * r} 条腿。一只鸡换成一只兔：腿 +2。`]); };
  box.append(slider(['Chickens', '鸡'], 0, 15, c, v => { c = v; upd(); }), slider(['Rabbits', '兔'], 0, 15, r, v => { r = v; upd(); }), st, btn(T(['Swap a chicken for a rabbit', '把一只鸡换成兔']), () => { if (c > 0 && r < 15) { c--; r++; box.innerHTML = ''; LAB.chickens(box); } }), out); upd();
},
race(box) {
  let a = 6, b = 4, t = 0, timer; const D = 30, st = stage(), out = note();
  const upd = () => { const xa = Math.min(D, a * t), xb = Math.max(0, D - b * t); st.innerHTML = svg(320, 70, line(20, 45, 300, 45, '#8a93b8', 6) + `<text x="${20 + xa / D * 280}" y="38" font-size="26" text-anchor="middle">🚴</text><text x="${20 + xb / D * 280}" y="66" font-size="26" text-anchor="middle">🛴</text>` + txt(20, 14, '0', 10) + txt(300, 14, D + ' km', 10));
    out.textContent = T([`Time ${t.toFixed(1)} h · gap ${Math.max(0, D - (a + b) * t).toFixed(1)} km · they meet after ${D} ÷ (${a}+${b}) = ${(D / (a + b)).toFixed(2)} h`, `时间 ${t.toFixed(1)} 小时 · 相距 ${Math.max(0, D - (a + b) * t).toFixed(1)} 千米 · ${D} ÷ (${a}+${b}) = ${(D / (a + b)).toFixed(2)} 小时相遇`]); };
  const stop = () => clearInterval(timer);
  box.append(slider(['Cyclist km/h', '脚车 千米/时'], 2, 15, a, v => { stop(); a = v; t = 0; upd(); }), slider(['Scooter km/h', '滑板车 千米/时'], 2, 15, b, v => { stop(); b = v; t = 0; upd(); }), st, btn(T(['▶ Go', '▶ 出发']), () => { stop(); t = 0; timer = setInterval(() => { t = Math.min(D / (a + b), t + 0.06); upd(); if (t >= D / (a + b) || !st.isConnected) stop(); }, 40); }, 'primary'), out); upd();
}
};

/* ---------- shared tools (also on the Tools screen) ---------- */
const UNITS = { length: [['Length', '长度'], { mm: 0.001, cm: 0.01, m: 1, km: 1000 }], mass: [['Mass', '质量'], { g: 0.001, kg: 1, t: 1000 }], volume: [['Volume', '容量'], { ml: 0.001, L: 1 }], time: [['Time', '时间'], { s: 1, min: 60, h: 3600, day: 86400 }] };
const convertUnit = (cat, v, from, to) => v * UNITS[cat][1][from] / UNITS[cat][1][to];
function unitConverter() {
  let cat = 'length', from = 'm', to = 'cm', v = 1; const out = note(), sf = h('select', { 'aria-label': 'from' }), st = h('select', { 'aria-label': 'to' });
  const upd = () => { const r = convertUnit(cat, v, from, to); out.innerHTML = `<b class="bignum">${esc(v)} ${from} = ${+r.toPrecision(10)} ${to}</b>`; };
  const fill = () => { const u = Object.keys(UNITS[cat][1]); [sf, st].forEach(s => { s.innerHTML = ''; u.forEach(x => s.append(h('option', { value: x }, x))); }); from = u[u.length - 2] || u[0]; to = u[0]; sf.value = from; st.value = to; upd(); };
  const sc = h('select', { 'aria-label': 'type', onchange: e => { cat = e.target.value; fill(); } }, Object.entries(UNITS).map(([k, x]) => h('option', { value: k }, T(x[0]))));
  sf.onchange = () => { from = sf.value; upd(); }; st.onchange = () => { to = st.value; upd(); };
  const inp = h('input', { type: 'number', value: 1, inputmode: 'decimal', 'aria-label': 'value', oninput: e => { v = +e.target.value || 0; upd(); } });
  const w = h('div', { class: 'conv' }, sc, h('div', { class: 'row' }, inp, sf, '→', st), out); fill(); return w;
}
function hanoiGame(n0) {
  let n = n0, pegs, moves, sel; const board = h('div', { class: 'hanoi' }), out = note();
  const reset = () => { pegs = [Array.from({ length: n }, (_, i) => n - i), [], []]; moves = 0; sel = null; draw(); };
  const draw = () => { board.innerHTML = ''; pegs.forEach((p, i) => board.append(h('button', { type: 'button', class: 'peg' + (sel === i ? ' sel' : ''), 'aria-label': 'peg ' + (i + 1), onclick: () => tap(i) }, p.map(d => h('i', { style: `width:${28 + d * 64 / n}%;background:${PAL[d % 8]}` }, d)))));
    const done = pegs[2].length === n; out.textContent = done ? T([`Solved in ${moves} moves! Best possible: ${2 ** n - 1}`, `完成！用了 ${moves} 步，最少 ${2 ** n - 1} 步`]) : T([`Move every disc to the right peg. Moves: ${moves}`, `把所有圆盘移到最右边。步数：${moves}`]); if (done) { beep(880, 0.3); if (G.onGameWin) G.onGameWin('hanoi', Math.round(100 * (2 ** n - 1) / moves)); } };
  const tap = i => { if (sel == null) { if (pegs[i].length) sel = i; } else { const d = pegs[sel][pegs[sel].length - 1], top = pegs[i][pegs[i].length - 1]; if (i !== sel) { if (top == null || d < top) { pegs[i].push(pegs[sel].pop()); moves++; beep(300 + d * 80, 0.08); } else toast(T(['A big disc cannot sit on a small one.', '大盘不能放在小盘上面。'])); } sel = null; } draw(); };
  const w = h('div', {}, h('div', { class: 'row' }, [3, 4, 5].map(k => btn(k + T([' discs', ' 个盘']), () => { n = k; reset(); }, 'tiny'))), board, out, btn(T(['Restart', '重来']), reset)); reset(); return w;
}
