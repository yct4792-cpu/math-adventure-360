'use strict';
/* Original SVG artwork: three guides, world scenes, play money, and drawing helpers for maths pictures */
const svg = (w, h, body, cls) => `<svg class="${cls || 'pic'}" viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg" role="img">${body}</svg>`;
const PAL = ['#ff6b6b', '#ff9f43', '#feca57', '#1dd1a1', '#48dbfb', '#5f8dff', '#a55eea', '#ff78c4'];
const txt = (x, y, s, size, color, extra) => `<text x="${x}" y="${y}" font-size="${size || 14}" fill="${color || '#243056'}" text-anchor="middle" font-weight="700" ${extra || ''}>${esc(s)}</text>`;
const rect = (x, y, w, h, fill, extra) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" ${extra || ''}/>`;
const circ = (x, y, r, fill, extra) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" ${extra || ''}/>`;
const line = (x1, y1, x2, y2, col, w, extra) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${col || '#243056'}" stroke-width="${w || 2}" stroke-linecap="round" ${extra || ''}/>`;
const poly = (pts, fill, extra) => `<polygon points="${pts.map(p => p.join(',')).join(' ')}" fill="${fill}" ${extra || ''}/>`;
const pop = (i, step) => `class="pop" style="animation-delay:${(i * (step || 0.06)).toFixed(2)}s"`;

/* ---------- guides ---------- */
function eyes(x1, x2, y, mood) {
  if (mood === 'cheer') return `<path d="M${x1 - 6} ${y}q6 -8 12 0M${x2 - 6} ${y}q6 -8 12 0" stroke="#2b2440" stroke-width="3.5" fill="none" stroke-linecap="round"/>`;
  return [x1, x2].map(x => `<g class="blink">${circ(x, y, 6, '#2b2440')}${circ(x + 2, y - 2, 2, '#fff')}</g>`).join('');
}
const mouth = (x, y, mood) => mood === 'think' ? `<path d="M${x - 6} ${y + 3}q6 -3 12 0" stroke="#2b2440" stroke-width="3" fill="none" stroke-linecap="round"/>`
  : mood === 'cheer' ? `<path d="M${x - 9} ${y}q9 14 18 0z" fill="#2b2440"/>` : `<path d="M${x - 8} ${y}q8 9 16 0" stroke="#2b2440" stroke-width="3" fill="none" stroke-linecap="round"/>`;
const GUIDES = {
  momo: { name: ['Momo the mouse-deer', '小鼠鹿莫莫'], draw: m => `<g class="bob">
    <path d="M32 40L20 8q22 4 30 26zM88 40l12-32q-22 4-30 26z" fill="#c9773a"/><path d="M32 34l-6-18q12 5 17 17zM88 34l6-18q-12 5-17 17z" fill="#ffd3b0"/>
    <path d="M60 26c28 0 40 20 36 42-4 24-22 44-36 44S28 92 24 68c-4-22 8-42 36-42z" fill="#e0914d"/>
    <path d="M60 68c16 0 25 10 21 23-4 12-13 21-21 21s-17-9-21-21c-4-13 5-23 21-23z" fill="#fff0dd"/>
    ${eyes(46, 74, 58, m)}<ellipse cx="60" cy="80" rx="7" ry="5" fill="#5a3320"/>${mouth(60, 90, m)}
    ${circ(36, 74, 6, '#ff8fa3', 'opacity=".6"')}${circ(84, 74, 6, '#ff8fa3', 'opacity=".6"')}</g>` },
  kiki: { name: ['Kiki the hornbill', '犀鸟琪琪'], draw: m => `<g class="bob">
    ${circ(60, 66, 40, '#2f3b66')}<path d="M34 90q26 30 52 0l-4 22H38z" fill="#fff"/>
    <path d="M44 34q28-26 58 4-20-6-34 2z" fill="#ff9f43"/><path d="M58 60q34-20 56 12-26-4-54 10z" fill="#feca57"/><path d="M62 74q24-6 46-4" stroke="#e17a00" stroke-width="3" fill="none"/>
    ${circ(44, 56, 12, '#fff')}${circ(70, 48, 11, '#fff')}${eyes(45, 70, 54, m)}
    <path d="M22 74q-18 6-14 24 14 0 22-12z" fill="#48dbfb"/></g>` },
  bolt: { name: ['Bolt the robot', '机器人闪闪'], draw: m => `<g class="bob">
    ${line(60, 28, 60, 12, '#5f8dff', 5)}${circ(60, 10, 7, '#ff6b6b', 'class="glow"')}
    ${rect(24, 28, 72, 58, '#5f8dff', 'rx="20"')}${rect(34, 40, 52, 34, '#e8f4ff', 'rx="12"')}
    ${eyes(48, 72, 54, m)}${mouth(60, 62, m)}
    ${rect(14, 46, 10, 22, '#3a63d8', 'rx="5"')}${rect(96, 46, 10, 22, '#3a63d8', 'rx="5"')}
    ${rect(38, 90, 44, 20, '#48dbfb', 'rx="9"')}${circ(52, 100, 4, '#feca57')}${circ(68, 100, 4, '#1dd1a1')}</g>` }
};
const guide = (id, mood, cls) => svg(120, 120, GUIDES[id || 'momo'].draw(mood), cls || 'guide');

/* ---------- world scenes (one original picture per world) ---------- */
function scene(color, icon, seed) {
  const hill = (y, c, k) => `<path d="M0 ${y}Q${60 + k} ${y - 34} ${140 + k} ${y}T320 ${y - 6}V120H0z" fill="${c}"/>`;
  let s = rect(0, 0, 320, 120, color) + circ(270, 30, 18, '#fff6c2', 'class="glow"');
  for (let i = 0; i < 3; i++) { const x = 30 + ((seed * 53 + i * 101) % 240), y = 16 + ((seed * 17 + i * 23) % 26); s += `<g fill="#fff" opacity=".85" class="drift">${circ(x, y, 9, '#fff')}${circ(x + 11, y - 4, 11, '#fff')}${circ(x + 23, y, 8, '#fff')}</g>`; }
  s += hill(92, '#ffffff55', seed * 7) + hill(108, '#2fbf71', -seed * 5);
  s += `<text x="70" y="94" font-size="48" text-anchor="middle" class="bob">${icon}</text>`;
  return svg(320, 120, s, 'scene');
}

/* ---------- play money (deliberately not copies of real notes) ---------- */
const NOTE_COL = { 100: '#4f9df7', 500: '#2fbf71', 1000: '#ef5b5b', 2000: '#f59f2a', 5000: '#3bbfb4', 10000: '#9b6ee8' };
function money(sen) {
  if (NOTE_COL[sen]) return svg(100, 52, rect(1, 1, 98, 50, NOTE_COL[sen], 'rx="6"') + rect(6, 6, 88, 40, 'none', 'rx="4" stroke="#fff" stroke-dasharray="4 3"') + circ(20, 26, 10, '#ffffff77') + txt(60, 33, 'RM' + sen / 100, 20, '#fff') + txt(60, 44, 'PLAY 玩具', 7, '#fff'), 'note');
  return svg(52, 52, circ(26, 26, 24, sen >= 20 ? '#f2c14e' : '#c9ced8', 'stroke="#8a6d1d" stroke-width="2"') + txt(26, 31, sen + ' sen', 11, '#3b2f0b'), 'coin');
}

/* ---------- maths picture helpers ---------- */
const P = {
  dots(n, cols, opt) {                        // n dots in rows of cols; opt.split: first colour count
    opt = opt || {}; const r = 11, g = 28, rows = Math.ceil(n / cols); let s = '';
    for (let i = 0; i < n; i++) s += circ(20 + (i % cols) * g, 20 + Math.floor(i / cols) * g, r, opt.split != null && i >= opt.split ? '#48dbfb' : (opt.color || '#ff6b6b'), pop(i, 0.04));
    return svg(Math.max(40 + (cols - 1) * g, 120), 40 + (rows - 1) * g, s);
  },
  groups(g, n, emoji) {                       // g baskets with n things each
    let s = ''; const w = 92;
    for (let i = 0; i < g; i++) { const x = (i % 3) * w, y = Math.floor(i / 3) * 82;
      s += rect(x + 4, y + 4, w - 8, 74, '#fff4d6', `rx="14" stroke="#f59f2a" stroke-width="2" ${pop(i, 0.25)}`);
      for (let j = 0; j < n; j++) s += `<text x="${x + 22 + (j % 3) * 24}" y="${y + 28 + Math.floor(j / 3) * 22}" font-size="18" text-anchor="middle" ${pop(i * n + j, 0.06)}>${emoji || '🍎'}</text>`;
    }
    return svg(Math.min(g, 3) * w, Math.ceil(g / 3) * 82, s);
  },
  blocks(h, t, o) {                           // base-ten blocks
    let s = '', x = 6, i = 0;
    for (let k = 0; k < h; k++, x += 68) { s += `<g ${pop(i++, 0.15)}>` + rect(x, 8, 62, 62, '#5f8dff', 'rx="3"'); for (let a = 1; a < 10; a++) s += line(x + a * 6.2, 8, x + a * 6.2, 70, '#cfe0ff', 1) + line(x, 8 + a * 6.2, x + 62, 8 + a * 6.2, '#cfe0ff', 1); s += '</g>'; }
    x += 6; for (let k = 0; k < t; k++, x += 13) { s += `<g ${pop(i++, 0.1)}>` + rect(x, 8, 9, 62, '#1dd1a1', 'rx="2"'); for (let a = 1; a < 10; a++) s += line(x, 8 + a * 6.2, x + 9, 8 + a * 6.2, '#d6fff0', 1); s += '</g>'; }
    x += 8; for (let k = 0; k < o; k++) s += rect(x + Math.floor(k / 5) * 13, 58 - (k % 5) * 12.5, 10, 10, '#ff9f43', `rx="2" ${pop(i++, 0.08)}`);
    x += Math.ceil(o / 5) * 13 + 6;
    return svg(Math.max(x, 140), 78, s);
  },
  numline(min, max, jumps, marks) {           // jumps: [[from,to,label]]
    const W = 340, X = v => 20 + (v - min) / (max - min) * (W - 40); let s = line(10, 70, W - 10, 70, '#243056', 3);
    const step = (max - min) <= 20 ? 1 : (max - min) <= 50 ? 5 : (max - min) <= 120 ? 10 : 100;
    for (let v = min; v <= max; v += step) s += line(X(v), 64, X(v), 76) + txt(X(v), 92, v, step === 1 && max - min > 12 ? 9 : 11);
    (jumps || []).forEach((j, i) => { const a = X(j[0]), b = X(j[1]), h = 66 - Math.min(52, Math.abs(b - a) / 2 + 16);
      s += `<g ${pop(i, 0.5)}><path d="M${a} 66Q${(a + b) / 2} ${h} ${b} 66" fill="none" stroke="${PAL[i % 8]}" stroke-width="4"/>` + circ(b, 66, 5, PAL[i % 8]) + (j[2] != null ? txt((a + b) / 2, (h + 66) / 2 - 8, j[2], 13, '#243056') : '') + '</g>'; });
    (marks || []).forEach((v, i) => s += circ(X(v), 70, 7, PAL[i % 8], pop(i, 0.3)));
    return svg(W, 100, s);
  },
  bar(parts, filled, label, color) {
    const W = 300, w = W / parts; let s = '';
    for (let i = 0; i < parts; i++) s += rect(10 + i * w, 8, w, 40, i < filled ? (color || '#ff9f43') : '#fff', 'stroke="#243056" stroke-width="2"' + (i < filled ? ' ' + pop(i, 0.12) : ''));
    if (label) s += txt(160, 70, label, 16);
    return svg(320, label ? 78 : 56, s);
  },
  pie(parts, filled, color, x, y, r, inner) {
    x = x || 60; y = y || 60; r = r || 52; let s = '';
    if (parts === 1) s = circ(x, y, r, filled ? (color || '#ff9f43') : '#fff', 'stroke="#243056" stroke-width="2"');
    else for (let i = 0; i < parts; i++) { const a = i / parts * 2 * Math.PI - Math.PI / 2, b = (i + 1) / parts * 2 * Math.PI - Math.PI / 2;
      s += `<path d="M${x} ${y}L${x + r * Math.cos(a)} ${y + r * Math.sin(a)}A${r} ${r} 0 0 1 ${x + r * Math.cos(b)} ${y + r * Math.sin(b)}Z" fill="${i < filled ? (color || '#ff9f43') : '#fff'}" stroke="#243056" stroke-width="2" ${i < filled ? pop(i, 0.15) : ''}/>`; }
    return inner ? s : svg(x * 2, y * 2, s);
  },
  hundred(n, color) {
    let s = ''; for (let i = 0; i < 100; i++) s += rect(5 + Math.floor(i / 10) * 17, 5 + (i % 10) * 17, 16, 16, i < n ? (color || '#a55eea') : '#f1edff', i < n ? pop(i, 0.008) : '');
    return svg(180, 180, s, 'pic small');
  },
  area(cols, rows, opt) {                     // unit-square rectangle
    opt = opt || {}; const c = Math.min(28, 280 / cols, 180 / rows); let s = '';
    for (let r = 0; r < rows; r++) for (let k = 0; k < cols; k++) s += rect(20 + k * c, 10 + r * c, c - 1.5, c - 1.5, PAL[opt.one ? 4 : r % 8], 'rx="3" ' + pop(r * cols + k, Math.min(0.04, 1.2 / (rows * cols))));
    s += txt(20 + cols * c / 2, 28 + rows * c, opt.w || cols, 14) + txt(9, 15 + rows * c / 2, opt.h || rows, 14);
    return svg(40 + cols * c, 36 + rows * c, s);
  },
  clock(h, m, size) {
    let s = circ(60, 60, 56, '#fff', 'stroke="#5f8dff" stroke-width="6"');
    for (let i = 1; i <= 12; i++) { const a = i * Math.PI / 6; s += txt(60 + 43 * Math.sin(a), 64 - 43 * Math.cos(a), i, 11); }
    const ha = ((h % 12) + m / 60) * Math.PI / 6, ma = m * Math.PI / 30;
    s += line(60, 60, 60 + 26 * Math.sin(ha), 60 - 26 * Math.cos(ha), '#ff6b6b', 6) + line(60, 60, 60 + 39 * Math.sin(ma), 60 - 39 * Math.cos(ma), '#243056', 4) + circ(60, 60, 5, '#243056');
    return svg(120, 120, s, size || 'pic small');
  },
  eq(lines, color) {                          // big worked lines
    return svg(320, 24 + lines.length * 34, lines.map((l, i) => `<g ${pop(i, 0.45)}>` + txt(160, 34 + i * 34, l, l.length > 30 ? 15 : l.length > 22 ? 18 : 24, color || (i === lines.length - 1 ? '#c2360a' : '#243056')) + '</g>').join(''));
  },
  emoji(list, size, cols) {
    const s = size || 44, per = cols || 6; return svg(Math.min(list.length, per) * s + 10, Math.ceil(list.length / per) * s + 8,
      list.map((e, i) => `<text x="${5 + (i % per) * s + s / 2}" y="${Math.floor(i / per) * s + s * 0.8}" font-size="${s * 0.7}" text-anchor="middle" ${pop(i, 0.12)}>${e}</text>`).join(''));
  },
  shape(n, fill, r, label) {                  // regular polygon
    r = r || 50; const pts = []; for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + i * 2 * Math.PI / n + (n === 4 ? Math.PI / 4 : 0); pts.push([60 + r * Math.cos(a), 60 + r * Math.sin(a)]); }
    return svg(120, label ? 140 : 120, poly(pts, fill || '#48dbfb', 'stroke="#243056" stroke-width="3" stroke-linejoin="round"') + (label ? txt(60, 134, label, 14) : ''), 'pic small');
  },
  angle(deg, showLabel) {
    const a = deg * Math.PI / 180, cx = 150, cy = 120, r = 105, x = cx + r * Math.cos(a), y = cy - r * Math.sin(a);
    let s = line(cx, cy, cx + r, cy, '#243056', 5) + line(cx, cy, x, y, '#5f8dff', 5) + circ(cx, cy, 6, '#243056');
    s += deg === 90 ? `<path d="M${cx + 22} ${cy}v-22h-22" fill="none" stroke="#ff6b6b" stroke-width="3"/>` : `<path d="M${cx + 30} ${cy}A30 30 0 ${deg > 180 ? 1 : 0} 0 ${cx + 30 * Math.cos(a)} ${cy - 30 * Math.sin(a)}" fill="none" stroke="#ff6b6b" stroke-width="4"/>`;
    if (showLabel) s += txt(cx + 52 * Math.cos(a / 2), cy - 52 * Math.sin(a / 2) + 5, deg + '°', 16);
    return svg(300, deg > 180 ? 240 : 134, s);
  },
  bars(values, labels, opt) {
    opt = opt || {}; const max = opt.max || Math.max(...values, 1), W = 40 + values.length * 54; let s = '';
    const st = max <= 10 ? 1 : max <= 20 ? 2 : max <= 50 ? 5 : 10;
    for (let v = 0; v <= max; v += st) { const y = 130 - v / max * 112; s += line(28, y, W - 4, y, '#dfe5f5', 1) + txt(15, y + 4, v, 10, '#6b7494'); }
    values.forEach((v, i) => { const h = v / max * 112; s += rect(36 + i * 54, 130 - h, 38, h, PAL[i % 8], 'rx="4" ' + pop(i, 0.15)) + txt(55 + i * 54, 146, T(labels[i]), 11); });
    s += line(28, 130, W - 4, 130, '#243056', 2);
    return svg(W, 154, s);
  },
  triRect() { return svg(260, 150, rect(30, 20, 200, 110, '#fff4d6', 'stroke="#243056" stroke-width="3"') + poly([[30, 130], [230, 130], [170, 20]], '#48dbfb', 'stroke="#243056" stroke-width="3" ' + pop(1, 0.5)) + line(170, 20, 170, 130, '#c2360a', 3, 'stroke-dasharray="7 5"') + txt(130, 146, 'base 底', 12) + txt(194, 80, 'height 高', 11)); }
};
