'use strict';
/* Screens, practice engine, games, tools, parent area */
const $ = (s, r) => (r || document).querySelector(s);
const t2 = (en, zh) => LANG.i ? zh : en;
const sandboxed = () => /claude|anthropic/i.test(location.hostname);
const online = () => !sandboxed() && navigator.onLine !== false;

/* ---------- sound, speech, messages ---------- */
let AC = null;
function beep(f, d) {
  if (!SAVE.sound) return;
  try { AC = AC || new (G.AudioContext || G.webkitAudioContext)(); const o = AC.createOscillator(), g = AC.createGain(); o.type = 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(0.12, AC.currentTime); g.gain.exponentialRampToValueAtTime(0.001, AC.currentTime + d); o.connect(g); g.connect(AC.destination); o.start(); o.stop(AC.currentTime + d); } catch (e) { /* no sound on this device */ }
}
const chime = ok => { if (ok) { beep(660, 0.12); setTimeout(() => beep(880, 0.18), 100); } else beep(220, 0.2); };
function say(text) {
  if (!('speechSynthesis' in G) || !SAVE.sound) return;
  try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text.replace(/×/g, t2(' times ', '乘')).replace(/÷/g, t2(' divided by ', '除以')).replace(/−/g, t2(' minus ', '减')).replace(/□/g, t2(' box ', '方框'))); u.lang = LANG.i ? 'zh-CN' : 'en-GB'; u.rate = 0.9; speechSynthesis.speak(u); } catch (e) { /* speech not available */ }
}
function toast(msg) { const e = h('div', { class: 'toast', role: 'status' }, msg); document.body.append(e); setTimeout(() => e.remove(), 2600); }
function modal(title, ...body) {
  const prev = document.activeElement;
  const close = () => { wrap.remove(); document.removeEventListener('keydown', key); if (prev && prev.focus) prev.focus(); };
  const key = e => e.key === 'Escape' && close();
  const x = btn('✕', close, 'x'); x.setAttribute('aria-label', t2('Close', '关闭'));
  const wrap = h('div', { class: 'modal', onclick: e => e.target === wrap && close() }, h('div', { class: 'sheet', role: 'dialog', 'aria-modal': 'true' }, h('div', { class: 'shead' }, h('h3', {}, title), x), h('div', { class: 'sbody' }, body)));
  document.body.append(wrap); document.addEventListener('keydown', key); x.focus(); return close;
}
function confetti() {
  const box = h('div', { class: 'confetti', 'aria-hidden': 'true' });
  for (let i = 0; i < 36; i++) box.append(h('i', { style: `left:${Math.random() * 100}%;background:${PAL[i % 8]};animation-delay:${Math.random() * 0.4}s;--dx:${(Math.random() - 0.5) * 120}px` }));
  document.body.append(box); setTimeout(() => box.remove(), 2400);
}
function celebrate(badges) { badges.forEach((b, i) => setTimeout(() => { confetti(); toast(`${b[1]} ${t2('New badge: ', '获得徽章：')}${T(b[2])}`); }, i * 900)); }

/* ---------- router ---------- */
const view = () => $('#view');
const go = r => { if (location.hash === '#' + r) render(); else location.hash = r; };
/* change view without adding a history entry */
function swap(r) { try { history.replaceState(null, '', '#' + r); render(); } catch (e) { location.hash = r; } }
function render() {
  const [page, a, b] = (location.hash.slice(1) || 'home').split('/');
  if (G.speechSynthesis) speechSynthesis.cancel();
  document.querySelectorAll('.modal').forEach(m => m.remove());
  const v = view(); v.innerHTML = '';
  const pages = { home: pHome, world: pWorld, lesson: pLesson, lessons: pLessons, map: pMap, play: pPlay, game: pGame, quiz: pQuiz, tools: pTools, parents: pParents, me: pMe };
  (pages[page] || pHome)(v, a, b);
  const tab = { home: 'home', world: 'home', lessons: 'lessons', lesson: 'lessons', map: 'lessons', play: 'play', game: 'play', quiz: 'play', tools: 'tools', parents: 'parents', me: 'home' }[page] || 'home';
  document.querySelectorAll('#nav button').forEach(x => x.setAttribute('aria-current', x.dataset.tab === tab ? 'page' : 'false'));
  header(); G.scrollTo(0, 0);
}
function header() {
  const k = kid(), r = rankOf(k.xp);
  const hd = $('#top'); hd.innerHTML = '';
  hd.append(h('button', { type: 'button', class: 'brand', onclick: () => go('me') }, h('span', { html: guide(k.avatar, 'happy', 'mini') }), h('span', {}, h('b', {}, t2('Math Adventure 360', '数学冒险 360')), h('small', {}, `${r.icon} ${k.name ? k.name + ' · ' : ''}${T(r.name)} · ${k.xp} XP`))),
    h('button', { type: 'button', class: 'pill', onclick: () => { SAVE.sound = !SAVE.sound; persist(); header(); }, 'aria-label': t2('Sound on or off', '声音开关') }, SAVE.sound ? '🔊' : '🔇'),
    h('button', { type: 'button', class: 'pill lang', onclick: () => { SAVE.lang = LANG.i = 1 - LANG.i; persist(); document.documentElement.lang = LANG.i ? 'zh-CN' : 'en'; nav(); render(); } }, LANG.i ? 'EN' : '中文'));
}
function nav() {
  const n = $('#nav'); n.innerHTML = '';
  [['home', '🗺️', 'Adventure', '冒险'], ['lessons', '📚', 'Lessons', '课程'], ['play', '🎮', 'Play', '游戏'], ['tools', '🧰', 'Tools', '工具'], ['parents', '👪', 'Parents', '家长']].forEach(([id, ic, en, zh]) =>
    n.append(h('button', { type: 'button', 'data-tab': id, onclick: () => go(id) }, h('span', {}, ic), h('small', {}, t2(en, zh)))));
}

/* ---------- progress helpers ---------- */
const worldLessons = w => LESSONS.filter(l => l.world === w);
const starsOf = id => kid().stars[id] || 0;
const starStr = n => '★'.repeat(n) + '☆'.repeat(3 - n);
function status(l) { const k = kid(), s = k.skills[l.id]; return weak(k, l.id) ? 'weak' : mastered(k, l.id) ? 'done' : s && s.n ? 'doing' : 'new'; }
const STATUS = { done: ['Mastered', '已掌握'], doing: ['Learning', '学习中'], weak: ['Practise more', '需加强'], new: ['Not started', '未开始'] };
const ready = l => l.pre.every(p => kid().skills[p] && kid().skills[p].c >= 2);
function recommend(n) {
  const k = kid(), out = [];
  const add = (l, why) => { if (out.length < n && !out.some(o => o.l === l)) out.push({ l, why }); };
  LESSONS.filter(l => weak(k, l.id)).forEach(l => add(l, ['Needs another go', '需要再练一练']));
  LESSONS.filter(l => due(k, l.id) && !weak(k, l.id)).forEach(l => add(l, ['Time to revise', '该复习了']));
  const pool = LESSONS.filter(l => !starsOf(l.id));
  pool.filter(l => l.level === k.level && ready(l)).forEach(l => add(l, ['Just right for you', '正适合你']));
  pool.filter(l => l.level < k.level).sort((a, b) => b.level - a.level).forEach(l => add(l, ['Build the basics', '打好基础']));
  pool.filter(l => l.level === k.level).forEach(l => add(l, ['Next mission', '下一个任务']));
  pool.forEach(l => add(l, ['Explore', '去探索']));
  return out;
}
const bar = (frac, color) => h('div', { class: 'meter' }, h('i', { style: `width:${Math.round(Math.min(1, Math.max(0, frac)) * 100)}%;background:${color || 'var(--green)'}` }));
const lessonCard = (l, extra) => h('button', { type: 'button', class: 'lcard st-' + status(l), onclick: () => go('lesson/' + l.id) },
  h('span', { class: 'ic' }, l.icon), h('span', { class: 'tx' }, h('b', {}, T(l.title)), h('small', {}, extra ? T(extra) : `${t2('Level', '等级')} ${l.level} · ${T(STATUS[status(l)])}`)), h('span', { class: 'stars' }, starStr(starsOf(l.id))));

/* ---------- screens ---------- */
function pHome(v) {
  const k = kid(), r = rankOf(k.xp);
  if (!SAVE.started) {
    let age = k.age, av = k.avatar, name = k.name;
    const avs = h('div', { class: 'row' }, AVATARS.map(a => { const b = h('button', { type: 'button', class: 'avatar' + (a === av ? ' sel' : ''), onclick: () => { av = a; [...avs.children].forEach(c => c.classList.toggle('sel', c === b)); } }, h('span', { html: guide(a, 'happy') }), h('small', {}, T(GUIDES[a].name))); return b; }));
    v.append(h('section', { class: 'card hero' }, h('h1', {}, t2('Welcome, explorer!', '欢迎你，小探险家！')), h('p', {}, t2('Choose a guide and tell us your age.', '选一位向导，告诉我们你的年龄。')), avs,
      h('label', { class: 'field' }, t2('Name (optional)', '名字（可不填）'), h('input', { type: 'text', maxlength: 20, value: name, oninput: e => name = e.target.value })),
      slider(['Age', '年龄'], 6, 12, age, x => age = x),
      btn(t2('Start the adventure ▶', '开始冒险 ▶'), () => { Object.assign(k, { name: name.trim(), age, avatar: av, level: newKid('', age).level }); SAVE.started = true; persist(); render(); }, 'primary big')));
    return;
  }
  const rec = recommend(3), dueN = LESSONS.filter(l => due(k, l.id)).length;
  v.append(h('section', { class: 'card hero row nowrap' }, h('div', { html: guide(k.avatar, 'happy') }), h('div', { class: 'grow' }, h('h2', {}, t2(`Hello${k.name ? ', ' + k.name : ''}!`, `你好${k.name ? '，' + k.name : ''}！`)), h('p', {}, t2('Where shall we explore today?', '今天去哪里探险？')), bar(r.next ? (k.xp - r.base) / (r.next - r.base) : 1), h('small', {}, r.next ? t2(`${r.next - k.xp} XP to the next rank`, `再得 ${r.next - k.xp} XP 升级`) : t2('Top rank reached!', '已到最高级！')))));
  if (!STORAGE_OK) v.append(h('p', { class: 'warn' }, t2('This browser is not saving progress. Use Parents → Backup to keep it.', '此浏览器无法保存进度，请到"家长 → 备份"保存。')));
  v.append(h('div', { class: 'row wrap' }, btn(t2(`🔁 Revision (${dueN} due)`, `🔁 复习（${dueN} 项到期）`), () => go('quiz/review'), 'soft'), btn(t2('🏔️ Olympiad mission', '🏔️ 奥数任务'), () => go('quiz/olympiad'), 'soft'), btn(t2('🏅 My badges', '🏅 我的徽章'), () => go('me'), 'soft')));
  v.append(h('h2', {}, t2('Your next missions', '下一步任务')), h('div', { class: 'grid' }, rec.map(o => lessonCard(o.l, o.why))));
  v.append(h('h2', {}, t2('Adventure worlds', '冒险世界')), h('div', { class: 'grid worlds' }, WORLDS.map((w, i) => { const ls = worldLessons(w.id), got = ls.reduce((a, l) => a + starsOf(l.id), 0);
    return h('button', { type: 'button', class: 'world', onclick: () => go('world/' + w.id) }, h('div', { html: scene(w.color, w.icon, i + 3) }), h('b', {}, `${i + 1}. ${T(w.name)}`), h('small', {}, T(w.about)), h('span', { class: 'stars' }, `⭐ ${got}/${ls.length * 3}${(k.boss[w.id] || 0) >= 7 ? '  🛡️' : ''}`)); })));
}
function pWorld(v, id) {
  const w = WORLDS.find(x => x.id === id) || WORLDS[0], ls = worldLessons(w.id), k = kid(), best = k.boss[w.id] || 0;
  v.append(h('div', { class: 'card flush', html: scene(w.color, w.icon, WORLDS.indexOf(w) + 3) }), h('h1', {}, T(w.name)), h('p', {}, T(w.about)));
  const path = h('div', { class: 'path' }, ls.map((l, i) => h('div', { class: 'stop' }, h('span', { class: 'num' }, i + 1), lessonCard(l))));
  v.append(path, h('section', { class: 'card boss' }, h('h3', {}, t2('🛡️ World challenge', '🛡️ 世界挑战')), h('p', {}, t2('10 mixed questions, no hints. Get 7 to win the gate. Try as often as you like.', '10 道混合题，不给提示。答对 7 题即可过关，可无限次尝试。')), h('p', {}, best ? t2(`Best so far: ${best}/10`, `最好成绩：${best}/10`) : ''), btn(t2('Start challenge', '开始挑战'), () => go('quiz/boss/' + w.id), 'primary')));
}
function pLessons(v) {
  const k = kid(); let lv = 0, q = '';
  const list = h('div');
  const draw = () => { list.innerHTML = ''; WORLDS.forEach(w => { const ls = worldLessons(w.id).filter(l => (!lv || l.level === lv) && (!q || (l.title[0] + l.title[1] + l.idea[0] + l.idea[1]).toLowerCase().includes(q)));
    if (ls.length) list.append(h('h3', {}, `${w.icon} ${T(w.name)}`), h('div', { class: 'grid' }, ls.map(l => lessonCard(l)))); }); if (!list.children.length) list.append(h('p', {}, t2('Nothing found.', '没有找到。'))); };
  const chips = h('div', { class: 'row wrap' }, [[0, ['All', '全部']], ...LEVELS.map((n, i) => [i + 1, n])].map(([n, name]) => { const b = btn(T(name), () => { lv = n; [...chips.children].forEach(c => c.classList.toggle('on', c === b)); draw(); }, 'tiny' + (n === lv ? ' on' : '')); return b; }));
  v.append(h('h1', {}, t2('Lessons', '课程')), h('div', { class: 'row wrap' }, btn(t2('🕸️ Concept map', '🕸️ 知识地图'), () => go('map'), 'primary'), h('input', { type: 'search', placeholder: t2('Search lessons…', '搜索课程……'), oninput: e => { q = e.target.value.trim().toLowerCase(); draw(); } })), chips, list); draw();
  void k;
}
function conceptMap(onTap) {
  const colW = 132, rowH = 62, pos = {};
  WORLDS.forEach((w, i) => worldLessons(w.id).forEach((l, j) => pos[l.id] = [i * colW + 66, 56 + j * rowH]));
  const H = 56 + 7 * rowH, W = WORLDS.length * colW; let s = '';
  WORLDS.forEach((w, i) => s += rect(i * colW + 4, 2, colW - 8, H - 6, w.color, 'opacity=".12" rx="14"') + txt(i * colW + 66, 22, w.icon + ' ' + T(w.name), LANG.i ? 13 : 11));
  LESSONS.forEach(l => l.pre.forEach(p => { const a = pos[p], b = pos[l.id]; if (!a || !b) return; const same = a[0] === b[0]; const d = same ? `M${a[0] - 50} ${a[1]}C${a[0] - 66} ${a[1]} ${b[0] - 66} ${b[1]} ${b[0] - 50} ${b[1]}` : `M${a[0]} ${a[1]}C${(a[0] + b[0]) / 2} ${a[1]} ${(a[0] + b[0]) / 2} ${b[1]} ${b[0]} ${b[1]}`; s += `<path class="edge e-${p} e-${l.id}" d="${d}" fill="none" stroke="#9aa4c7" stroke-width="1.4" opacity=".55"/>`; }));
  const col = { done: '#bbf7d0', doing: '#fde68a', weak: '#fecaca', new: '#ffffff' };
  LESSONS.forEach(l => { const [x, y] = pos[l.id], st = status(l); const name = T(l.title), max = LANG.i ? 8 : 18, lines = name.length <= max ? [name] : LANG.i ? [name.slice(0, max), name.slice(max, max * 2)] : (() => { const i = name.lastIndexOf(' ', max); const k = i > 4 ? i : max; return [name.slice(0, k), name.slice(k).trim().slice(0, max)]; })();
    s += `<g class="node" tabindex="0" role="button" data-id="${l.id}" aria-label="${esc(name)}">` + rect(x - 60, y - 24, 120, 48, col[st], `rx="12" stroke="${st === 'new' && ready(l) ? '#2563eb' : '#243056'}" stroke-width="${st === 'new' && ready(l) ? 2.5 : 1.2}"`) + txt(x, y - 7, l.icon, 13) + lines.map((t, i) => txt(x, y + 8 + i * 11, t, 10)).join('') + '</g>'; });
  const el = h('div', { class: 'cmap', html: `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${s}</svg>` });
  el.querySelectorAll('.node').forEach(n => { const open = () => { const id = n.dataset.id; el.querySelectorAll('.edge').forEach(e => e.classList.toggle('hi', e.classList.contains('e-' + id))); onTap(LESSON[id]); }; n.addEventListener('click', open); n.addEventListener('keydown', e => e.key === 'Enter' && open()); });
  return el;
}
function lessonPop(l) {
  const next = LESSONS.filter(x => x.pre.includes(l.id));
  const close = modal(`${l.icon} ${T(l.title)}`, h('p', {}, T(l.idea)), h('p', {}, h('b', {}, t2('Status: ', '状态：')), T(STATUS[status(l)])),
    l.pre.length ? h('p', {}, h('b', {}, t2('Builds on: ', '基础：')), l.pre.map(p => T(LESSON[p].title)).join(t2(', ', '、'))) : null,
    next.length ? h('p', {}, h('b', {}, t2('Leads to: ', '通向：')), next.map(x => T(x.title)).join(t2(', ', '、'))) : null,
    btn(t2('Open lesson', '打开课程'), () => { close(); go('lesson/' + l.id); }, 'primary'));
}
const legend = () => h('div', { class: 'row wrap' }, [['#bbf7d0', STATUS.done], ['#fde68a', STATUS.doing], ['#fecaca', STATUS.weak], ['#fff', STATUS.new], ['#2563eb', ['Ready to start (blue edge)', '可以开始（蓝框）']]].map(([c, n]) => h('span', { class: 'key', style: '--c:' + c }, T(n))));
function pMap(v) { v.append(h('h1', {}, t2('Concept map', '知识地图')), h('p', {}, t2('Lines show how ideas connect. Tap a topic. Swipe sideways to see every world.', '连线表示知识之间的关系。点一个主题查看。左右滑动可看全部世界。')), legend(), conceptMap(lessonPop)); }

/* ---------- lesson ---------- */
function mediaBlock(l) {
  const box = h('div');
  const q = encodeURIComponent((l.title[0].replace(/ 乘法表/, '')) + ' for kids maths');
  const links = h('ul', { class: 'links' });
  if (l.video) {
    const url = 'https://www.youtube.com/watch?v=' + l.video, frame = h('div');
    box.append(h('h3', {}, t2('🎬 Video', '🎬 视频')), h('p', {}, h('b', {}, VIDEOS[l.video])), frame);
    if (online() && location.protocol.startsWith('http')) frame.append(btn(t2('▶ Play here', '▶ 在这里播放'), () => { frame.innerHTML = ''; frame.append(h('div', { class: 'vbox' }, h('iframe', { src: 'https://www.youtube-nocookie.com/embed/' + l.video, title: VIDEOS[l.video], allow: 'encrypted-media; picture-in-picture', allowfullscreen: true, referrerpolicy: 'strict-origin-when-cross-origin' }))); }, 'soft'));
    box.append(h('p', {}, h('a', { href: url, target: '_blank', rel: 'noopener' }, t2('Watch on YouTube ↗', '在 YouTube 观看 ↗'))));
  } else box.append(h('h3', {}, t2('🎬 Videos', '🎬 视频')), h('p', {}, h('a', { href: 'https://www.youtube.com/results?search_query=' + q, target: '_blank', rel: 'noopener' }, t2('Search YouTube for this topic ↗', '在 YouTube 搜索这个主题 ↗'))));
  links.append(h('li', {}, h('a', { href: 'https://en.wikipedia.org/w/index.php?search=' + encodeURIComponent(l.wiki), target: '_blank', rel: 'noopener' }, 'Wikipedia: ' + l.wiki + ' ↗')),
    h('li', {}, h('a', { href: 'https://zh.wikipedia.org/w/index.php?search=' + encodeURIComponent(l.title[1].replace('乘法表', '九九乘法表').split(/[（：:&]/)[0]), target: '_blank', rel: 'noopener' }, t2('Chinese Wikipedia search ↗', '中文维基百科搜索 ↗'))),
    l.video ? h('li', {}, h('a', { href: 'https://www.youtube.com/results?search_query=' + q, target: '_blank', rel: 'noopener' }, t2('More videos (YouTube search) ↗', '更多视频（YouTube 搜索）↗'))) : null,
    h('li', {}, h('a', { href: 'https://www.khanacademy.org/math', target: '_blank', rel: 'noopener' }, t2('Khan Academy maths ↗', '可汗学院数学 ↗'))));
  box.append(h('h3', {}, t2('🔗 Learn more', '🔗 延伸阅读')), links, h('small', {}, t2('Links open outside this course. Ask a grown-up first.', '链接会离开本课程，请先问大人。')));
  return box;
}
function photoBlock(l) {
  const box = h('figure', { class: 'photo' }, h('div', { html: scene(WORLDS.find(w => w.id === l.world).color, l.icon, l.id.charCodeAt(1)) }));
  if (online() && G.fetch) fetch('https://en.wikipedia.org/api/rest_v1/page/summary/' + encodeURIComponent(l.wiki.replace(/ /g, '_')))
    .then(r => r.ok ? r.json() : null).then(j => {
      const src = j && j.thumbnail && j.thumbnail.source; if (!src || !/^https:\/\/upload\.wikimedia\.org\//.test(src)) return;
      const img = h('img', { src, alt: j.title, loading: 'lazy' });
      img.onload = () => { box.innerHTML = ''; box.append(img, h('figcaption', {}, t2('Picture from the Wikipedia article ', '图片来自维基百科条目 '), h('a', { href: 'https://en.wikipedia.org/wiki/' + encodeURIComponent(j.title.replace(/ /g, '_')), target: '_blank', rel: 'noopener' }, j.title))); };
    }).catch(() => {});
  return box;
}
function stepper(l) {
  let i = 0, timer = null; const pic = h('div', { class: 'stage' }), text = h('p', { class: 'steptext', 'aria-live': 'polite' }), dots = h('div', { class: 'dots' });
  const show = n => { i = (n + l.why.length) % l.why.length; const s = l.why[i]; pic.innerHTML = s[2](); text.textContent = `${i + 1}. ${T([s[0], s[1]])}`; dots.innerHTML = l.why.map((_, j) => `<i class="${j === i ? 'on' : ''}"></i>`).join(''); };
  const stop = () => { clearInterval(timer); timer = null; play.textContent = t2('▶ Auto play', '▶ 自动播放'); };
  const play = btn('', () => { if (timer) return stop(); show(0); play.textContent = t2('⏸ Pause', '⏸ 暂停'); timer = setInterval(() => { if (!pic.isConnected) return clearInterval(timer); if (i === l.why.length - 1) return stop(); show(i + 1); }, 3500); });
  const w = h('div', {}, pic, text, dots, h('div', { class: 'row' }, btn('◀', () => { stop(); show(i - 1); }), btn('▶', () => { stop(); show(i + 1); }), play, btn('🔊', () => say(T([l.why[i][0], l.why[i][1]])))));
  stop(); show(0); return w;
}
function pLesson(v, id, tab) {
  const l = LESSON[id] || LESSONS[0], w = WORLDS.find(x => x.id === l.world); tab = tab || 'idea';
  kid().seen[l.id] = 1; persist();
  v.append(h('button', { type: 'button', class: 'back', onclick: () => go('world/' + w.id) }, '‹ ' + T(w.name)), h('h1', {}, `${l.icon} ${T(l.title)}`), h('p', { class: 'muted' }, `${T(LEVELS[l.level - 1])} · ${starStr(starsOf(l.id))}`));
  const TABS = [['idea', ['💡 Idea', '💡 认识']], ['why', ['🎞️ Why', '🎞️ 为什么']], ['lab', ['🧪 Play', '🧪 动手']], ['try', ['✏️ Practise', '✏️ 练习']], ['more', ['🎬 More', '🎬 更多']]];
  v.append(h('div', { class: 'tabs', role: 'tablist' }, TABS.map(([k, n]) => h('button', { type: 'button', role: 'tab', 'aria-selected': k === tab ? 'true' : 'false', onclick: () => { swap('lesson/' + l.id + '/' + k); } }, T(n)))));
  const c = h('section', { class: 'card' }); v.append(c);
  const nextTab = k => btn(t2('Next ▶', '下一步 ▶'), () => swap('lesson/' + l.id + '/' + k), 'primary');
  if (tab === 'idea') {
    c.append(photoBlock(l), h('p', { class: 'lead' }, T(l.idea)), h('button', { type: 'button', class: 'btn tiny', onclick: () => say(T(l.idea)) }, t2('🔊 Read to me', '🔊 读给我听')),
      h('h3', {}, t2('Key words (tap)', '关键词（点一点）')), h('div', { class: 'row wrap' }, l.words.map(w2 => btn(LANG.i ? `${w2[1]} ${w2[0]}` : `${w2[0]} ${w2[1]}`, () => modal(`${w2[0]} · ${w2[1]}`, h('p', {}, w2[2]), h('p', {}, w2[3])), 'word'))),
      h('h3', {}, t2('🌏 In real life', '🌏 生活中的数学')), h('p', {}, T(l.life)), h('h3', {}, t2('🛤️ Two ways to think', '🛤️ 两种方法')), h('div', { class: 'methods' }, l.methods.map((m, i) => h('div', {}, h('b', {}, t2('Method ', '方法 ') + (i + 1)), h('p', {}, T(m))))),
      l.pre.length ? h('p', { class: 'muted' }, t2('Builds on: ', '先学：'), l.pre.map(p => h('button', { type: 'button', class: 'linkbtn', onclick: () => go('lesson/' + p) }, T(LESSON[p].title)))) : null, nextTab('why'));
  } else if (tab === 'why') c.append(h('h3', {}, t2('Why does it work?', '为什么是这样？')), stepper(l), nextTab('lab'));
  else if (tab === 'lab') { const box = h('div', { class: 'lab' }); c.append(h('h3', {}, t2('Try it yourself', '自己动手试一试')), box, nextTab('try'));
    const spec = [].concat(l.lab); if (spec[0] && LAB[spec[0]]) LAB[spec[0]](box, spec[1]); }
  else if (tab === 'try') { const k = kid(), s = k.skills[l.id];
    c.append(h('h3', {}, t2('Practice missions', '练习任务')), h('p', {}, t2('5 questions. Stars come from first-try answers. No clock!', '5 道题。第一次就答对可得星。不限时！')), h('p', {}, s ? t2(`You have answered ${s.n}, ${Math.round(s.c / s.n * 100)}% correct. Current difficulty ${s.d}/3.`, `已答 ${s.n} 题，正确率 ${Math.round(s.c / s.n * 100)}%。当前难度 ${s.d}/3。`) : ''),
      h('div', { class: 'row wrap' }, btn(t2('⭐ Start mission', '⭐ 开始任务'), () => go('quiz/mission/' + l.id), 'primary big'), btn(t2('♾️ Endless practice', '♾️ 无限练习'), () => go('quiz/endless/' + l.id), 'soft big'))); }
  else c.append(mediaBlock(l));
}

/* ---------- practice engine ---------- */
const startLevel = id => { const l = LESSON[id], k = kid(), s = skillOf(k, id); if (!s.n) s.d = k.level > l.level ? 2 : 1; return s.d; };
function makeQuestion(id, d) { const q = GEN[id](d || startLevel(id)); q.lesson = id; q.d = d; return q; }
function checkAnswer(q, val) {
  if (q.t === 'mc') return String(val) === String(q.a);
  if (q.t === 'frac') { const [n, d] = val; if (!(d > 0) || !Number.isInteger(n) || !Number.isInteger(d)) return false; return n * q.a[1] === d * q.a[0] && (!q.simplest || gcd(n, d) === 1); }
  if (q.t === 'time') return val[0] === q.a[0] && val[1] === q.a[1];
  return Number.isFinite(val) && Math.abs(val - q.a) < 0.0005;
}
const showAnswer = q => q.t === 'mc' ? T(q.o.find(o => String(o[0]) === String(q.a))[1]) : q.t === 'frac' ? q.a.join('/') : q.t === 'time' ? (q.h24 ? ord(q.a) : `${q.a[0]}:${pad(q.a[1])}`) : (q.pre || '') + (q.pre === 'RM' ? q.a.toFixed(2) : fnum(q.a)) + (q.suf ? ' ' + T(q.suf) : '');
function answerPad(q, submit) {
  const wrap = h('div', { class: 'answer' });
  if (q.t === 'mc') { wrap.append(h('div', { class: 'choices' }, q.o.map(o => btn(T(o[1]), e => submit(o[0], e.currentTarget), 'choice')))); return wrap; }
  const n = q.t === 'num' ? 1 : 2, fields = []; let cur = 0;
  const labels = q.t === 'frac' ? [t2('top', '分子'), t2('bottom', '分母')] : [t2('hour', '时'), t2('minutes', '分')];
  const row = h('div', { class: 'fields' });
  for (let i = 0; i < n; i++) { const inp = h('input', { type: 'text', inputmode: 'none', autocomplete: 'off', 'aria-label': n === 1 ? t2('your answer', '你的答案') : labels[i], placeholder: n === 1 ? '?' : labels[i], onfocus: () => cur = i, onkeydown: e => { if (e.key === 'Enter') { e.preventDefault(); send(); } }, oninput: e => e.target.value = e.target.value.replace(/[^0-9.\-]/g, '') }); fields.push(inp); if (i) row.append(h('b', {}, q.t === 'frac' ? '/' : ':')); if (!i && q.pre) row.append(h('b', {}, q.pre)); row.append(inp); }
  if (q.suf) row.append(h('b', {}, Array.isArray(q.suf) ? T(q.suf) : q.suf));
  const send = () => { const raw = fields.map(f => f.value.trim()); if (raw.some(x => x === '')) { toast(t2('Type your answer first.', '请先输入答案。')); return; } const nums = raw.map(Number); submit(n === 1 ? nums[0] : nums, null); };
  const key = c => { const f = fields[cur]; if (c === '⌫') f.value = f.value.slice(0, -1); else if (c === '±') f.value = f.value.startsWith('-') ? f.value.slice(1) : '-' + f.value; else if (c === '⇥') { cur = (cur + 1) % n; fields[cur].focus(); return; } else if (f.value.length < 9) f.value += c; beep(520, 0.03); };
  wrap.append(row, h('div', { class: 'keypad' }, ['1', '2', '3', '4', '5', '6', '7', '8', '9', n > 1 ? '⇥' : '.', '0', '⌫'].map(c => btn(c, () => key(c), 'key'))), h('div', { class: 'row' }, q.t === 'num' && (q.lesson === 'n4' || q.lesson === 'n6') ? btn('± ' + t2('minus', '负号'), () => key('±')) : null, btn(t2('✔ Check', '✔ 检查'), send, 'primary big grow')));
  wrap.lock = () => wrap.querySelectorAll('input,button').forEach(x => x.disabled = true);
  return wrap;
}
/* cfg: {title, next(i) -> question, total (0 = endless), hints, tries, onDone(score), onAnswer(ok) , turn()} */
function runQuiz(v, cfg) {
  let i = 0, score = 0, pts = 0; const host = h('div'); v.append(host);
  const step = () => {
    host.innerHTML = '';
    if (cfg.total && i >= cfg.total) return cfg.onDone(score, host, pts);
    const q = cfg.next(i), k = kid(); G.__q = q; let tries = 0, used = 0, done = false;
    const fb = h('div', { class: 'feedback', 'aria-live': 'assertive' }), hints = h('div', { class: 'hints' });
    const nextBtn = btn(t2('Next ▶', '下一题 ▶'), () => { i++; step(); }, 'primary big'); nextBtn.hidden = true;
    const pad2 = answerPad(q, (val, el) => {
      if (done) return;
      const ok = checkAnswer(q, val); tries++;
      if (tries === 1 && !cfg.noRecord) record(k, q.lesson, ok, { hints: used, q: q.q[0].slice(0, 120) });
      if (ok) {
        done = true; if (tries === 1) { score++; pts += used ? 1 : 2; }
        chime(true); fb.className = 'feedback good'; fb.innerHTML = `<span>${guide(k.avatar, 'cheer', 'mini')}</span><div><b>${pick([t2('Brilliant!', '太棒了！'), t2('You got it!', '答对了！'), t2('Great thinking!', '想得好！'), t2('Yes!', '正确！')])}</b><p></p></div>`; fb.querySelector('p').textContent = T(q.e);
        if (el) el.classList.add('right'); if (tries > 1 && !cfg.noRecord) { k.xp += 3; celebrate(checkBadges(k, { persisted: true })); }
      } else {
        chime(false); if (el) { el.classList.add('wrong'); el.disabled = true; }
        const tip = q.w && q.w[String(Array.isArray(val) ? val.join('/') : val)];
        const limit = cfg.tries || 2;
        if (tries >= limit || (q.t === 'mc' && q.o.length <= tries + 1)) {
          done = true; fb.className = 'feedback learn'; fb.innerHTML = `<span>${guide(k.avatar, 'happy', 'mini')}</span><div><b></b><p></p></div>`; fb.querySelector('b').textContent = t2('Good try! The answer is ', '很好的尝试！答案是 ') + showAnswer(q); fb.querySelector('p').textContent = (tip ? T(tip) + ' ' : '') + T(q.e);
        } else {
          fb.className = 'feedback learn'; fb.innerHTML = `<span>${guide(k.avatar, 'think', 'mini')}</span><div><b></b><p></p></div>`; fb.querySelector('b').textContent = t2('Not yet — have another go!', '还差一点——再试一次！'); fb.querySelector('p').textContent = tip ? T(tip) : cfg.hints === false ? '' : T(q.h[0]);
        }
      }
      if (cfg.onAnswer) cfg.onAnswer(ok, tries, done);
      if (!cfg.noRecord) { celebrate(checkBadges(k)); persist(); header(); }
      if (done) { if (pad2.lock) pad2.lock(); else pad2.querySelectorAll('button').forEach(b => { b.disabled = true; if (String(b.textContent) === showAnswer(q)) b.classList.add('right'); }); nextBtn.hidden = false; nextBtn.focus(); }
    });
    const hintBtn = btn(t2('💡 Hint', '💡 提示'), () => { if (used >= q.h.length) return; hints.append(h('p', {}, '💡 ' + T(q.h[used]))); used++; if (used >= q.h.length) hintBtn.disabled = true; }, 'soft');
    const l = LESSON[q.lesson];
    host.append(h('section', { class: 'card q' },
      h('div', { class: 'qhead' }, h('span', {}, `${cfg.title}${cfg.turn ? ' · ' + cfg.turn(i) : ''}`), h('span', {}, cfg.total ? `${i + 1}/${cfg.total}` : `#${i + 1}`)),
      cfg.total ? bar(i / cfg.total, 'var(--blue)') : null,
      h('small', { class: 'muted' }, `${l.icon} ${T(l.title)}`), h('h2', { class: 'qtext' }, T(q.q)), btn('🔊', () => say(T(q.q)), 'tiny say'),
      q.fig ? h('div', { class: 'stage', html: q.fig }) : null, q.solid ? (() => { const d = h('div'); setTimeout(() => d.isConnected && view3d(d, () => SOLID_VIEW[q.solid][1]()), 0); return d; })() : null,
      pad2, cfg.hints === false ? null : h('div', {}, hintBtn, hints), fb, h('div', { class: 'row' }, nextBtn, h('button', { type: 'button', class: 'linkbtn', onclick: () => go('lesson/' + q.lesson + '/why') }, t2('Show me why', '看看为什么')))));
    G.scrollTo(0, 0);
  };
  step();
}
function endCard(host, mood, title, lines, buttons) {
  host.append(h('section', { class: 'card center' }, h('div', { html: guide(kid().avatar, mood) }), h('h2', {}, title), lines.map(x => h('p', {}, x)), h('div', { class: 'row wrap centerrow' }, buttons)));
}
function pQuiz(v, mode, arg) {
  const k = kid();
  if (mode === 'mission' && LESSON[arg]) runQuiz(v, { title: t2('⭐ Mission', '⭐ 任务'), total: 5, next: () => makeQuestion(arg), onDone: (score, host) => {
    const s = score === 5 ? 3 : score === 4 ? 2 : score === 3 ? 1 : 0; k.stars[arg] = Math.max(k.stars[arg] || 0, s); celebrate(checkBadges(k)); persist(); header(); if (s) confetti();
    const nx = recommend(1)[0];
    endCard(host, s ? 'cheer' : 'happy', s ? starStr(s) : t2('Keep going!', '继续加油！'), [t2(`${score} of 5 right first time.`, `5 题中第一次答对 ${score} 题。`), s ? '' : t2('Every mistake helps your brain grow. Look at "Why" and try again.', '每个错误都让大脑成长。看看"为什么"，再试一次。')],
      [btn(t2('Try again', '再来一次'), () => render(), 'soft'), btn(t2('Why it works', '看原理'), () => go('lesson/' + arg + '/why'), 'soft'), nx ? btn(t2('Next: ', '下一个：') + T(nx.l.title), () => go('lesson/' + nx.l.id), 'primary') : null]); } });
  else if (mode === 'endless' && LESSON[arg]) runQuiz(v, { title: t2('♾️ Practice', '♾️ 练习'), total: 0, next: () => makeQuestion(arg) });
  else if (mode === 'boss' && WORLDS.some(w => w.id === arg)) { const ls = shuffle(worldLessons(arg)); runQuiz(v, { title: t2('🛡️ Challenge', '🛡️ 挑战'), total: 10, hints: false, tries: 1, next: i => makeQuestion(ls[i % ls.length].id), onDone: (score, host) => {
    k.boss[arg] = Math.max(k.boss[arg] || 0, score); celebrate(checkBadges(k)); persist(); if (score >= 7) confetti();
    endCard(host, score >= 7 ? 'cheer' : 'happy', `${score}/10`, [score >= 7 ? t2('The gate is open! 🛡️', '过关啦！🛡️') : t2('So close! Practise a little, then come back.', '就差一点！练一练再来。')], [btn(t2('Again', '再挑战'), () => render(), 'soft'), btn(t2('Back to the world', '回到世界'), () => go('world/' + arg), 'primary')]); } }); }
  else if (mode === 'olympiad') { const os = shuffle(worldLessons('o')); runQuiz(v, { title: t2('🏔️ Olympiad', '🏔️ 奥数'), total: 6, next: i => makeQuestion(os[i % os.length].id), onDone: (score, host) => { celebrate(checkBadges(k)); persist(); endCard(host, 'cheer', t2(`${score}/6 solved first time`, `第一次解出 ${score}/6`), [t2('Olympiad problems are meant to make you think. Thinking is winning.', '奥数题就是让人动脑的。肯思考就是赢。')], [btn(t2('More problems', '再来一组'), () => render(), 'primary'), btn(t2('Home', '回首页'), () => go('home'), 'soft')]); } }); }
  else if (mode === 'review') {
    let ids = LESSONS.filter(l => due(k, l.id)).sort((a, b) => k.skills[a.id].m - k.skills[b.id].m).map(l => l.id);
    if (!ids.length) { endCard(v, 'happy', t2('Nothing to revise right now', '现在没有要复习的'), [t2('Topics come back here on the day you are likely to start forgetting them.', '快要忘记的时候，知识点会回到这里。')], [btn(t2('Find a mission', '去做任务'), () => go('home'), 'primary')]); return; }
    ids = ids.slice(0, 8); const total = Math.max(5, ids.length);
    runQuiz(v, { title: t2('🔁 Revision', '🔁 复习'), total, next: i => makeQuestion(ids[i % ids.length]), onDone: (score, host) => { celebrate(checkBadges(k, { review: true })); persist(); confetti(); endCard(host, 'cheer', `${score}/${total}`, [t2('Revision done. Your memory just got stronger!', '复习完成，记得更牢了！')], [btn(t2('Home', '回首页'), () => go('home'), 'primary')]); } });
  } else go('play');
}

/* ---------- games ---------- */
function gameOver(v, id, score, better) {
  const k = kid(), best = k.best[id] || 0; if (better === undefined ? score > best : better) k.best[id] = score; persist(); confetti();
  v.innerHTML = ''; endCard(v, 'cheer', t2(`Score: ${score}`, `得分：${score}`), [t2(`Your best: ${k.best[id] || score}`, `最高纪录：${k.best[id] || score}`)], [btn(t2('Play again', '再玩一次'), () => render(), 'primary'), btn(t2('All games', '其他游戏'), () => go('play'), 'soft')]);
}
G.onGameWin = (id, score) => { const k = kid(); if (score > (k.best[id] || 0)) { k.best[id] = score; persist(); } confetti(); };
/* every solution of the "make 24" style puzzle, used so that each deal is solvable */
function solve(nums, target) {
  if (nums.length === 1) return Math.abs(nums[0].v - target) < 1e-9 ? nums[0].s : null;
  for (let i = 0; i < nums.length; i++) for (let j = 0; j < nums.length; j++) { if (i === j) continue; const a = nums[i], b = nums[j], rest = nums.filter((_, x) => x !== i && x !== j);
    for (const [o, v] of [['+', a.v + b.v], ['−', a.v - b.v], ['×', a.v * b.v], ['÷', b.v ? a.v / b.v : null]]) { if (v === null) continue; const r = solve(rest.concat({ v, s: `(${a.s} ${o} ${b.s})` }), target); if (r) return r; } }
  return null;
}
const GAMES = {
  balloons: [['🎈', 'Times-table balloons', '乘法气球'], v => { let n = 0, score = 0; const host = h('div'); v.append(host);
    const round = () => { if (n >= 10) return gameOver(v, 'balloons', score); const max = kid().level >= 3 ? 12 : 9, a = ri(2, max), b = ri(2, 9), ans = a * b; const opts = new Set([ans]); while (opts.size < 6) { const x = pick([ans + a, ans - a, ans + b, ans - b, ans + 1, ans - 1, ans + 10, ri(4, 90)]); if (x > 0) opts.add(x); } let missed = false;
      host.innerHTML = ''; host.append(h('h2', { class: 'center' }, `${a} × ${b} = ?`), h('p', { class: 'center muted' }, `${n + 1}/10 · ⭐ ${score}`), h('div', { class: 'sky' }, shuffle([...opts]).map((x, i) => h('button', { type: 'button', class: 'balloon', style: `--c:${PAL[i]};animation-delay:${i * 0.3}s`, onclick: e => { if (x === ans) { chime(true); if (!missed) score++; e.currentTarget.classList.add('popped'); n++; setTimeout(round, 450); } else { missed = true; chime(false); e.currentTarget.disabled = true; } } }, x)))); };
    round(); }],
  frog: [['🐸', 'Number-line frog', '数线青蛙'], v => { let n = 0, score = 0; const host = h('div'); v.append(host);
    const round = () => { if (n >= 5) return gameOver(v, 'frog', score); const goal = ri(12, 99), start = ri(0, 9); let at = start, moves = 0; const d = goal - start; const best = (() => { let b = 99; for (let t = 0; t <= 12; t++) b = Math.min(b, t + Math.abs(d - 10 * t)); return b; })();
      const st = stage(), out = note(); const draw = () => { st.innerHTML = P.numline(0, 110, [], [at, goal]); out.textContent = t2(`Frog 🐸 at ${at} · lily pad at ${goal} · jumps ${moves} (best ${best})`, `青蛙 🐸 在 ${at} · 荷叶在 ${goal} · 跳了 ${moves} 次（最少 ${best}）`); };
      const jump = j => { if (at + j < 0 || at + j > 110) return; at += j; moves++; beep(400 + at * 3, 0.07); draw(); if (at === goal) { chime(true); score += moves <= best ? 2 : 1; n++; toast(moves <= best ? t2('Shortest way! +2', '最短路线！+2') : '+1'); setTimeout(round, 900); } };
      host.innerHTML = ''; host.append(h('p', { class: 'center muted' }, `${n + 1}/5 · ⭐ ${score}`), st, out, h('div', { class: 'row wrap centerrow' }, [-10, -1, 1, 10].map(j => btn((j > 0 ? '+' : '−') + Math.abs(j), () => jump(j), 'big')))); draw(); };
    round(); }],
  cashier: [['🧾', 'Shop cashier', '小小收银员'], v => { let n = 0, score = 0; const host = h('div'); v.append(host);
    const round = () => { if (n >= 5) return gameOver(v, 'cashier', score); const price = kid().level <= 1 ? ri(1, 9) * 100 : ri(11, 190) * 10, paid = price < 1000 ? 1000 : 2000; let given = [], missed = false; const out = note(), tray = h('div', { class: 'tray' }), counter = h('div', { class: 'basket' });
      const draw = () => { counter.innerHTML = ''; given.forEach((c, i) => counter.append(h('button', { type: 'button', class: 'cash', html: money(c), 'aria-label': rm(c), onclick: () => { given.splice(i, 1); draw(); } }))); out.textContent = t2(`Change in your hand: ${rm(given.reduce((a, b) => a + b, 0))}`, `手里的找零：${rm(given.reduce((a, b) => a + b, 0))}`); };
      [10, 20, 50, 100, 500, 1000].forEach(c => tray.append(h('button', { type: 'button', class: 'cash', html: money(c), 'aria-label': rm(c), onclick: () => { given.push(c); beep(500, 0.04); draw(); } })));
      host.innerHTML = ''; host.append(h('p', { class: 'center muted' }, `${n + 1}/5 · ⭐ ${score}`), h('h2', { class: 'center' }, t2(`The bill is ${rm(price)}. The customer pays ${rm(paid)}.`, `账单 ${rm(price)}，顾客付 ${rm(paid)}。`)), tray, counter, out,
        btn(t2('Hand over the change', '把零钱交给顾客'), () => { const got = given.reduce((a, b) => a + b, 0); if (got === paid - price) { chime(true); if (!missed) score++; n++; toast(t2('Exactly right!', '分毫不差！')); setTimeout(round, 800); } else { missed = true; chime(false); toast(got > paid - price ? t2('That is too much change.', '找多了。') : t2('Not enough yet.', '还不够。')); } }, 'primary big')); draw(); };
    round(); }],
  clockset: [['🕰️', 'Set the clock', '拨时钟'], v => { let n = 0, score = 0; const host = h('div'); v.append(host);
    const round = () => { if (n >= 5) return gameOver(v, 'clockset', score); const step = kid().level <= 1 ? 30 : 5, goal = ri(1, 12) * 60 % 720 + ri(0, 60 / step - 1) * step; let cur = 0, missed = false; const st = stage(); const draw = () => st.innerHTML = P.clock(Math.floor(cur / 60), cur % 60, 'pic clockfig');
      const add = d => { cur = (cur + d + 720) % 720; draw(); beep(520, 0.03); };
      host.innerHTML = ''; host.append(h('p', { class: 'center muted' }, `${n + 1}/5 · ⭐ ${score}`), h('h2', { class: 'center' }, t2('Set the clock to ', '把时钟拨到 ') + `${Math.floor(goal / 60) || 12}:${pad(goal % 60)}`), st, h('div', { class: 'row wrap centerrow' }, [[60, t2('+1 hour', '+1 时')], [30, t2('+30 min', '+30 分')], [5, t2('+5 min', '+5 分')], [-5, t2('−5 min', '−5 分')]].map(([d, l]) => btn(l, () => add(d)))),
        btn(t2('✔ Check', '✔ 检查'), () => { if (cur === goal) { chime(true); if (!missed) score++; n++; setTimeout(round, 500); } else { missed = true; chime(false); toast(t2('Check the short hand and the long hand.', '再看看时针和分针。')); } }, 'primary big')); draw(); };
    round(); }],
  target: [['🎯', 'Target number (make it!)', '凑数字（算 24）'], v => { const host = h('div'); v.append(host); let solved = 0;
    const round = () => { const easy = kid().level <= 2, target = easy ? 10 : 24; let nums, sol; do { nums = Array.from({ length: easy ? 3 : 4 }, () => ri(1, easy ? 6 : 9)); sol = solve(nums.map(x => ({ v: x, s: String(x) })), target); } while (!sol);
      let cards = nums.map(x => ({ v: x, s: String(x) })), sel = null, op = null; const area = h('div', { class: 'row wrap centerrow' }), out = note();
      const draw = () => { area.innerHTML = ''; cards.forEach((c, i) => area.append(btn(Number.isInteger(c.v) ? c.v : c.v.toFixed(2), () => tap(i), 'numcard' + (sel === i ? ' on' : '')))); };
      const tap = i => { if (sel === null || op === null) { sel = i; draw(); return; } if (i === sel) { sel = null; draw(); return; } const a = cards[sel], b = cards[i]; const val = op === '+' ? a.v + b.v : op === '−' ? a.v - b.v : op === '×' ? a.v * b.v : b.v ? a.v / b.v : null; if (val === null) return toast(t2('Cannot divide by zero.', '不能除以零。')); cards = cards.filter((_, x) => x !== i && x !== sel); cards.push({ v: val, s: `(${a.s} ${op} ${b.s})` }); sel = null; op = null; draw();
        if (cards.length === 1) { if (Math.abs(val - target) < 1e-9) { chime(true); confetti(); solved++; kid().best.target = Math.max(kid().best.target || 0, solved); persist(); out.textContent = t2('You made it: ', '成功：') + cards[0].s; } else { chime(false); out.textContent = t2('Not the target. Reset and try another way.', '不是目标数。重来，换个办法。'); } } };
      host.innerHTML = ''; host.append(h('h2', { class: 'center' }, t2(`Use every card once to make ${target}`, `每张牌用一次，算出 ${target}`)), h('p', { class: 'center muted' }, t2('Tap a number, a sign, then another number.', '先点一个数，再点符号，再点另一个数。') + ` · ⭐ ${solved}`), area, h('div', { class: 'row centerrow' }, ['+', '−', '×', '÷'].map(o => btn(o, e => { op = o; e.currentTarget.parentNode.querySelectorAll('button').forEach(b => b.classList.remove('on')); e.currentTarget.classList.add('on'); }, 'big'))), out,
        h('div', { class: 'row wrap centerrow' }, btn(t2('Reset', '重来'), () => { cards = nums.map(x => ({ v: x, s: String(x) })); sel = op = null; out.textContent = ''; draw(); }), btn(t2('Show one answer', '看一个答案'), () => out.textContent = sol.slice(1, -1) + ' = ' + target), btn(t2('Next puzzle', '下一题'), round, 'primary'))); draw(); };
    round(); }],
  memory: [['🧠', 'Fraction memory match', '分数记忆配对'], v => { const fr = shuffle([[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [2, 5], [5, 6], [3, 8]]).slice(0, 6); const cards = shuffle(fr.flatMap(([a, b], i) => [{ k: i, html: P.pie(b, a) }, { k: i, html: `<b class="bignum">${a}/${b}</b>` }])); let open = [], found = 0, turns = 0, busy = false; const out = note();
    const grid = h('div', { class: 'memory' }, cards.map(c => h('button', { type: 'button', 'aria-label': t2('card', '卡片'), onclick: e => { const el = e.currentTarget; if (busy || el.classList.contains('up')) return; el.classList.add('up'); el.innerHTML = c.html; open.push([c, el]); beep(440, 0.05); if (open.length === 2) { turns++; out.textContent = t2('Turns: ', '翻牌次数：') + turns; if (open[0][0].k === open[1][0].k) { chime(true); open.forEach(o => o[1].classList.add('matched')); open = []; if (++found === 6) setTimeout(() => gameOver(v, 'memory', Math.max(1, 100 - (turns - 6) * 5)), 700); } else { busy = true; setTimeout(() => { open.forEach(o => { o[1].classList.remove('up'); o[1].textContent = '❓'; }); open = []; busy = false; }, 1000); } } } }, '❓')));
    v.append(h('p', { class: 'center' }, t2('Match each picture with its fraction.', '把图和对应的分数配成对。')), grid, out); }],
  hanoi: [['🗼', 'Tower of Hanoi', '汉诺塔'], v => { v.append(h('section', { class: 'card' }, hanoiGame(3))); }],
  sprint: [['🤖', 'Race your best (no timer pressure)', '挑战自己（不催时间）'], v => { const k = kid(); const pool = LESSONS.filter(l => l.level <= k.level && ['n', 'a', 'f', 'm'].includes(l.world)); const best = k.best.sprint || 0;
    v.append(h('p', {}, t2(`Bolt's score to beat (your own best): ${best} of 20 points. Right first time = 2 points, with a hint = 1.`, `要超越的分数（你的最好成绩）：${best}/20。第一次就答对 2 分，用提示 1 分。`)));
    runQuiz(v, { title: t2('🤖 Challenge', '🤖 挑战'), total: 10, next: () => makeQuestion(pick(pool).id), onDone: (score, host, pts) => { celebrate(checkBadges(k)); gameOver(host, 'sprint', pts); } }); }],
  duel: [['🤝', 'Two-player duel', '双人对战'], v => { const sc = [0, 0]; const names = [t2('Player 1', '玩家一'), t2('Player 2', '玩家二')];
    v.append(h('p', {}, t2('Take turns on one device. 5 questions each. Cheer for each other!', '两人轮流用一台设备，每人 5 题。互相打气！')));
    const pool = LESSONS.filter(l => l.level <= kid().level && ['n', 'a', 'g', 't'].includes(l.world)); let cur = 0;
    runQuiz(v, { title: t2('🤝 Duel', '🤝 对战'), total: 10, noRecord: true, tries: 1, turn: i => names[i % 2], next: i => { cur = i % 2; return makeQuestion(pick(pool).id, 1 + (kid().level > 2 ? 1 : 0)); }, onAnswer: ok => { if (ok) sc[cur]++; }, onDone: (s, host) => { confetti(); endCard(host, 'cheer', `${names[0]} ${sc[0]} : ${sc[1]} ${names[1]}`, [sc[0] === sc[1] ? t2('A draw — well played both!', '平局——两位都很棒！') : t2(`${names[sc[0] > sc[1] ? 0 : 1]} wins this round. Well played both!`, `${names[sc[0] > sc[1] ? 0 : 1]} 本局胜出。两位都很棒！`)], [btn(t2('Play again', '再来一局'), () => render(), 'primary')]); } }); }]
};
function pPlay(v) {
  const k = kid();
  v.append(h('h1', {}, t2('Play', '游戏')), h('div', { class: 'grid' }, Object.entries(GAMES).map(([id, g]) => h('button', { type: 'button', class: 'lcard', onclick: () => go('game/' + id) }, h('span', { class: 'ic' }, g[0][0]), h('span', { class: 'tx' }, h('b', {}, t2(g[0][1], g[0][2])), h('small', {}, k.best[id] ? t2('Best: ', '最高：') + k.best[id] : t2('Play now', '马上玩')))))));
  v.append(h('h2', {}, t2('Challenges', '挑战')), h('div', { class: 'row wrap' }, btn(t2('🔁 Revision', '🔁 复习'), () => go('quiz/review'), 'soft big'), btn(t2('🏔️ Olympiad mission', '🏔️ 奥数任务'), () => go('quiz/olympiad'), 'soft big')),
    h('h3', {}, t2('World challenges', '世界挑战')), h('div', { class: 'row wrap' }, WORLDS.map(w => btn(`${w.icon} ${T(w.name)}${(k.boss[w.id] || 0) >= 7 ? ' 🛡️' : ''}`, () => go('quiz/boss/' + w.id), 'tiny'))));
}
function pGame(v, id) { const g = GAMES[id]; if (!g) return go('play'); v.append(h('button', { type: 'button', class: 'back', onclick: () => go('play') }, '‹ ' + t2('All games', '全部游戏')), h('h1', {}, `${g[0][0]} ${t2(g[0][1], g[0][2])}`)); g[1](v); }
function pMe(v) {
  const k = kid(), r = rankOf(k.xp);
  v.append(h('section', { class: 'card center' }, h('div', { html: guide(k.avatar, 'cheer') }), h('h1', {}, k.name || t2('Explorer', '探险家')), h('p', {}, `${r.icon} ${T(r.name)} · ${k.xp} XP · ⭐ ${Object.values(k.stars).reduce((a, b) => a + b, 0)}`)),
    h('h2', {}, t2('Badges', '徽章')), h('div', { class: 'badges' }, BADGES.map(b => h('div', { class: k.badges[b[0]] ? 'got' : '' }, h('span', {}, b[1]), h('b', {}, T(b[2])), h('small', {}, T(b[3]))))),
    h('h2', {}, t2('Ranks', '等级')), h('ul', {}, RANKS.map(x => h('li', {}, `${x[2]} ${T(x[1])} — ${x[0]} XP`))));
}

/* ---------- tools ---------- */
function calc(expr) {                     // + - × ÷ and brackets; no eval
  const s = expr.replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-').replace(/\s/g, ''); let i = 0;
  const num = () => { if (s[i] === '(') { i++; const v = add(); if (s[i] !== ')') throw new Error(); i++; return v; } if (s[i] === '-') { i++; return -num(); } const m = /^(\d+\.?\d*|\.\d+)/.exec(s.slice(i)); if (!m) throw new Error(); i += m[0].length; return +m[0]; };
  const mul = () => { let v = num(); while (s[i] === '*' || s[i] === '/') { const o = s[i++], b = num(); if (o === '/' && b === 0) throw new Error('zero'); v = o === '*' ? v * b : v / b; } return v; };
  const add = () => { let v = mul(); while (s[i] === '+' || s[i] === '-') { const o = s[i++], b = mul(); v = o === '+' ? v + b : v - b; } return v; };
  const v = add(); if (i !== s.length || !Number.isFinite(v)) throw new Error(); return +v.toPrecision(12);
}
function calculator() {
  let e = ''; const screen = h('output', { class: 'screen' }, '0'), w = h('div', { class: 'calc' }, screen);
  const press = c => { if (c === 'C') e = ''; else if (c === '⌫') e = e.slice(0, -1); else if (c === '=') { try { e = String(calc(e)); } catch (x) { screen.textContent = x.message === 'zero' ? t2('Cannot divide by 0', '不能除以 0') : t2('Check the sum', '算式有误'); return; } } else if (e.length < 40) e += c; screen.textContent = e || '0'; };
  w.append(h('div', { class: 'keypad four' }, ['C', '(', ')', '⌫', '7', '8', '9', '÷', '4', '5', '6', '×', '1', '2', '3', '−', '0', '.', '=', '+'].map(c => btn(c, () => press(c), 'key' + (c === '=' ? ' primary' : '')))));
  return w;
}
const numInput = (label, val, on) => h('label', { class: 'field' }, label, h('input', { type: 'number', inputmode: 'decimal', value: val, oninput: e => on(e.target.value === '' ? NaN : +e.target.value) }));
function changeTool() { let p = 3.6, q = 10; const out = note(); const upd = () => { const c = Math.round(q * 100) - Math.round(p * 100); out.textContent = !(p >= 0 && q >= 0) ? '' : c < 0 ? t2(`Still need RM${(-c / 100).toFixed(2)}`, `还差 RM${(-c / 100).toFixed(2)}`) : t2(`Change: RM${(c / 100).toFixed(2)}`, `找回：RM${(c / 100).toFixed(2)}`); }; const w = h('div', {}, numInput(t2('Price (RM)', '价钱 (RM)'), p, x => { p = x; upd(); }), numInput(t2('Paid (RM)', '付款 (RM)'), q, x => { q = x; upd(); }), out); upd(); return w; }
function discountTool() { let p = 50, d = 20; const out = note(); const upd = () => { out.textContent = p >= 0 && d >= 0 && d <= 100 ? t2(`You save RM${(p * d / 100).toFixed(2)} and pay RM${(p - p * d / 100).toFixed(2)}`, `省 RM${(p * d / 100).toFixed(2)}，实付 RM${(p - p * d / 100).toFixed(2)}`) : t2('Discount must be 0–100%', '折扣需在 0–100%'); }; const w = h('div', {}, numInput(t2('Price (RM)', '原价 (RM)'), p, x => { p = x; upd(); }), numInput(t2('Discount %', '折扣 %'), d, x => { d = x; upd(); }), out); upd(); return w; }
function fractionTool() { let a = 18, b = 24; const out = note(); const upd = () => { if (!Number.isInteger(a) || !Number.isInteger(b) || b === 0 || a < 0 || b < 0) { out.textContent = t2('Use whole numbers; the bottom cannot be 0.', '请用整数；分母不能为 0。'); return; } const g2 = gcd(a, b) || 1; out.textContent = `${a}/${b} = ${a / g2}/${b / g2} = ${+(a / b).toFixed(4)} = ${+(a / b * 100).toFixed(2)}%`; }; const w = h('div', {}, numInput(t2('Top', '分子'), a, x => { a = x; upd(); }), numInput(t2('Bottom', '分母'), b, x => { b = x; upd(); }), out); upd(); return w; }
function primeTool() { let n = 36; const out = note(); const upd = () => { if (!Number.isInteger(n) || n < 1 || n > 1000000) { out.textContent = t2('Enter a whole number from 1 to 1 000 000.', '请输入 1 到 1 000 000 的整数。'); return; } const f = []; for (let i = 1; i * i <= n; i++) if (n % i === 0) { f.push(i); if (i * i !== n) f.push(n / i); } f.sort((x, y) => x - y); out.textContent = t2(`Factors: ${f.join(', ')} → ${n === 1 ? '1 is neither prime nor composite' : f.length === 2 ? 'PRIME' : 'composite'}`, `因数：${f.join('、')} → ${n === 1 ? '1 既不是质数也不是合数' : f.length === 2 ? '质数' : '合数'}`); }; const w = h('div', {}, numInput(t2('Number', '数'), n, x => { n = x; upd(); }), out); upd(); return w; }
function pTools(v) {
  v.append(h('h1', {}, t2('Tools', '工具')));
  [['🧮', ['Calculator', '计算器'], calculator], ['📏', ['Unit converter', '单位换算'], unitConverter], ['🧾', ['Change calculator', '找零计算器'], changeTool], ['🏷️', ['Discount calculator', '折扣计算器'], discountTool], ['🍰', ['Fraction helper', '分数助手'], fractionTool], ['🔍', ['Factors & primes', '因数与质数'], primeTool], ['✖️', ['Times-table chart', '乘法表'], () => { const d = h('div'); LAB.tables(d); return d; }], ['🕰️', ['Practice clock', '练习时钟'], () => { const d = h('div'); LAB.clock(d); return d; }], ['🧊', ['3D shape viewer', '3D 图形'], () => { const d = h('div'); LAB.solids(d); return d; }]].forEach(([ic, name, make]) => {
    const body = h('div'); const det = h('details', { class: 'card', ontoggle: () => { if (det.open && !body.children.length) body.append(make()); } }, h('summary', {}, `${ic} ${T(name)}`), body); v.append(det); });
}

/* ---------- parent area ---------- */
let parentOpen = false;
function download(name, text) { try { const a = h('a', { href: URL.createObjectURL(new Blob([text], { type: 'application/json' })), download: name }); document.body.append(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000); return true; } catch (e) { return false; } }
function restore(text) { let o = null; try { o = cleanSave(JSON.parse(text)); } catch (e) { o = null; } if (!o) return false; SAVE = o; SAVE.started = true; LANG.i = SAVE.lang; persist(); return true; }
function pParents(v) {
  if (!parentOpen) {
    const a = ri(12, 19), b = ri(6, 9); let val = '';
    const enter = () => { if (+val === a * b) { parentOpen = true; render(); } else toast(t2('That is not it.', '答案不对。')); };
    v.append(h('section', { class: 'card center' }, h('h1', {}, t2('For grown-ups', '家长专区')), h('p', {}, t2(`To open, answer: ${a} × ${b} = ?`, `请回答：${a} × ${b} = ？`)), h('input', { type: 'number', inputmode: 'numeric', 'aria-label': 'answer', oninput: e => val = e.target.value, onkeydown: e => e.key === 'Enter' && enter() }), btn(t2('Open', '进入'), enter, 'primary')));
    return;
  }
  const k = kid(), skills = Object.entries(k.skills).filter(([id, s]) => s.n && LESSON[id]);
  const total = skills.reduce((a, [, s]) => a + s.n, 0), right = skills.reduce((a, [, s]) => a + s.c, 0);
  v.append(h('h1', {}, t2('Parent dashboard', '家长看板')));
  const kids = h('div', { class: 'row wrap' }, SAVE.kids.map((x, i) => btn(x.name || t2('Child ', '孩子 ') + (i + 1), () => { SAVE.cur = i; persist(); render(); }, 'tiny' + (i === SAVE.cur ? ' on' : ''))), SAVE.kids.length < 6 ? btn(t2('＋ Add child', '＋ 添加孩子'), () => { SAVE.kids.push(newKid('', 8)); SAVE.cur = SAVE.kids.length - 1; persist(); render(); }, 'tiny') : null);
  v.append(h('section', { class: 'card' }, h('h3', {}, t2('Child profile', '孩子档案')), kids,
    h('label', { class: 'field' }, t2('Name', '名字'), h('input', { type: 'text', maxlength: 20, value: k.name, onchange: e => { k.name = e.target.value.trim(); persist(); render(); } })),
    slider(['Age', '年龄'], 6, 12, k.age, x => { k.age = x; persist(); }),
    h('label', { class: 'field' }, t2('Difficulty level', '难度等级'), h('select', { onchange: e => { k.level = +e.target.value; persist(); } }, LEVELS.map((n, i) => h('option', { value: i + 1, selected: k.level === i + 1 }, T(n))))),
    h('div', { class: 'row wrap' }, AVATARS.map(a => btn(T(GUIDES[a].name), () => { k.avatar = a; persist(); render(); }, 'tiny' + (k.avatar === a ? ' on' : ''))))));
  const days = Array.from({ length: 14 }, (_, i) => addDays(today(), i - 13));
  v.append(h('section', { class: 'card' }, h('h3', {}, t2('Summary', '总览')), h('div', { class: 'stats' }, [[total, t2('questions', '题数')], [total ? Math.round(right / total * 100) + '%' : '—', t2('first-try accuracy', '首次正确率')], [LESSONS.filter(l => mastered(k, l.id)).length + '/' + LESSONS.length, t2('mastered', '已掌握')], [Object.keys(k.log).length, t2('days practised', '练习天数')]].map(([n, l]) => h('div', {}, h('b', {}, n), h('small', {}, l)))),
    h('h4', {}, t2('Questions per day, last 14 days (dark part = correct)', '最近 14 天每日题数（深色为答对）')), h('div', { class: 'days' }, days.map(d => { const x = k.log[d] || { n: 0, c: 0 }, mx = Math.max(10, ...days.map(y => (k.log[y] || { n: 0 }).n)); return h('div', { title: `${d}: ${x.c}/${x.n}` }, h('small', {}, x.n || ''), h('span', { style: `height:${x.n / mx * 90}px` }, h('i', { style: `height:${x.n ? x.c / x.n * 100 : 0}%` })), h('small', {}, d.slice(8))); }))));
  v.append(h('section', { class: 'card' }, h('h3', {}, t2('Mastery by world', '各世界掌握度')), WORLDS.map(w => { const ls = worldLessons(w.id), m = ls.reduce((a, l) => a + (k.skills[l.id] ? k.skills[l.id].m : 0), 0) / ls.length; return h('div', { class: 'mrow' }, h('span', {}, `${w.icon} ${T(w.name)}`), bar(m, w.color), h('small', {}, Math.round(m * 100) + '%')); })));
  const weakL = LESSONS.filter(l => weak(k, l.id)), strong = LESSONS.filter(l => mastered(k, l.id));
  const rec = recommend(4), recText = [];
  if (!total) recText.push(t2('Start with one 5-question mission together.', '先一起完成一个 5 题任务。'));
  else { if (weakL.length) recText.push(t2(`Sit together on "${weakL[0].title[0]}": open "Why", use the model, then practise.`, `一起学"${weakL[0].title[1]}"：先看"为什么"，动手操作，再练习。`)); if (LESSONS.some(l => due(k, l.id))) recText.push(t2('Run a Revision round today; short and often beats long and rare.', '今天做一次复习；少量多次胜过一次很多。')); if (total && right / total > 0.85) recText.push(t2('Accuracy is high — try a higher level or an Olympiad mission.', '正确率很高——可以提高难度或挑战奥数。')); if (total && right / total < 0.55) recText.push(t2('Accuracy is low — drop one level and praise effort, not speed.', '正确率偏低——降一级，多夸努力，不催速度。')); }
  v.append(h('section', { class: 'card' }, h('h3', {}, t2('Weak areas', '薄弱环节')), weakL.length ? h('div', { class: 'grid' }, weakL.map(l => lessonCard(l))) : h('p', {}, t2('None flagged yet (needs at least 3 answers in a topic).', '暂无（某主题至少答 3 题后才判断）。')), h('h3', {}, t2('Strengths', '强项')), h('p', {}, strong.length ? strong.map(l => T(l.title)).join(t2(', ', '、')) : t2('Mastery needs at least 6 answers with good accuracy.', '掌握需至少答 6 题且正确率高。')),
    h('h3', {}, t2('Recommendations', '建议')), h('ul', {}, recText.map(x => h('li', {}, x))), h('div', { class: 'grid' }, rec.map(o => lessonCard(o.l, o.why)))));
  if (skills.length) v.append(h('section', { class: 'card' }, h('h3', {}, t2('Topic detail', '主题明细')), h('div', { class: 'scrollx' }, h('table', { class: 'tt' }, h('tr', {}, [t2('Topic', '主题'), t2('Answered', '题数'), t2('Correct', '正确'), t2('Level', '难度'), t2('Next review', '下次复习')].map(x => h('th', {}, x))), skills.map(([id, s]) => h('tr', {}, h('td', {}, T(LESSON[id].title)), h('td', {}, s.n), h('td', {}, Math.round(s.c / s.n * 100) + '%'), h('td', {}, s.d + '/3'), h('td', {}, s.due)))))));
  v.append(h('section', { class: 'card' }, h('h3', {}, t2('Knowledge map', '知识地图')), legend(), conceptMap(lessonPop)));
  v.append(h('section', { class: 'card' }, h('h3', {}, t2('Recent answers', '最近作答')), k.hist.length ? h('ul', { class: 'hist' }, k.hist.slice(-25).reverse().map(x => h('li', {}, `${x.ok ? '✅' : '❌'} ${new Date(x.t).toLocaleString(LANG.i ? 'zh-CN' : 'en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })} · ${LESSON[x.id] ? T(LESSON[x.id].title) : x.id} — ${x.q}`))) : h('p', {}, t2('Nothing yet.', '还没有记录。'))));
  const area = h('textarea', { rows: 4, placeholder: t2('Paste a backup here to restore…', '把备份内容粘贴到这里即可恢复……'), 'aria-label': t2('Backup text', '备份内容') });
  const file = h('input', { type: 'file', accept: '.json,application/json', onchange: e => { const f = e.target.files[0]; if (!f) return; const rd = new FileReader(); rd.onload = () => { if (restore(String(rd.result))) { toast(t2('Backup restored.', '已恢复备份。')); nav(); render(); } else toast(t2('That file is not a backup from this course.', '这不是本课程的备份文件。')); }; rd.readAsText(f); } });
  v.append(h('section', { class: 'card' }, h('h3', {}, t2('Backup & restore', '备份与恢复')), h('p', {}, t2('Progress is saved only on this device. Save a backup now and then.', '进度只保存在这台设备上，请偶尔备份。')),
    h('div', { class: 'row wrap' }, sandboxed() ? null : btn(t2('⬇ Download backup', '⬇ 下载备份'), () => { if (!download(`math-adventure-backup-${today()}.json`, JSON.stringify(SAVE))) toast(t2('Download blocked — use Copy.', '无法下载，请用复制。')); }, 'primary'), btn(t2('📋 Copy backup', '📋 复制备份'), () => { area.value = JSON.stringify(SAVE); area.select(); const done = () => toast(t2('Copied.', '已复制。')); if (navigator.clipboard) navigator.clipboard.writeText(area.value).then(done, () => toast(t2('Select the text and copy it.', '请全选文字后复制。'))); else { document.execCommand('copy'); done(); } })),
    h('label', { class: 'field' }, t2('Restore from a file', '从文件恢复'), file), area, btn(t2('Restore from pasted text', '从粘贴内容恢复'), () => { if (restore(area.value)) { toast(t2('Backup restored.', '已恢复备份。')); nav(); render(); } else toast(t2('That text is not a valid backup.', '备份内容无效。')); })));
  v.append(h('section', { class: 'card' }, h('h3', {}, t2('Reset', '重置')), btn(t2('Erase this child’s progress', '清除此孩子的进度'), () => { const close = modal(t2('Erase progress?', '确定清除？'), h('p', {}, t2('This cannot be undone. Make a backup first if unsure.', '无法撤销。如不确定请先备份。')), h('div', { class: 'row' }, btn(t2('Cancel', '取消'), () => close()), btn(t2('Erase', '清除'), () => { SAVE.kids[SAVE.cur] = newKid(k.name, k.age, k.avatar); persist(); close(); render(); }, 'danger'))); }, 'danger'), btn(t2('Lock parent area', '锁定家长专区'), () => { parentOpen = false; go('home'); })));
}

/* ---------- start ---------- */
function boot() {
  const hot = G.claude && G.claude.hot;       // keeps the place when the preview page reloads
  const start = d => {
    loadSave();
    if (d && d.save) { SAVE = cleanSave(d.save) || SAVE; LANG.i = SAVE.lang; }
    if (d && d.route) { try { history.replaceState(null, '', '#' + d.route); } catch (e) { /* stay on home */ } }
    document.documentElement.lang = LANG.i ? 'zh-CN' : 'en';
    nav(); G.addEventListener('hashchange', render); render();
  };
  if (hot && hot.snapshot) hot.snapshot(() => ({ route: location.hash.slice(1), save: SAVE }));
  if (hot && hot.ready) hot.ready(start); else start((hot && hot.data) || {});
}
if (typeof document !== 'undefined') boot();
