'use strict';
/* Randomised question generators, one per lesson. d = difficulty 1..3.
   Every question: q text, a answer, t type (num | mc | frac | time), h hints, e worked explanation,
   m raw numbers (tools/verify.js recomputes the answer from m independently). */
const Q = (q, a, e, h, m, x) => Object.assign({ t: 'num', q, a, e, h, m }, x || {});
const mc = (q, a, opts, e, h, m, x) => Object.assign({ t: 'mc', q, a, o: shuffle(opts), e, h, m }, x || {});
const same = s => [s, s];
const DAYS = [['Sunday', '星期日'], ['Monday', '星期一'], ['Tuesday', '星期二'], ['Wednesday', '星期三'], ['Thursday', '星期四'], ['Friday', '星期五'], ['Saturday', '星期六']];
const MONTHS = [['January', '一月', 31], ['February', '二月', 28], ['March', '三月', 31], ['April', '四月', 30], ['May', '五月', 31], ['June', '六月', 30], ['July', '七月', 31], ['August', '八月', 31], ['September', '九月', 30], ['October', '十月', 31], ['November', '十一月', 30], ['December', '十二月', 31]];
const NAMES = [['Ali', '阿里'], ['Mei Ling', '美玲'], ['Ravi', '拉维'], ['Siti', '西蒂'], ['Wei Jie', '伟杰'], ['Priya', '普丽雅'], ['Aina', '艾娜'], ['Jun', '俊']];
const FRUIT = [['apples', '苹果', '🍎'], ['mangoes', '芒果', '🥭'], ['bananas', '香蕉', '🍌'], ['oranges', '橙子', '🍊'], ['strawberries', '草莓', '🍓']];
const ord = (t) => pad(t[0]) + ':' + pad(t[1]);
const toT = min => [Math.floor(min / 60) % 24, min % 60];
const SOLIDS = { cube: [['cube', '正方体'], 6, 12, 8], cuboid: [['cuboid', '长方体'], 6, 12, 8], triprism: [['triangular prism', '三棱柱'], 5, 9, 6], sqpyr: [['square pyramid', '四棱锥'], 5, 8, 5], tetra: [['triangular pyramid', '三棱锥'], 4, 6, 4], pentprism: [['pentagonal prism', '五棱柱'], 7, 15, 10], hexprism: [['hexagonal prism', '六棱柱'], 8, 18, 12] };
const POLY = { 3: ['triangle', '三角形'], 4: ['quadrilateral', '四边形'], 5: ['pentagon', '五边形'], 6: ['hexagon', '六边形'], 7: ['heptagon', '七边形'], 8: ['octagon', '八边形'] };
const SYMS = [['square', '正方形', 4], ['rectangle (not a square)', '长方形（非正方形）', 2], ['equilateral triangle', '等边三角形', 3], ['isosceles triangle (not equilateral)', '等腰三角形（非等边）', 1], ['regular pentagon', '正五边形', 5], ['regular hexagon', '正六边形', 6], ['letter A', '字母 A', 1], ['letter H', '字母 H', 2], ['letter F', '字母 F', 0], ['letter M', '字母 M', 1], ['letter Z', '字母 Z', 0], ['parallelogram (slanted)', '平行四边形（斜的）', 0]];
const fnum = v => String(Math.round(v * 1000) / 1000);
const coinList = (d) => { const pool = d === 1 ? [10, 20, 50, 100] : d === 2 ? [5, 10, 20, 50, 100, 500] : [5, 10, 20, 50, 100, 500, 1000, 2000]; return Array.from({ length: ri(3, d + 3) }, () => pick(pool)).sort((a, b) => b - a); };
const isoStack = grid => {                       // picture of unit cubes; grid[row][col] = height
  const s = 18, ox = 130, oy = 110; let out = '';
  const pt = (x, y, z) => [ox + (x - y) * s * 0.866, oy + (x + y) * s * 0.5 - z * s];
  grid.forEach((row, y) => row.forEach((h, x) => { for (let z = 0; z < h; z++) {
    out += poly([pt(x, y, z + 1), pt(x + 1, y, z + 1), pt(x + 1, y + 1, z + 1), pt(x, y + 1, z + 1)], '#9fe8ff', 'stroke="#243056" stroke-width="1.2"');
    out += poly([pt(x, y + 1, z + 1), pt(x + 1, y + 1, z + 1), pt(x + 1, y + 1, z), pt(x, y + 1, z)], '#48bfe8', 'stroke="#243056" stroke-width="1.2"');
    out += poly([pt(x + 1, y, z + 1), pt(x + 1, y + 1, z + 1), pt(x + 1, y + 1, z), pt(x + 1, y, z)], '#2f8fc4', 'stroke="#243056" stroke-width="1.2"');
  } }));
  return svg(260, 200, out);
};

const GEN = {
/* ===== Numbers ===== */
n1(d) {
  if (d === 3 && rand() < 0.5) { const x = ri(20, 98), after = rand() < 0.5;
    return Q([`What number comes just ${after ? 'after' : 'before'} ${x}?`, `${x} ${after ? '后面' : '前面'}的一个数是多少？`], after ? x + 1 : x - 1,
      [`Counting ${after ? 'on' : 'back'} one from ${x} gives ${after ? x + 1 : x - 1}.`, `从 ${x} ${after ? '往后' : '往前'}数一个，是 ${after ? x + 1 : x - 1}。`],
      [['Say the counting numbers in order.', '按顺序数一数。'], ['After = one more. Before = one less.', '后面的数多 1，前面的数少 1。']], { k: after ? 'after' : 'before', x }); }
  const n = d === 1 ? ri(3, 10) : d === 2 ? ri(11, 20) : ri(21, 40), f = pick(FRUIT);
  return Q([`How many ${f[0]} can you count?`, `数一数，有几个${f[1]}？`], n,
    [`Count in groups: ${Math.floor(n / 5)} fives and ${n % 5} more = ${n}.`, `分组数：${Math.floor(n / 5)} 个五，再加 ${n % 5}，一共 ${n}。`],
    [['Point to each one once as you count.', '一个一个点着数，不要重复。'], ['Each full row has 5. Count by fives first.', '每一整行有 5 个，可以五个五个地数。']], { k: 'count', n },
    { fig: P.emoji(Array(n).fill(f[2]), 34, 5) });
},
n2(d) {
  if (d === 3 && rand() < 0.4) { const h = ri(1, 9), t = ri(0, 9), o = ri(0, 9), th = ri(1, 9);
    return Q([`Which number is ${th} thousands, ${h} hundreds, ${t} tens and ${o} ones?`, `${th} 个千、${h} 个百、${t} 个十和 ${o} 个一组成的数是多少？`], th * 1000 + h * 100 + t * 10 + o,
      [`${th * 1000} + ${h * 100} + ${t * 10} + ${o} = ${th * 1000 + h * 100 + t * 10 + o}`, `${th * 1000} + ${h * 100} + ${t * 10} + ${o} = ${th * 1000 + h * 100 + t * 10 + o}`],
      [['Write one digit for each place.', '每个数位写一个数字。'], ['Do not skip a place: write 0 if there is none.', '数位上没有，就写 0 占位。']], { k: 'build', th, h, t, o }); }
  const len = d === 1 ? 2 : d === 2 ? 3 : 5; let s; do { s = String(ri(10 ** (len - 1), 10 ** len - 1)); } while (new Set(s).size < len || s.includes('0'));
  const i = ri(0, len - 1), v = +s[i] * 10 ** (len - 1 - i), names = [['ones', '个位'], ['tens', '十位'], ['hundreds', '百位'], ['thousands', '千位'], ['ten thousands', '万位']][len - 1 - i];
  return Q([`In ${s}, what is the value of the digit ${s[i]}?`, `在 ${s} 中，数字 ${s[i]} 表示多少？`], v,
    [`${s[i]} is in the ${names[0]} place, so it is worth ${v}.`, `${s[i]} 在${names[1]}上，表示 ${v}。`],
    [['Name each place from the right: ones, tens, hundreds…', '从右边数起：个位、十位、百位……'], [`The digit sits in the ${names[0]} place.`, `这个数字在${names[1]}。`]], { k: 'value', num: +s, digit: +s[i] },
    { w: { [s[i]]: ['That is the digit itself. Its value depends on its place!', '那是数字本身，它表示多少要看它在哪个数位！'] } });
},
n3(d) {
  const a = d === 1 ? ri(1, 30) : ri(11, 99), b = ri(2, 60), op = d === 1 ? '' : d === 2 ? '+' : pick(['+', '×', '−']);
  const v = op === '+' ? a + b : op === '×' ? a * b : op === '−' ? a - b : a, ex = op ? `${a} ${op} ${b}` : `${a}`;
  return mc([`Is ${ex} odd or even?`, `${ex} 的结果是奇数还是偶数？`], v % 2 === 0 ? 'even' : 'odd', [['odd', ['Odd', '奇数']], ['even', ['Even', '偶数']]],
    [`${ex}${op ? ' = ' + v : ''}. It ends in ${Math.abs(v) % 10}, so it is ${v % 2 === 0 ? 'even' : 'odd'}.`, `${ex}${op ? ' = ' + v : ''}，个位是 ${Math.abs(v) % 10}，所以是${v % 2 === 0 ? '偶数' : '奇数'}。`],
    [['Even numbers can make pairs with none left over.', '偶数可以两个两个配对，没有剩下。'], ['Look at the last digit: 0, 2, 4, 6, 8 are even.', '看个位：0、2、4、6、8 是偶数。']], { a, b, op }, { fig: !op && a <= 20 ? P.dots(a, Math.ceil(a / 2)) : '' });
},
n4(d) {
  if (d === 1) { const a = ri(1, 50), b = rand() < 0.15 ? a : ri(1, 50), s = a > b ? '>' : a < b ? '<' : '=';
    return mc([`Which sign goes in the box?  ${a} □ ${b}`, `方框里应该填什么？ ${a} □ ${b}`], s, ['>', '<', '='].map(c => [c, same(c)]),
      [`${a} ${s} ${b}. The open mouth faces the bigger number.`, `${a} ${s} ${b}。开口对着大数。`], [['Which number is further right on the number line?', '在数线上哪个数更靠右？'], ['The wide side of the sign faces the bigger number.', '符号开口大的一边对着较大的数。']], { k: 'cmp', a, b }); }
  if (d === 2) { const a = ri(1, 40), h = ri(2, 15), b = a + 2 * h;
    return Q([`Which number is exactly halfway between ${a} and ${b}?`, `${a} 和 ${b} 正中间的数是多少？`], a + h,
      [`The gap is ${b - a}. Half of it is ${h}. ${a} + ${h} = ${a + h}.`, `相差 ${b - a}，一半是 ${h}。${a} + ${h} = ${a + h}。`], [['Find the distance between the two numbers.', '先找两数相差多少。'], ['Go half that distance from the smaller number.', '从小数出发走一半的距离。']], { k: 'mid', a, b }); }
  const a = ri(-9, 9), j = ri(3, 14), left = rand() < 0.6, v = left ? a - j : a + j;
  return Q([`Start at ${a} on the number line. Jump ${j} steps to the ${left ? 'left' : 'right'}. Where do you land?`, `从数线上的 ${a} 出发，向${left ? '左' : '右'}跳 ${j} 格，会落在哪里？`], v,
    [`${a} ${left ? '−' : '+'} ${j} = ${v}`, `${a} ${left ? '−' : '+'} ${j} = ${v}`], [['Left means smaller, right means bigger.', '向左变小，向右变大。'], ['Jump to 0 first, then keep going.', '可以先跳到 0，再继续跳。']], { k: 'jump', a, j, left });
},
n5(d) {
  const type = d === 3 ? pick(['down', 'double', 'add']) : 'add';
  const step = type === 'double' ? pick([2, 3]) : d === 1 ? pick([1, 2, 5, 10]) : ri(3, 12), start = type === 'down' ? ri(60, 99) : type === 'double' ? ri(1, 4) : ri(0, 20);
  const seq = Array.from({ length: 5 }, (_, i) => type === 'double' ? start * step ** i : type === 'down' ? start - step * i : start + step * i), hole = d === 1 ? 4 : ri(2, 4), v = seq[hole];
  const rule = type === 'double' ? [`× ${step}`, `每次乘 ${step}`] : type === 'down' ? [`− ${step}`, `每次减 ${step}`] : [`+ ${step}`, `每次加 ${step}`];
  return Q([`Find the missing number: ${seq.map((x, i) => i === hole ? '□' : x).join(', ')}`, `找出缺少的数：${seq.map((x, i) => i === hole ? '□' : x).join('，')}`], v,
    [`The rule is ${rule[0]}, so the missing number is ${v}.`, `规律是${rule[1]}，所以缺少的数是 ${v}。`], [['How do you get from one number to the next?', '前一个数怎样变成后一个数？'], [`The rule is ${rule[0]}.`, `规律是：${rule[1]}。`]], { type, seq: seq.map((x, i) => i === hole ? null : x) });
},
n6(d) {
  if (d === 3 && rand() < 0.5) { const t = ri(-3, 8), dr = ri(4, 14);
    return Q([`At night it is ${t}°C on a snowy mountain. It gets ${dr} degrees colder. What is the temperature now?`, `雪山上的气温是 ${t}°C，又下降了 ${dr} 度。现在是多少度？`], t - dr,
      [`${t} − ${dr} = ${t - dr}°C. Below zero we use a minus sign.`, `${t} − ${dr} = ${t - dr}°C。零度以下用负号表示。`], [['Colder means move down the thermometer.', '变冷就是温度计往下走。'], ['Go down to 0 first, then count the rest.', '先降到 0，再数剩下的度数。']], { k: 'cold', t, dr }, { suf: '°C' }); }
  const to = d === 1 ? 10 : d === 2 ? 100 : 1000, n = ri(to, to * 20), v = Math.floor((n + to / 2) / to) * to;
  return Q([`Round ${n} to the nearest ${to}.`, `把 ${n} 四舍五入到最接近的${to === 10 ? '十位' : to === 100 ? '百位' : '千位'}。`], v,
    [`${n} is between ${Math.floor(n / to) * to} and ${Math.floor(n / to) * to + to}. It is closer to (or halfway up to) ${v}.`, `${n} 在 ${Math.floor(n / to) * to} 和 ${Math.floor(n / to) * to + to} 之间，应该舍入到 ${v}。`],
    [['Which two round numbers is it between?', '它在哪两个整数之间？'], ['Look at the digit just to the right: 5 or more rounds up.', '看右边一位：5 或以上就进一。']], { k: 'round', n, to });
},
/* ===== Arithmetic ===== */
a1(d) {
  const a = d === 1 ? ri(1, 9) : d === 2 ? ri(12, 89) : ri(125, 4999), b = d === 1 ? ri(1, 10) : d === 2 ? ri(11, 89) : ri(125, 4999), p = pick(NAMES), f = pick(FRUIT);
  const word = rand() < 0.4;
  return Q(word ? [`${p[0]} has ${a} ${f[0]} and picks ${b} more. How many now?`, `${p[1]}有 ${a} 个${f[1]}，又摘了 ${b} 个。现在有几个？`] : [`${a} + ${b} = ?`, `${a} + ${b} = ？`], a + b,
    [`${a} + ${b} = ${a + b}. You can add ${b - b % 10} first, then ${b % 10}.`, `${a} + ${b} = ${a + b}。可以先加 ${b - b % 10}，再加 ${b % 10}。`],
    [['Start from the bigger number and count on.', '从较大的数开始往后数。'], ['Add ones, then tens, then hundreds. Carry when a column reaches 10.', '从个位加起，满十进一。']], { a, b });
},
a2(d) {
  let a = d === 1 ? ri(5, 20) : d === 2 ? ri(30, 99) : ri(300, 5000), b = ri(1, a - 1); if (d === 1) b = ri(1, Math.min(10, a)); const p = pick(NAMES), word = rand() < 0.4;
  return Q(word ? [`${p[0]} had ${a} stickers and gave away ${b}. How many are left?`, `${p[1]}有 ${a} 张贴纸，送出 ${b} 张。还剩几张？`] : [`${a} − ${b} = ?`, `${a} − ${b} = ？`], a - b,
    [`${a} − ${b} = ${a - b}. Check: ${a - b} + ${b} = ${a}.`, `${a} − ${b} = ${a - b}。验算：${a - b} + ${b} = ${a}。`],
    [['Think: what do I add to the smaller number to reach the bigger one?', '想一想：小数加多少才等于大数？'], ['Subtract ones first. Borrow a ten if you need to.', '从个位减起，不够减就向前一位借一。']], { a, b });
},
a3(d) {
  const a = d === 1 ? ri(2, 5) : d === 2 ? ri(3, 9) : ri(12, 49), b = d === 1 ? ri(2, 5) : d === 2 ? ri(3, 10) : ri(3, 25);
  const word = d < 3 && rand() < 0.5;
  return Q(word ? [`There are ${a} baskets with ${b} eggs in each. How many eggs altogether?`, `有 ${a} 个篮子，每个篮子里有 ${b} 个鸡蛋。一共有几个鸡蛋？`] : [`${a} × ${b} = ?`, `${a} × ${b} = ？`], a * b,
    [`${a} × ${b} = ${a * b}. Split it: ${a} × ${b - b % 10 || b} ${b % 10 && b > 10 ? '+ ' + a + ' × ' + b % 10 : ''}.`, `${a} × ${b} = ${a * b}。${b > 10 && b % 10 ? '可以拆开算：' + a + ' × ' + (b - b % 10) + ' + ' + a + ' × ' + b % 10 + '。' : a + ' 个 ' + b + ' 相加。'}`],
    [['Multiplication is equal groups added together.', '乘法就是相同的几组加起来。'], ['Break a big factor into tens and ones.', '把大的乘数拆成十和一。']], { a, b }, { fig: d === 1 ? P.area(b, a) : '' });
},
a4(d) {
  const a = d === 1 ? pick([2, 5, 10]) : d === 2 ? ri(2, 9) : ri(3, 12), b = ri(2, d === 3 ? 12 : 10), miss = d === 3 && rand() < 0.5;
  return Q(miss ? [`${a} × □ = ${a * b}`, `${a} × □ = ${a * b}`] : [`${a} × ${b} = ?`, `${a} × ${b} = ？`], miss ? b : a * b,
    [`${a} × ${b} = ${a * b}. Turn it round: ${b} × ${a} is the same.`, `${a} × ${b} = ${a * b}。交换位置 ${b} × ${a} 结果一样。`],
    [['Skip count: ' + a + ', ' + 2 * a + ', ' + 3 * a + '…', `跳着数：${a}、${2 * a}、${3 * a}……`], ['Use a fact you know and add one more group.', '用已经记住的口诀，再加一组。']], { a, b, miss });
},
a5(d) {
  const q = d === 1 ? ri(2, 5) : d === 2 ? ri(3, 12) : ri(6, 25), n = d === 1 ? ri(2, 5) : d === 2 ? ri(3, 10) : ri(3, 9), r = d === 3 ? ri(1, n - 1) : 0, N = q * n + r, askR = r && rand() < 0.5;
  return Q(r ? [`${N} ÷ ${n}: ${askR ? 'what is the remainder?' : 'how many whole groups can you make?'}`, `${N} ÷ ${n}：${askR ? '余数是多少？' : '商是多少？'}`] : [`Share ${N} sweets equally among ${n} friends. How many does each get?`, `把 ${N} 颗糖平均分给 ${n} 个朋友，每人分到几颗？`], askR ? r : q,
    [`${n} × ${q} = ${n * q}${r ? `, and ${N} − ${n * q} = ${r} left over` : ''}. So ${N} ÷ ${n} = ${q}${r ? ' remainder ' + r : ''}.`, `${n} × ${q} = ${n * q}${r ? `，还剩 ${N} − ${n * q} = ${r}` : ''}。所以 ${N} ÷ ${n} = ${q}${r ? ' …… ' + r : ''}。`],
    [[`Which number times ${n} gets close to ${N}?`, `${n} 乘几最接近 ${N}？`], ['Division undoes multiplication.', '除法是乘法的逆运算。']], { N, n, ask: askR ? 'r' : 'q' }, { fig: N <= 30 ? P.dots(N, n) : '' });
},
a6(d) {
  let ex, v, hint;
  if (d === 1) { const a = ri(14, 78), b = pick([9, 99, 19]); ex = `${a} + ${b}`; v = a + b; hint = [`Add ${b + 1} then take away 1.`, `先加 ${b + 1}，再减 1。`]; }
  else if (d === 2) { const a = ri(2, 20), b = ri(2, 9), c = ri(2, 9); ex = `${a} + ${b} × ${c}`; v = a + b * c; hint = ['Multiply before you add.', '先乘除，后加减。']; }
  else { const a = ri(2, 9), b = ri(2, 9), c = ri(2, 6), e = ri(2, 6), k = ri(2, 6); ex = `(${a} + ${b}) × ${c} − ${e * k} ÷ ${e}`; v = (a + b) * c - k; hint = ['Brackets first, then × and ÷, then + and −.', '先算括号，再算乘除，最后加减。']; }
  return Q([`Work it out: ${ex}`, `计算：${ex}`], v, [`${ex} = ${v}. ${hint[0]}`, `${ex} = ${v}。${hint[1]}`], [hint, ['Write one step on each line.', '一步一行写清楚。']], { ex });
},
/* ===== Fractions & decimals ===== */
f1(d) {
  if (d === 3) { const n = pick([3, 4, 5, 8]), k = ri(2, n - 1), m = ri(2, 9), tot = n * m;
    return Q([`What is ${k}/${n} of ${tot}?`, `${tot} 的 ${k}/${n} 是多少？`], k * m, [`${tot} ÷ ${n} = ${m} is one part. ${k} parts = ${k} × ${m} = ${k * m}.`, `一份是 ${tot} ÷ ${n} = ${m}，${k} 份是 ${k} × ${m} = ${k * m}。`],
      [['First find one part.', '先求一份是多少。'], [`Divide by ${n}, then multiply by ${k}.`, `先除以 ${n}，再乘 ${k}。`]], { k: 'of', n, num: k, tot }); }
  const n = d === 1 ? pick([2, 3, 4]) : ri(4, 10), k = ri(1, n - 1);
  return Q(['What fraction of the pizza is coloured?', '涂色部分占整个披萨的几分之几？'], [k, n], [`${n} equal parts, ${k} coloured: ${k}/${n}.`, `平均分成 ${n} 份，涂了 ${k} 份，是 ${k}/${n}。`],
    [['Count all the equal parts: that is the bottom number.', '总份数写在分母。'], ['Count the coloured parts: that is the top number.', '涂色份数写在分子。']], { k: 'name', num: k, n }, { t: 'frac', fig: P.pie(n, k) });
},
f2(d) {
  if (d === 1) { const [a, b] = pick([[1, 2], [1, 3], [2, 3], [1, 4], [3, 4]]), k = ri(2, 4);
    return Q([`${a}/${b} = □/${b * k}`, `${a}/${b} = □/${b * k}`], a * k, [`The bottom was × ${k}, so the top is × ${k} too: ${a} × ${k} = ${a * k}.`, `分母乘了 ${k}，分子也要乘 ${k}：${a} × ${k} = ${a * k}。`],
      [['What was the bottom number multiplied by?', '分母乘了几？'], ['Do the same to the top.', '分子做同样的事。']], { k: 'fill', a, b, B: b * k }, { fig: P.bar(b, a) + P.bar(b * k, a * k) }); }
  if (d === 2) { const [a, b] = pick([[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [2, 5], [3, 5], [5, 6], [3, 8]]), k = ri(2, 6);
    return Q([`Write ${a * k}/${b * k} in its simplest form.`, `把 ${a * k}/${b * k} 化成最简分数。`], [a, b], [`Divide top and bottom by ${k}: ${a}/${b}.`, `分子分母同时除以 ${k}：${a}/${b}。`],
      [['Find a number that divides both.', '找出能同时整除分子和分母的数。'], ['Keep going until only 1 divides both.', '一直约分到只有 1 能同时整除为止。']], { k: 'simp', a: a * k, b: b * k }, { t: 'frac', simplest: true }); }
  let a, b, c, e; do { b = ri(3, 9); e = ri(3, 9); a = ri(1, b - 1); c = ri(1, e - 1); } while (a * e === c * b);
  const big = a * e > c * b ? `${a}/${b}` : `${c}/${e}`;
  return mc([`Which fraction is bigger: ${a}/${b} or ${c}/${e}?`, `哪个分数更大：${a}/${b} 还是 ${c}/${e}？`], big, [[`${a}/${b}`, same(`${a}/${b}`)], [`${c}/${e}`, same(`${c}/${e}`)]],
    [`Using ${b * e} parts: ${a}/${b} = ${a * e}/${b * e} and ${c}/${e} = ${c * b}/${b * e}.`, `通分为 ${b * e} 份：${a}/${b} = ${a * e}/${b * e}，${c}/${e} = ${c * b}/${b * e}。`],
    [['Make the bottom numbers the same.', '先通分，让分母相同。'], ['Or cross-multiply and compare.', '也可以交叉相乘来比较。']], { k: 'big', a, b, c, e }, { fig: P.bar(b, a) + P.bar(e, c, '', '#48dbfb') });
},
f3(d) {
  let a, b, c, e, op = '+';
  if (d === 1) { b = e = ri(4, 10); a = ri(1, b - 2); c = ri(1, b - 1 - a); }
  else if (d === 2) { b = pick([2, 3, 4, 5]); e = b * pick([2, 3]); a = ri(1, b - 1); c = ri(1, e - 1); }
  else { [b, e] = pick([[2, 3], [3, 4], [2, 5], [4, 5], [3, 5], [4, 6], [5, 6]]); a = ri(1, b - 1); c = ri(1, e - 1); if (rand() < 0.5) { op = '−'; if (a * e <= c * b) { [a, b, c, e] = [c, e, a, b]; } if (a * e === c * b) op = '+'; } }
  const L = b * e / gcd(b, e), top = a * L / b + (op === '+' ? 1 : -1) * c * L / e, g = gcd(top, L);
  return Q([`${a}/${b} ${op} ${c}/${e} = ?`, `${a}/${b} ${op} ${c}/${e} = ？`], [top / g, L / g], [`Same size parts: ${a * L / b}/${L} ${op} ${c * L / e}/${L} = ${top}/${L}${g > 1 ? ` = ${top / g}/${L / g}` : ''}.`, `通分：${a * L / b}/${L} ${op} ${c * L / e}/${L} = ${top}/${L}${g > 1 ? ` = ${top / g}/${L / g}` : ''}。`],
    [['You can only add or take away parts that are the same size.', '只有大小相同的份数才能直接加减。'], [`Change both into ${L}ths.`, `把两个分数都变成分母是 ${L}。`]], { a, b, c, e, op }, { t: 'frac', w: { [`${a + c}/${b + e}`]: ['Do not add the bottom numbers! They name the size of each part.', '分母不能相加！分母表示每一份的大小。'] } });
},
f4(d) {
  if (d === 1) { const k = ri(1, 9);
    return Q([`Write ${k}/10 as a decimal.`, `把 ${k}/10 写成小数。`], k / 10, [`${k} tenths = 0.${k}`, `${k} 个十分之一 = 0.${k}`], [['The first place after the point is tenths.', '小数点后第一位是十分位。'], ['1/10 = 0.1', '1/10 = 0.1']], { k: 'tenth', num: k }); }
  if (d === 2) { const a = ri(11, 95), b = ri(11, 95);
    return Q([`${(a / 10).toFixed(1)} + ${(b / 10).toFixed(1)} = ?`, `${(a / 10).toFixed(1)} + ${(b / 10).toFixed(1)} = ？`], (a + b) / 10, [`In tenths: ${a} + ${b} = ${a + b} tenths = ${(a + b) / 10}.`, `用十分之一来算：${a} + ${b} = ${a + b} 个十分之一 = ${(a + b) / 10}。`],
      [['Line up the decimal points.', '小数点对齐。'], ['Add tenths first, then ones.', '先加十分位，再加个位。']], { k: 'add', a, b }); }
  const a = ri(101, 999), mul = pick([10, 100]);
  return Q([`${(a / 100).toFixed(2)} × ${mul} = ?`, `${(a / 100).toFixed(2)} × ${mul} = ？`], a * mul / 100, [`Each digit moves ${mul === 10 ? 'one place' : 'two places'} to the left: ${a * mul / 100}.`, `每个数字向左移动${mul === 10 ? '一' : '两'}位：${a * mul / 100}。`],
    [['× 10 makes every digit worth ten times more.', '乘 10，每个数字的值扩大 10 倍。'], ['Move the digits, not just "add a zero".', '是数位移动，不是简单地"添零"。']], { k: 'mul', a, mul });
},
f5(d) {
  if (d === 1) { const n = ri(1, 99);
    return Q([`${n} of these 100 squares are coloured. What percentage is that?`, `100 个小格中涂了 ${n} 个，涂色部分是百分之几？`], n, [`Percent means "out of 100": ${n}/100 = ${n}%.`, `百分数就是"每 100 份中的几份"：${n}/100 = ${n}%。`],
      [['Per cent means per hundred.', '百分号表示"每一百"。'], ['Count full columns of 10 first.', '先数整列的 10。']], { k: 'grid', n }, { fig: P.hundred(n), suf: '%' }); }
  if (d === 2) { const p = pick([10, 25, 50, 20, 75]), base = p === 25 || p === 75 ? ri(2, 30) * 4 : p === 20 ? ri(2, 30) * 5 : ri(2, 40) * 10, v = base * p / 100;
    return Q([`What is ${p}% of ${base}?`, `${base} 的 ${p}% 是多少？`], v, [`${p}% = ${p}/100. ${base} × ${p} ÷ 100 = ${v}.`, `${p}% = ${p}/100。${base} × ${p} ÷ 100 = ${v}。`],
      [['10% is the same as dividing by 10.', '10% 就是除以 10。'], ['50% is half; 25% is a quarter.', '50% 是一半，25% 是四分之一。']], { k: 'of', p, base }); }
  const tot = pick([20, 25, 50, 10, 4, 5]), got = ri(1, tot - 1), v = got * 100 / tot;
  return Q([`You scored ${got} out of ${tot}. What percentage is that?`, `你得了 ${tot} 分中的 ${got} 分，相当于百分之几？`], v, [`${got}/${tot} = ${v}/100 = ${v}%.`, `${got}/${tot} = ${v}/100 = ${v}%。`],
    [['Change the fraction so the bottom is 100.', '把分数化成分母为 100。'], [`Multiply top and bottom by ${100 / tot}.`, `分子分母同乘 ${100 / tot}。`]], { k: 'score', got, tot }, { suf: '%' });
},
f6(d) {
  if (d === 1) { const [a, b] = pick([[1, 2], [2, 3], [1, 3], [3, 4], [3, 5], [1, 4]]), k = ri(2, 5), s = `${a} : ${b}`;
    const bad = shuffle([...new Set([`${b} : ${a}`, `${a + 1} : ${b}`, `${a} : ${b + 1}`, `${a * k} : ${b}`])].filter(x => x !== s)).slice(0, 2);
    return mc([`There are ${a * k} red beads and ${b * k} blue beads. What is the simplest ratio red : blue?`, `有 ${a * k} 颗红珠子和 ${b * k} 颗蓝珠子。红与蓝的最简比是多少？`], s, [s, ...bad].map(x => [x, same(x)]),
      [`Divide both by ${k}: ${s}.`, `两个数同时除以 ${k}：${s}。`], [['A ratio compares two amounts in order.', '比是按顺序比较两个数量。'], ['Divide both numbers by the same number.', '两个数同时除以相同的数。']], { k: 'simp', x: a * k, y: b * k }); }
  if (d === 2) { const a = ri(2, 4), b = ri(2, 5), k = ri(2, 6);
    return Q([`A cake uses ${a} cups of flour for every ${b} eggs. How many eggs go with ${a * k} cups of flour?`, `做蛋糕时，每 ${a} 杯面粉配 ${b} 个鸡蛋。${a * k} 杯面粉要配几个鸡蛋？`], b * k,
      [`Flour was × ${k}, so eggs × ${k}: ${b * k}.`, `面粉扩大 ${k} 倍，鸡蛋也扩大 ${k} 倍：${b * k}。`], [['How many batches is that?', '相当于几份配方？'], ['Multiply both by the same number.', '两种材料乘同一个数。']], { k: 'recipe', a, b, flour: a * k }); }
  const a = ri(1, 5), b = ri(1, 5), k = ri(3, 12), tot = (a + b) * k;
  return Q([`Share RM${tot} in the ratio ${a} : ${b}. How much is the first share (RM)?`, `把 RM${tot} 按 ${a} : ${b} 分配，第一份是多少令吉？`], a * k,
    [`${a} + ${b} = ${a + b} parts. One part = ${tot} ÷ ${a + b} = ${k}. First share = ${a} × ${k} = ${a * k}.`, `共 ${a + b} 份，每份 ${tot} ÷ ${a + b} = ${k}，第一份是 ${a} × ${k} = ${a * k}。`],
    [['Add the ratio numbers to get the total parts.', '把比的两个数相加得到总份数。'], ['Find one part first.', '先求一份。']], { k: 'share', a, b, tot }, { pre: 'RM' });
},
/* ===== Money ===== */
m1(d) {
  const list = coinList(d), tot = list.reduce((a, b) => a + b, 0);
  return Q(['How much money is here? Answer in ringgit, e.g. 2.50', '这里一共有多少钱？用令吉作答，例如 2.50'], tot / 100, [`Add the biggest first: ${list.map(rm).join(' + ')} = ${rm(tot)}.`, `先加面值大的：${list.map(rm).join(' + ')} = ${rm(tot)}。`],
    [['100 sen = RM1.', '100 仙 = 1 令吉。'], ['Count notes first, then coins.', '先数纸币，再数硬币。']], { list }, { pre: 'RM', fig: `<div class="moneyrow">${list.map(money).join('')}</div>` });
},
m2(d) {
  const item = pick([['kite', '风筝', '🪁'], ['book', '书', '📘'], ['ball', '球', '⚽'], ['toy car', '玩具车', '🚗'], ['ice cream', '冰淇淋', '🍦'], ['pencil box', '铅笔盒', '✏️']]);
  const price = d === 1 ? ri(1, 9) * 100 : d === 2 ? ri(5, 45) * 10 : ri(101, 4795), paid = [500, 1000, 2000, 5000, 10000].filter(x => x > price)[d === 3 && price < 2000 ? 1 : 0], two = d === 3 ? ri(2, 9) * 50 : 0;
  const total = price + two, p2 = total >= paid ? paid * 2 : paid;
  return Q(two ? [`You buy a ${item[0]} for ${rm(price)} and a drink for ${rm(two)}. You pay ${rm(p2)}. How much change?`, `你买了一个 ${rm(price)} 的${item[1]}和一杯 ${rm(two)} 的饮料，付了 ${rm(p2)}。应找回多少？`] : [`A ${item[0]} costs ${rm(price)}. You pay ${rm(p2)}. How much change?`, `一个${item[1]}卖 ${rm(price)}，你付 ${rm(p2)}。应找回多少？`], (p2 - total) / 100,
    [`${rm(p2)} − ${rm(total)} = ${rm(p2 - total)}. Or count up from the price.`, `${rm(p2)} − ${rm(total)} = ${rm(p2 - total)}。也可以从价钱往上数到付款金额。`],
    [['Change = money paid − cost.', '找回的钱 = 付的钱 − 价钱。'], ['Count up from the price to the next ringgit, then on.', '从价钱往上数到整令吉，再继续数。']], { price, two, paid: p2 }, { pre: 'RM', fig: P.emoji([item[2], '🏷️'], 52) });
},
m3(d) {
  if (d === 1) { const w = ri(2, 6), k = ri(3, 9);
    return Q([`You save RM${w} every week. How many weeks to buy a toy costing RM${w * k}?`, `你每周存 RM${w}。要买 RM${w * k} 的玩具，需要存几周？`], k, [`${w * k} ÷ ${w} = ${k} weeks.`, `${w * k} ÷ ${w} = ${k} 周。`], [['Count up in the weekly amount.', '按每周的金额累加。'], ['Divide the price by the weekly saving.', '用价钱除以每周存款。']], { k: 'weeks', w, price: w * k }); }
  if (d === 2) { const a = ri(20, 60), b = ri(3, 9), c = ri(3, 9);
    return Q([`You have RM${a}. You spend RM${b} on food and RM${c} on a book. How much is left (RM)?`, `你有 RM${a}，买食物花了 RM${b}，买书花了 RM${c}。还剩多少令吉？`], a - b - c, [`${a} − ${b} − ${c} = ${a - b - c}.`, `${a} − ${b} − ${c} = ${a - b - c}。`], [['Add up the spending first.', '先把花掉的钱加起来。'], ['Take the total spending from what you had.', '用原有的钱减去总支出。']], { k: 'left', a, b, c }, { pre: 'RM' }); }
  const have = ri(5, 30), w = ri(3, 9), k = ri(3, 10), extra = ri(1, w - 1), price = have + w * (k - 1) + extra;
  return Q([`You already have RM${have} and save RM${w} a week. A bicycle part costs RM${price}. After how many weeks can you first afford it?`, `你已经有 RM${have}，每周再存 RM${w}。一个自行车零件卖 RM${price}。最少几周后买得起？`], k,
    [`Still needed: ${price} − ${have} = ${price - have}. After ${k - 1} weeks you have saved ${w * (k - 1)}, not enough, so ${k} weeks.`, `还差 ${price} − ${have} = ${price - have}。存 ${k - 1} 周只有 ${w * (k - 1)}，不够，所以要 ${k} 周。`],
    [['First find how much more you need.', '先算还差多少钱。'], ['If there is a remainder, you need one more week.', '如果有余数，要多存一周。']], { k: 'goal', have, w, price });
},
m4(d) {
  if (d === 1) { const p = ri(10, 90), off = ri(2, 9);
    return Q([`A bag costs RM${p}. Today it is RM${off} off. What is the sale price (RM)?`, `书包原价 RM${p}，今天减 RM${off}。现价多少令吉？`], p - off, [`${p} − ${off} = ${p - off}.`, `${p} − ${off} = ${p - off}。`], [['"Off" means take away.', '"减价"就是要减去。'], ['Subtract the discount from the price.', '原价减去优惠。']], { k: 'rm', p, off }, { pre: 'RM' }); }
  const pc = pick(d === 2 ? [10, 20, 25, 50] : [15, 30, 35, 40, 5]), p = (d === 2 ? pick([20, 40, 60, 80, 100, 120]) : pick([20, 40, 60, 80, 140, 200])), v = p - p * pc / 100;
  return Q([`Shoes cost RM${p} with a ${pc}% discount. What do you pay (RM)?`, `鞋子原价 RM${p}，打 ${pc}% 折扣（即减价 ${pc}%）。要付多少令吉？`], v,
    [`${pc}% of ${p} = ${p * pc / 100}. ${p} − ${p * pc / 100} = ${v}.`, `${p} 的 ${pc}% 是 ${p * pc / 100}，${p} − ${p * pc / 100} = ${v}。`],
    [['First find the amount you save.', '先算省了多少钱。'], [`Or pay ${100 - pc}% of the price.`, `也可以直接算原价的 ${100 - pc}%。`]], { k: 'pc', p, pc }, { pre: 'RM', w: { [p * pc / 100]: ['That is how much you save. Now take it away from the price.', '那是省下的钱，还要用原价减去它。'] } });
},
/* ===== Time ===== */
t1(d) {
  const h = ri(1, 12), m = d === 1 ? pick([0, 30]) : d === 2 ? ri(0, 11) * 5 : ri(0, 59);
  return Q(['What time does the clock show? (12-hour)', '钟面显示几点几分？（12 小时制）'], [h, m], [`The short hand shows the hour (${h}); the long hand shows ${m} minutes.`, `短针指时（${h} 时），长针指分（${m} 分）。`],
    [['The short hand tells the hour.', '短针看小时。'], ['Each number is 5 minutes for the long hand.', '长针每指一个数字就是 5 分钟。']], { h, m }, { t: 'time', fig: P.clock(h, m, 'pic clockfig') });
},
t2(d) {
  if (d === 1 || (d === 3 && rand() < 0.3)) { const a = ri(0, 6), n = d === 1 ? ri(1, 6) : ri(10, 60), v = (a + n) % 7;
    const others = shuffle([0, 1, 2, 3, 4, 5, 6].filter(x => x !== v)).slice(0, 3);
    return mc([`Today is ${DAYS[a][0]}. What day will it be in ${n} days?`, `今天是${DAYS[a][1]}，${n} 天后是星期几？`], v, [v, ...others].map(x => [x, DAYS[x]]),
      [`${n} days = ${Math.floor(n / 7)} weeks and ${n % 7} days. ${DAYS[a][0]} + ${n % 7} = ${DAYS[v][0]}.`, `${n} 天 = ${Math.floor(n / 7)} 周零 ${n % 7} 天，${DAYS[a][1]}再过 ${n % 7} 天是${DAYS[v][1]}。`],
      [['A week has 7 days, then it repeats.', '一周 7 天，周而复始。'], ['Take away whole weeks first.', '先去掉整周。']], { k: 'dow', a, n }); }
  if (d === 2) { const i = ri(0, 11), M = MONTHS[i];
    return Q([`How many days are there in ${M[0]}${i === 1 ? ' in a year that is not a leap year' : ''}?`, `${i === 1 ? '平年的' : ''}${M[1]}有多少天？`], M[2], [`${M[0]} has ${M[2]} days.`, `${M[1]}有 ${M[2]} 天。`], [['Try the knuckle trick.', '试试"拳头记月法"。'], ['Knuckle months have 31 days.', '落在指关节上的月份有 31 天。']], { k: 'month', i }); }
  const i = pick([0, 2, 3, 4, 5, 6, 7, 8, 9, 10]), M = MONTHS[i], day = ri(20, M[2]), n = ri(8, 20), v = day + n - M[2], use = v > 0;
  const nn = use ? n : n + (M[2] - day) + 1, vv = use ? v : day + nn - M[2], nx = MONTHS[i + 1];
  return Q([`A holiday starts ${nn} days after ${M[0]} ${day}. Which day of ${nx[0]} is that?`, `${M[1]} ${day} 日过 ${nn} 天是假期开始日。那是${nx[1]}几日？`], vv,
    [`${M[2] - day} days reach the end of ${M[0]}; ${nn} − ${M[2] - day} = ${vv}.`, `到${M[1]}底还有 ${M[2] - day} 天，${nn} − ${M[2] - day} = ${vv}。`], [[`${M[0]} has ${M[2]} days.`, `${M[1]}有 ${M[2]} 天。`], ['Count to the end of the month first.', '先数到月底。']], { k: 'date', i, day, n: nn });
},
t3(d) {
  const start = ri(7, 17) * 60 + (d === 1 ? pick([0, 30]) : ri(0, 11) * 5), dur = d === 1 ? pick([30, 60, 90, 120]) : d === 2 ? ri(3, 22) * 5 : ri(65, 260), end = start + dur;
  if (d > 1 && rand() < 0.5) return Q([`A football match starts at ${ord(toT(start))} and ends at ${ord(toT(end))}. How many minutes does it last?`, `一场球赛 ${ord(toT(start))} 开始，${ord(toT(end))} 结束。用了多少分钟？`], dur,
    [`From ${ord(toT(start))} to ${ord(toT(end))} is ${Math.floor(dur / 60)} h ${dur % 60} min = ${dur} minutes.`, `经过 ${Math.floor(dur / 60)} 小时 ${dur % 60} 分 = ${dur} 分钟。`], [['Jump to the next full hour first.', '先跳到下一个整点。'], ['1 hour = 60 minutes, not 100.', '1 小时 = 60 分钟，不是 100。']], { k: 'len', start, end }, { suf: ['min', '分钟'] });
  return Q([`A cake goes into the oven at ${ord(toT(start))} and bakes for ${dur} minutes. When is it ready? (24-hour)`, `蛋糕 ${ord(toT(start))} 放进烤箱，烤 ${dur} 分钟。什么时候烤好？（24 小时制）`], toT(end),
    [`Add ${Math.floor(dur / 60)} h then ${dur % 60} min: ${ord(toT(end))}.`, `先加 ${Math.floor(dur / 60)} 小时，再加 ${dur % 60} 分：${ord(toT(end))}。`], [['Add the hours first.', '先加小时。'], ['When minutes reach 60, that is another hour.', '分钟满 60 进 1 小时。']], { k: 'end', start, dur }, { t: 'time', h24: true });
},
t4(d) {
  if (d === 1) { const h = ri(13, 23), m = ri(0, 11) * 5;
    return Q([`The train leaves at ${ord([h, m])}. Write it as a 12-hour time (p.m.).`, `火车 ${ord([h, m])} 出发。用 12 小时制表示（下午）。`], [h - 12, m], [`${h} − 12 = ${h - 12}, so ${h - 12}:${pad(m)} p.m.`, `${h} − 12 = ${h - 12}，即下午 ${h - 12}:${pad(m)}。`], [['After noon, take away 12.', '中午 12 点以后减 12。'], ['The minutes stay the same.', '分钟不变。']], { k: 'h12', h, m }, { t: 'time' }); }
  const first = ri(7, 9) * 60 + ri(0, 5) * 5, gap = pick([20, 25, 35, 40]), ride = ri(3, 11) * 5 + gap, stops = [['School', '学校'], ['Library', '图书馆'], ['Zoo', '动物园']];
  const rows = [0, 1, 2].map(i => [first + i * gap, first + i * gap + Math.floor(ride / 2), first + i * gap + ride]);
  const table = `<table class="tt"><tr><th>${T(['Stop', '站'])}</th><th>A</th><th>B</th><th>C</th></tr>` + stops.map((s, j) => `<tr><td>${T(s)}</td>` + rows.map(r => `<td>${ord(toT(r[j]))}</td>`).join('') + '</tr>').join('') + '</table>';
  const bus = ri(0, 2);
  if (d === 2) return Q([`Use the timetable. How many minutes does bus ${'ABC'[bus]} take from School to Zoo?`, `看时间表。${'ABC'[bus]} 号车从学校到动物园要多少分钟？`], ride, [`${ord(toT(rows[bus][0]))} to ${ord(toT(rows[bus][2]))} is ${ride} minutes.`, `从 ${ord(toT(rows[bus][0]))} 到 ${ord(toT(rows[bus][2]))} 是 ${ride} 分钟。`], [['Find the bus column.', '找到这班车那一列。'], ['Count from the School time to the Zoo time.', '从学校时间数到动物园时间。']], { k: 'ride', s: rows[bus][0], f: rows[bus][2] }, { fig: table, suf: ['min', '分钟'] });
  const arrive = rows[1][0] - ri(1, gap - 1);
  return Q([`You reach the School stop at ${ord(toT(arrive))}. How many minutes until the next bus?`, `你 ${ord(toT(arrive))} 到达学校站。还要等多少分钟才有下一班车？`], rows[1][0] - arrive, [`The next bus is at ${ord(toT(rows[1][0]))}: wait ${rows[1][0] - arrive} minutes.`, `下一班是 ${ord(toT(rows[1][0]))}，要等 ${rows[1][0] - arrive} 分钟。`], [['Find the first School time after you arrive.', '找出你到达之后的第一班车。'], ['Count the minutes in between.', '数一数中间隔了几分钟。']], { k: 'wait', arrive, deps: rows.map(r => r[0]) }, { fig: table, suf: ['min', '分钟'] });
},
/* ===== Measurement ===== */
u1(d) {
  if (d === 3) { const m = ri(1, 9), c = ri(1, 99);
    return Q([`${m} m ${c} cm = ? cm`, `${m} 米 ${c} 厘米 = ？厘米`], m * 100 + c, [`${m} m = ${m * 100} cm, plus ${c} cm = ${m * 100 + c} cm.`, `${m} 米 = ${m * 100} 厘米，再加 ${c} 厘米 = ${m * 100 + c} 厘米。`], [['1 m = 100 cm.', '1 米 = 100 厘米。'], ['Change metres first, then add.', '先把米换成厘米再相加。']], { k: 'mc', m, c }, { suf: 'cm' }); }
  const a = d === 1 ? 0 : ri(1, 6), len = ri(2, 12 - a), X = v => 14 + v * 24;
  let fig = rect(X(a), 14, len * 24, 22, '#ff9f43', 'rx="10"') + rect(6, 44, 304, 30, '#ffe9a8', 'stroke="#b98900"');
  for (let i = 0; i <= 12; i++) fig += line(X(i), 44, X(i), 54, '#243056', 1.5) + txt(X(i), 68, i, 10);
  return Q(['How long is the orange stick, in cm?', '橙色小棒长多少厘米？'], len, [`It goes from ${a} to ${a + len}: ${a + len} − ${a} = ${len} cm.`, `从 ${a} 到 ${a + len}：${a + len} − ${a} = ${len} 厘米。`], [['Where does it start? Where does it end?', '从哪里开始？到哪里结束？'], ['Length = end − start.', '长度 = 终点 − 起点。']], { k: 'ruler', s: a, f: a + len }, { fig: svg(320, 80, fig), suf: 'cm' });
},
u2(d) {
  if (d === 1) { const w = ri(2, 9) * 10, n = ri(2, 6);
    return Q([`One apple weighs ${w * 2} g. What do ${n} apples like it weigh (g)?`, `一个苹果重 ${w * 2} 克。${n} 个这样的苹果重多少克？`], w * 2 * n, [`${n} × ${w * 2} = ${w * 2 * n} g.`, `${n} × ${w * 2} = ${w * 2 * n} 克。`], [['Every apple weighs the same here.', '每个苹果一样重。'], ['Multiply.', '用乘法。']], { k: 'mul', w: w * 2, n }, { suf: 'g', fig: P.emoji(Array(n).fill('🍎'), 40) }); }
  if (d === 2) { const kg = ri(1, 7), g = ri(1, 19) * 50;
    return Q([`${kg} kg ${g} g = ? g`, `${kg} 千克 ${g} 克 = ？克`], kg * 1000 + g, [`${kg} × 1000 + ${g} = ${kg * 1000 + g} g.`, `${kg} × 1000 + ${g} = ${kg * 1000 + g} 克。`], [['1 kg = 1000 g.', '1 千克 = 1000 克。'], ['Convert the kilograms first.', '先换算千克。']], { k: 'kg', kg, g }, { suf: 'g' }); }
  const g = pick([200, 250, 400, 500]), n = pick([4, 8, 10, 12]);
  return Q([`${n} packets of rice weigh ${g} g each. What is the total in kg?`, `${n} 包米，每包 ${g} 克。一共重多少千克？`], n * g / 1000, [`${n} × ${g} = ${n * g} g = ${n * g / 1000} kg.`, `${n} × ${g} = ${n * g} 克 = ${n * g / 1000} 千克。`], [['Work in grams first.', '先用克来算。'], ['Divide grams by 1000 to get kg.', '克除以 1000 得千克。']], { k: 'pk', g, n }, { suf: 'kg' });
},
u3(d) {
  if (d === 1) { const v = ri(1, 9) * 100; let f = rect(70, 10, 90, 160, '#fff', 'stroke="#243056" stroke-width="4" rx="6"') + rect(73, 170 - v * 0.15, 84, v * 0.15 - 3, '#48dbfb');
    for (let i = 100; i <= 1000; i += 100) f += line(70, 170 - i * 0.15, i % 500 ? 82 : 94, 170 - i * 0.15, '#243056', 2) + txt(186, 174 - i * 0.15, i, 10);
    return Q(['How much water is in the jug (ml)?', '量杯里有多少毫升水？'], v, [`The water reaches the ${v} ml mark.`, `水面在 ${v} 毫升刻度处。`], [['Read the line level with the water.', '看和水面一样高的刻度。'], ['Each small mark is 100 ml.', '每一小格是 100 毫升。']], { k: 'jug', v }, { fig: svg(220, 180, f), suf: 'ml' }); }
  if (d === 2) { const c = pick([100, 200, 250, 500]), l = ri(1, 4);
    return Q([`How many ${c} ml cups can you fill from ${l} L of juice?`, `${l} 升果汁可以倒满几个 ${c} 毫升的杯子？`], l * 1000 / c, [`${l} L = ${l * 1000} ml. ${l * 1000} ÷ ${c} = ${l * 1000 / c}.`, `${l} 升 = ${l * 1000} 毫升，${l * 1000} ÷ ${c} = ${l * 1000 / c}。`], [['1 L = 1000 ml.', '1 升 = 1000 毫升。'], ['How many cups make 1 litre?', '几杯是 1 升？']], { k: 'cups', c, l }); }
  const l = ri(2, 5), a = ri(2, 9) * 100, b = ri(2, 9) * 100;
  return Q([`A bottle has ${l} L of water. You pour out ${a} ml and then ${b} ml. How many ml are left?`, `瓶里有 ${l} 升水，先倒出 ${a} 毫升，再倒出 ${b} 毫升。还剩多少毫升？`], l * 1000 - a - b, [`${l * 1000} − ${a} − ${b} = ${l * 1000 - a - b} ml.`, `${l * 1000} − ${a} − ${b} = ${l * 1000 - a - b} 毫升。`], [['Change litres into ml.', '先把升换成毫升。'], ['Take away both amounts.', '减去两次倒出的量。']], { k: 'left', l, a, b }, { suf: 'ml' });
},
u4(d) {
  if (d === 1) { const t = ri(1, 8) * 5; let f = rect(95, 10, 22, 160, '#fff', 'stroke="#243056" stroke-width="3" rx="11"') + circ(106, 178, 20, '#ff6b6b', 'stroke="#243056" stroke-width="3"') + rect(101, 166 - t * 3.6, 10, t * 3.6 + 8, '#ff6b6b');
    for (let i = 0; i <= 40; i += 5) f += line(117, 166 - i * 3.6, 126, 166 - i * 3.6, '#243056', 2) + txt(142, 170 - i * 3.6, i, 10);
    return Q(['What temperature does the thermometer show (°C)?', '温度计显示多少摄氏度？'], t, [`The red column reaches ${t} °C.`, `红色液柱到达 ${t} °C。`], [['Look at the top of the red column.', '看红色液柱的顶端。'], ['Each mark is 5 degrees.', '每一格是 5 度。']], { k: 'read', t }, { fig: svg(220, 204, f), suf: '°C' }); }
  if (d === 2) { const a = ri(24, 36), b = ri(-5, 18);
    return Q([`Kuala Lumpur is ${a}°C and a mountain town far away is ${b}°C. What is the difference?`, `吉隆坡气温 ${a}°C，远方山城 ${b}°C。两地相差多少度？`], a - b, [`${a} − (${b}) = ${a - b} degrees.`, `${a} − (${b}) = ${a - b} 度。`], [['Picture both on a number line.', '在数线上标出两个温度。'], ['Count the steps between them.', '数两点之间相隔多少格。']], { k: 'diff', a, b }, { suf: '°C' }); }
  const c = ri(0, 8) * 5;
  return Q([`Use F = C × 9 ÷ 5 + 32. What is ${c}°C in °F?`, `用公式 F = C × 9 ÷ 5 + 32，${c}°C 等于多少华氏度？`], c * 9 / 5 + 32, [`${c} × 9 ÷ 5 = ${c * 9 / 5}; + 32 = ${c * 9 / 5 + 32}°F.`, `${c} × 9 ÷ 5 = ${c * 9 / 5}，再加 32 = ${c * 9 / 5 + 32}°F。`], [['Multiply by 9 first.', '先乘 9。'], ['Then divide by 5 and add 32.', '再除以 5，最后加 32。']], { k: 'f', c }, { suf: '°F' });
},
u5(d) {
  const table = d === 1 ? [['m', 'cm', 100], ['cm', 'mm', 10], ['h', 'min', 60]] : d === 2 ? [['km', 'm', 1000], ['kg', 'g', 1000], ['L', 'ml', 1000], ['min', 's', 60]] : [['km', 'm', 1000], ['kg', 'g', 1000], ['m', 'cm', 100]];
  const [big, small, f] = pick(table), back = d === 3, v = back ? ri(105, 995) * (f / 100) : ri(2, 12);
  return Q(back ? [`${v} ${small} = ? ${big}`, `${v} ${small} = ？${big}`] : [`${v} ${big} = ? ${small}`, `${v} ${big} = ？${small}`], back ? v / f : v * f,
    [`1 ${big} = ${f} ${small}, so ${back ? `${v} ÷ ${f} = ${fnum(v / f)}` : `${v} × ${f} = ${v * f}`}.`, `1 ${big} = ${f} ${small}，所以 ${back ? `${v} ÷ ${f} = ${fnum(v / f)}` : `${v} × ${f} = ${v * f}`}。`],
    [[`1 ${big} = ${f} ${small}`, `1 ${big} = ${f} ${small}`], ['Big unit → small unit: multiply. Small → big: divide.', '大单位化小单位用乘，小单位化大单位用除。']], { v, f, back }, { suf: back ? big : small });
},
/* ===== Geometry ===== */
g1(d) {
  const n = ri(3, d === 1 ? 6 : 8);
  if (d === 1) return Q(['How many sides does this shape have?', '这个图形有几条边？'], n, [`It is a ${POLY[n][0]} with ${n} sides.`, `它是${POLY[n][1]}，有 ${n} 条边。`], [['Trace each side with your finger.', '用手指沿着每条边描一遍。'], ['Sides and corners match in number.', '边数和角数一样多。']], { k: 'sides', n }, { fig: P.shape(n, pick(PAL)) });
  if (d === 2) { const others = shuffle([3, 4, 5, 6, 7, 8].filter(x => x !== n)).slice(0, 3);
    return mc(['What is the name of this shape?', '这个图形叫什么？'], n, [n, ...others].map(x => [x, POLY[x]]), [`${n} sides: ${POLY[n][0]}.`, `${n} 条边：${POLY[n][1]}。`], [['Count the sides first.', '先数边。'], ['Penta = 5, hexa = 6, octa = 8.', '几条边就叫几边形。']], { k: 'name', n }, { fig: P.shape(n, pick(PAL)) }); }
  const a = ri(2, 5), b = ri(2, 5), c = ri(1, 4);
  return Q([`How many sides altogether do ${a} triangles, ${b} squares and ${c} hexagons have?`, `${a} 个三角形、${b} 个正方形和 ${c} 个六边形，一共有多少条边？`], a * 3 + b * 4 + c * 6, [`${a}×3 + ${b}×4 + ${c}×6 = ${a * 3 + b * 4 + c * 6}.`, `${a}×3 + ${b}×4 + ${c}×6 = ${a * 3 + b * 4 + c * 6}。`], [['A hexagon has 6 sides.', '六边形有 6 条边。'], ['Work out each shape, then add.', '分别算出再相加。']], { k: 'sum', a, b, c });
},
g2(d) {
  const id = pick(d === 1 ? ['cube', 'cuboid', 'sqpyr'] : Object.keys(SOLIDS)), S = SOLIDS[id];
  const ask = d === 1 ? 'f' : pick(['f', 'e', 'v']), idx = { f: 1, e: 2, v: 3 }[ask], word = { f: ['faces', '个面'], e: ['edges', '条棱'], v: ['vertices (corners)', '个顶点'] }[ask];
  return Q([`How many ${word[0]} does a ${S[0][0]} have?`, `${S[0][1]}有几${word[1]}？`], S[idx], [`A ${S[0][0]} has ${S[1]} faces, ${S[2]} edges, ${S[3]} vertices. Check: V − E + F = 2.`, `${S[0][1]}有 ${S[1]} 个面、${S[2]} 条棱、${S[3]} 个顶点。检验：顶点 − 棱 + 面 = 2。`],
    [['Turn the 3D model and count.', '转动立体模型数一数。'], ['Count top, bottom, then around the sides.', '先数上下，再数侧面。']], { id, ask }, { solid: id });
},
g3(d) {
  if (d === 3) { const k = ri(4, 7), x = ri(0, k - 1), y = ri(1, 6); let f = '';
    for (let i = 0; i <= 14; i++) f += line(20 + i * 20, 10, 20 + i * 20, 150, '#dfe5f5', 1) + (i % 2 === 0 ? txt(20 + i * 20, 164, i, 10) : '');
    for (let j = 0; j <= 7; j++) f += line(20, 150 - j * 20, 300, 150 - j * 20, '#dfe5f5', 1);
    f += line(20 + k * 20, 6, 20 + k * 20, 150, '#ff6b6b', 3, 'stroke-dasharray="7 5"') + circ(20 + x * 20, 150 - y * 20, 7, '#5f8dff');
    return Q([`The dot is at across = ${x}. Reflect it in the red mirror line at across = ${k}. What is the new "across" number?`, `圆点的横坐标是 ${x}。以横坐标 ${k} 处的红色对称轴作轴对称，新的横坐标是多少？`], 2 * k - x, [`It is ${k - x} steps left of the mirror, so it goes ${k - x} steps right: ${2 * k - x}.`, `它在对称轴左边 ${k - x} 格，对称点在右边 ${k - x} 格：${2 * k - x}。`], [['How far is the dot from the mirror?', '圆点离对称轴多远？'], ['The image is the same distance on the other side.', '对称点在另一侧同样远处。']], { k: 'ref', x, axis: k }, { fig: svg(320, 170, f) }); }
  const i = d === 1 ? ri(0, 3) : ri(0, SYMS.length - 1), S = SYMS[i];
  return Q([`How many lines of symmetry does a ${S[0]} have?`, `${S[1]}有几条对称轴？`], S[2], [`A ${S[0]} has ${S[2]} line${S[2] === 1 ? '' : 's'} of symmetry.`, `${S[1]}有 ${S[2]} 条对称轴。`], [['A line of symmetry folds the shape onto itself exactly.', '沿对称轴对折，两边完全重合。'], ['Try upright, flat and slanted folds.', '试试竖着、横着和斜着对折。']], { i });
},
g4(d) {
  if (d === 1) { const kind = pick(['acute', 'right', 'obtuse', 'straight', 'reflex']), deg = kind === 'acute' ? ri(2, 14) * 5 : kind === 'right' ? 90 : kind === 'obtuse' ? ri(21, 33) * 5 : kind === 'straight' ? 180 : ri(42, 66) * 5;
    const NM = { acute: ['acute', '锐角'], right: ['right', '直角'], obtuse: ['obtuse', '钝角'], straight: ['straight', '平角'], reflex: ['reflex', '优角'] };
    return mc(['What kind of angle is this?', '这是什么角？'], kind, Object.keys(NM).map(k => [k, NM[k]]), [`It is ${deg}°, which is ${kind}.`, `它是 ${deg}°，属于${NM[kind][1]}。`], [['Compare it with a square corner (90°).', '和直角（90°）比一比。'], ['Acute < 90 < obtuse < 180 < reflex.', '锐角 < 90 < 钝角 < 180 < 优角。']], { k: 'kind', deg }, { fig: P.angle(deg, false) }); }
  if (d === 2) { const a = ri(4, 31) * 5;
    return Q([`Two angles sit on a straight line. One is ${a}°. What is the other?`, `两个角组成一个平角，其中一个是 ${a}°。另一个是多少度？`], 180 - a, [`180 − ${a} = ${180 - a}°.`, `180 − ${a} = ${180 - a}°。`], [['A straight line is 180°.', '平角是 180°。'], ['Take the known angle away.', '减去已知的角。']], { k: 'line', a }, { suf: '°', fig: P.angle(a, true) }); }
  const a = ri(6, 16) * 5, b = ri(5, 16) * 5, point = rand() < 0.35, c = ri(8, 20) * 5;
  return Q(point ? [`Angles round a point: ${a}°, ${b}°, ${c}° and one more. Find it.`, `周角中有 ${a}°、${b}°、${c}° 和另一个角。求另一个角。`] : [`A triangle has angles ${a}° and ${b}°. What is the third angle?`, `三角形的两个角是 ${a}° 和 ${b}°。第三个角是多少度？`], point ? 360 - a - b - c : 180 - a - b,
    point ? [`360 − ${a} − ${b} − ${c} = ${360 - a - b - c}°.`, `360 − ${a} − ${b} − ${c} = ${360 - a - b - c}°。`] : [`180 − ${a} − ${b} = ${180 - a - b}°.`, `180 − ${a} − ${b} = ${180 - a - b}°。`],
    [[point ? 'A full turn is 360°.' : 'Angles in a triangle add to 180°.', point ? '周角是 360°。' : '三角形内角和是 180°。'], ['Subtract the angles you know.', '减去已知角。']], { k: point ? 'point' : 'tri', a, b, c }, { suf: '°' });
},
g5(d) {
  const w = ri(2, d === 1 ? 6 : 12), h = ri(2, d === 1 ? 5 : 10);
  if (d === 1) return Q(['Each small square is 1 cm². What is the area?', '每个小方格是 1 平方厘米。面积是多少？'], w * h, [`${h} rows × ${w} = ${w * h} cm².`, `${h} 行 × ${w} = ${w * h} 平方厘米。`], [['Area counts the squares inside.', '面积就是里面有多少个方格。'], ['Count one row, then how many rows.', '先数一行，再数有几行。']], { k: 'area', w, h }, { fig: P.area(w, h), suf: 'cm²' });
  if (d === 2) return Q([`A garden is ${w} m long and ${h} m wide. How much fence goes all round it?`, `花园长 ${w} 米、宽 ${h} 米。围一圈需要多长的篱笆？`], 2 * (w + h), [`2 × (${w} + ${h}) = ${2 * (w + h)} m.`, `2 × (${w} + ${h}) = ${2 * (w + h)} 米。`], [['Perimeter is the distance round the edge.', '周长是绕边一周的长度。'], ['Add all four sides.', '四条边相加。']], { k: 'perim', w, h }, { suf: 'm', w: { [w * h]: ['That is the area (inside). The fence goes around the edge.', '那是面积（里面）。篱笆是围在边上的。'] } });
  if (rand() < 0.5) { const b = ri(2, 10) * 2, t = ri(3, 11);
    return Q([`A triangle has base ${b} cm and height ${t} cm. What is its area?`, `三角形的底是 ${b} 厘米，高是 ${t} 厘米。面积是多少？`], b * t / 2, [`${b} × ${t} ÷ 2 = ${b * t / 2} cm².`, `${b} × ${t} ÷ 2 = ${b * t / 2} 平方厘米。`], [['A triangle is half of a rectangle.', '三角形是长方形的一半。'], ['base × height ÷ 2', '底 × 高 ÷ 2']], { k: 'tri', b, t }, { fig: P.triRect(), suf: 'cm²' }); }
  const W = ri(7, 12), H = ri(6, 10), x = ri(2, W - 3), y = ri(2, H - 3);
  return Q([`A ${W} m by ${H} m floor has a ${x} m by ${y} m corner cut away. What area is left?`, `一块 ${W} 米 × ${H} 米的地板，切掉一个 ${x} 米 × ${y} 米的角。剩下的面积是多少？`], W * H - x * y, [`${W}×${H} − ${x}×${y} = ${W * H} − ${x * y} = ${W * H - x * y} m².`, `${W}×${H} − ${x}×${y} = ${W * H} − ${x * y} = ${W * H - x * y} 平方米。`], [['Find the whole rectangle first.', '先算整个长方形。'], ['Take away the missing corner.', '减去缺掉的角。']], { k: 'L', W, H, x, y }, { suf: 'm²' });
},
g6(d) {
  const l = ri(2, d === 1 ? 4 : 10), w = ri(2, d === 1 ? 3 : 8), h = ri(2, d === 1 ? 4 : 9), V = l * w * h;
  if (d === 1) return Q(['How many unit cubes make this block?', '这个立体由几个小正方体组成？'], V, [`${l} × ${w} = ${l * w} in one layer, × ${h} layers = ${V}.`, `一层 ${l} × ${w} = ${l * w} 个，共 ${h} 层 = ${V} 个。`], [['Count one layer first.', '先数一层。'], ['Then count the layers.', '再数有几层。']], { k: 'v', l, w, h }, { fig: isoStack(Array.from({ length: w }, () => Array(l).fill(h))) });
  if (d === 2) return Q([`A fish tank is ${l} dm long, ${w} dm wide and ${h} dm high. What is its volume in dm³?`, `鱼缸长 ${l} 分米、宽 ${w} 分米、高 ${h} 分米。体积是多少立方分米？`], V, [`${l} × ${w} × ${h} = ${V} dm³ (that is ${V} litres).`, `${l} × ${w} × ${h} = ${V} 立方分米（也就是 ${V} 升）。`], [['Volume = length × width × height.', '体积 = 长 × 宽 × 高。'], ['Multiply two first, then the third.', '先乘两个数，再乘第三个。']], { k: 'v', l, w, h }, { suf: 'dm³' });
  return Q([`A box has volume ${V} cm³. It is ${l} cm long and ${w} cm wide. How tall is it?`, `盒子体积 ${V} 立方厘米，长 ${l} 厘米、宽 ${w} 厘米。高是多少？`], h, [`${V} ÷ (${l} × ${w}) = ${V} ÷ ${l * w} = ${h} cm.`, `${V} ÷ (${l} × ${w}) = ${V} ÷ ${l * w} = ${h} 厘米。`], [['Find the area of the base.', '先求底面积。'], ['Height = volume ÷ base area.', '高 = 体积 ÷ 底面积。']], { k: 'h', V, l, w }, { suf: 'cm' });
},
g7(d) {
  if (d === 1) { const s = ri(1, 9);
    return Q([`A cube has edges of ${s} cm. What is the area of its whole net (all 6 faces)?`, `正方体棱长 ${s} 厘米。它的展开图（6 个面）总面积是多少？`], 6 * s * s, [`One face ${s}×${s} = ${s * s}; 6 faces = ${6 * s * s} cm².`, `一个面 ${s}×${s} = ${s * s}，6 个面 = ${6 * s * s} 平方厘米。`], [['Unfold the cube: 6 squares.', '展开正方体：6 个正方形。'], ['Find one face first.', '先求一个面。']], { k: 'cube', s }, { suf: 'cm²' }); }
  const l = ri(2, 9), w = ri(2, 7), h = ri(2, 6), SA = 2 * (l * w + l * h + w * h);
  if (d === 2 || rand() < 0.5) return Q([`Find the surface area of a box ${l} cm × ${w} cm × ${h} cm.`, `求长 ${l}、宽 ${w}、高 ${h}（厘米）的长方体表面积。`], SA, [`2 × (${l * w} + ${l * h} + ${w * h}) = ${SA} cm².`, `2 × (${l * w} + ${l * h} + ${w * h}) = ${SA} 平方厘米。`], [['Faces come in 3 matching pairs.', '6 个面分成相同的 3 对。'], ['Find three different faces, add, then double.', '算出三种面，相加再乘 2。']], { k: 'cuboid', l, w, h }, { suf: 'cm²' });
  const s = ri(2, 9);
  return Q([`A cube has surface area ${6 * s * s} cm². What is its volume?`, `正方体的表面积是 ${6 * s * s} 平方厘米。它的体积是多少？`], s ** 3, [`One face = ${6 * s * s} ÷ 6 = ${s * s}, so edge = ${s}. Volume = ${s ** 3} cm³.`, `一个面 = ${6 * s * s} ÷ 6 = ${s * s}，所以棱长 = ${s}，体积 = ${s ** 3} 立方厘米。`], [['Divide by 6 to get one face.', '除以 6 得一个面的面积。'], ['Which number times itself gives that?', '哪个数乘自己等于它？']], { k: 'back', sa: 6 * s * s }, { suf: 'cm³' });
},
/* ===== Data & probability ===== */
d1(d) {
  const labels = shuffle([['cats', '猫'], ['dogs', '狗'], ['fish', '鱼'], ['birds', '鸟'], ['rabbits', '兔']]).slice(0, d === 1 ? 3 : 4), mul = d === 3 ? 5 : 1;
  const vals = labels.map(() => ri(1, 9) * mul), i = ri(0, vals.length - 1); let j = (i + 1) % vals.length;
  const fig = P.bars(vals, labels);
  if (d === 1) return Q([`How many pupils chose ${labels[i][0]}?`, `选${labels[i][1]}的学生有几人？`], vals[i], [`The ${labels[i][0]} bar reaches ${vals[i]}.`, `${labels[i][1]}的柱子高度是 ${vals[i]}。`], [['Find the bar with that name.', '找到对应名称的柱子。'], ['Read its height on the left scale.', '看左边的刻度。']], { k: 'read', vals, i }, { fig });
  if (d === 2) { const hi = vals[i] >= vals[j] ? i : j, lo = hi === i ? j : i;
    return Q([`How many more chose ${labels[hi][0]} than ${labels[lo][0]}?`, `选${labels[hi][1]}的比选${labels[lo][1]}的多几人？`], vals[hi] - vals[lo], [`${vals[hi]} − ${vals[lo]} = ${vals[hi] - vals[lo]}.`, `${vals[hi]} − ${vals[lo]} = ${vals[hi] - vals[lo]}。`], [['Read both bars.', '读出两根柱子。'], ['"How many more" means subtract.', '"多几个"用减法。']], { k: 'more', vals, i: hi, j: lo }, { fig }); }
  const tot = vals.reduce((a, b) => a + b, 0);
  return Q(['How many pupils were asked altogether?', '一共调查了多少名学生？'], tot, [`${vals.join(' + ')} = ${tot}.`, `${vals.join(' + ')} = ${tot}。`], [['Add every bar.', '把所有柱子相加。'], ['Look for pairs that make tens.', '找能凑整的两个数。']], { k: 'tot', vals }, { fig });
},
d2(d) {
  if (d < 3) { const key = d === 1 ? 2 : pick([5, 10]), k = ri(2, 7), half = d === 2 && rand() < 0.4;
    const v = k * key + (half ? key / 2 : 0); if (half && key % 2) return GEN.d2(1);
    return Q([`In a pictograph, one 🍦 means ${key} ice creams. ${half ? k + ' and a half' : k} symbols are shown for Monday. How many ice creams?`, `象形图中一个 🍦 代表 ${key} 支冰淇淋。星期一有 ${half ? k + ' 个半' : k + ' 个'}图标。卖了多少支？`], v, [`${half ? k + '.5' : k} × ${key} = ${v}.`, `${half ? k + '.5' : k} × ${key} = ${v}。`], [['Check the key.', '看清图例。'], ['A half symbol means half the key number.', '半个图标代表图例的一半。']], { k: 'pict', key, n: k, half }, { fig: P.emoji(Array(k).fill('🍦').concat(half ? ['◐'] : []), 38) }); }
  const tot = pick([40, 60, 80, 100, 120]), f = pick([[1, 2], [1, 4], [3, 4], [1, 5], [2, 5], [1, 10], [3, 10]]);
  return Q([`A pie chart shows ${tot} pupils. The "walk to school" slice is ${f[0]}/${f[1]} of the circle. How many pupils walk?`, `扇形图表示 ${tot} 名学生。"步行上学"占整个圆的 ${f[0]}/${f[1]}。步行的有几人？`], tot * f[0] / f[1], [`${tot} ÷ ${f[1]} × ${f[0]} = ${tot * f[0] / f[1]}.`, `${tot} ÷ ${f[1]} × ${f[0]} = ${tot * f[0] / f[1]}。`], [['The whole circle is everyone.', '整个圆代表全部学生。'], [`Split ${tot} into ${f[1]} equal parts.`, `把 ${tot} 平均分成 ${f[1]} 份。`]], { k: 'pie', tot, f }, { fig: P.pie(f[1], f[0]) });
},
d3(d) {
  const ask = d === 1 ? pick(['mode', 'range']) : d === 2 ? pick(['mean', 'median']) : pick(['mean', 'median', 'missing']);
  let data;
  if (ask === 'mode') { const m = ri(2, 9), rest = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9, 10].filter(x => x !== m)).slice(0, 3); data = shuffle([m, m, m, ...rest]); }
  else if (ask === 'mean' || ask === 'missing') { const n = d === 3 ? 5 : 4, mean = ri(5, 12); do { data = Array.from({ length: n - 1 }, () => ri(mean - 4, mean + 4)); data.push(mean * n - data.reduce((a, b) => a + b, 0)); } while (data[n - 1] < 0 || data[n - 1] > 25); }
  else data = Array.from({ length: d === 1 ? 5 : pick([5, 7]) }, () => ri(1, 20));
  const s = data.slice().sort((a, b) => a - b), sum = data.reduce((a, b) => a + b, 0), mean = sum / data.length;
  if (ask === 'missing') { const last = data[data.length - 1], shown = data.slice(0, -1);
    return Q([`The mean of ${data.length} scores is ${mean}. Four of them are ${shown.join(', ')}. What is the fifth?`, `${data.length} 个分数的平均数是 ${mean}。其中四个是 ${shown.join('、')}。第五个是多少？`], last, [`Total must be ${mean} × ${data.length} = ${sum}. ${sum} − ${sum - last} = ${last}.`, `总和应为 ${mean} × ${data.length} = ${sum}，${sum} − ${sum - last} = ${last}。`], [['What must all the scores add up to?', '所有分数的总和应该是多少？'], ['Total = mean × how many.', '总和 = 平均数 × 个数。']], { k: 'missing', mean, shown, n: data.length }); }
  const v = ask === 'mode' ? data.find(x => data.filter(y => y === x).length === 3) : ask === 'range' ? s[s.length - 1] - s[0] : ask === 'mean' ? mean : s[(s.length - 1) / 2];
  const NM = { mode: ['mode', '众数'], range: ['range', '极差（最大减最小）'], mean: ['mean (average)', '平均数'], median: ['median', '中位数'] }[ask];
  const how = ask === 'mean' ? [`${data.join(' + ')} = ${sum}; ${sum} ÷ ${data.length} = ${v}.`, `${data.join(' + ')} = ${sum}，${sum} ÷ ${data.length} = ${v}。`] : ask === 'mode' ? [`${v} appears most often.`, `${v} 出现次数最多。`] : ask === 'range' ? [`${s[s.length - 1]} − ${s[0]} = ${v}.`, `${s[s.length - 1]} − ${s[0]} = ${v}。`] : [`In order: ${s.join(', ')}. The middle one is ${v}.`, `从小到大：${s.join('、')}。中间的是 ${v}。`];
  return Q([`Find the ${NM[0]}: ${data.join(', ')}`, `求${NM[1]}：${data.join('、')}`], v, how, [['Put the numbers in order first.', '先把数从小到大排好。'], [ask === 'mean' ? 'Add them all, then share equally.' : ask === 'mode' ? 'Which number appears the most?' : ask === 'range' ? 'Biggest take away smallest.' : 'Cross off one from each end.', ask === 'mean' ? '全部相加，再平均分。' : ask === 'mode' ? '哪个数出现最多？' : ask === 'range' ? '最大数减最小数。' : '两端同时划掉，直到剩中间。']], { k: ask, data });
},
d4(d) {
  if (d === 3) { const sum = ri(3, 11), ways = 6 - Math.abs(7 - sum), g = gcd(ways, 36);
    return Q([`You roll two dice. What is the probability the total is ${sum}?`, `掷两枚骰子，点数和为 ${sum} 的概率是多少？`], [ways / g, 36 / g], [`${ways} of the 36 equally likely pairs give ${sum}: ${ways}/36.`, `36 种等可能的结果中有 ${ways} 种和为 ${sum}：${ways}/36。`], [['There are 6 × 6 = 36 possible pairs.', '共有 6 × 6 = 36 种组合。'], ['List the pairs that make the total.', '列出和为该数的所有组合。']], { k: 'dice', sum }, { t: 'frac' }); }
  const r = ri(1, 6), b = ri(1, 6), y = d === 2 ? ri(1, 5) : 0, tot = r + b + y, notRed = d === 2 && rand() < 0.4, num = notRed ? tot - r : r, g = gcd(num, tot);
  return Q([`A bag has ${r} red, ${b} blue${y ? ' and ' + y + ' yellow' : ''} marbles. You pick one without looking. What is the chance it is ${notRed ? 'NOT ' : ''}red?`, `袋里有 ${r} 颗红、${b} 颗蓝${y ? '、' + y + ' 颗黄' : ''}弹珠。闭眼摸一颗，${notRed ? '不是' : '是'}红色的可能性是几分之几？`], [num / g, tot / g], [`${num} good marbles out of ${tot}: ${num}/${tot}.`, `${tot} 颗中有 ${num} 颗符合：${num}/${tot}。`], [['Count all the marbles for the bottom number.', '弹珠总数作分母。'], ['Count the ones you want for the top.', '符合条件的作分子。']], { k: 'bag', r, b, y, notRed }, { t: 'frac', fig: P.emoji(Array(r).fill('🔴').concat(Array(b).fill('🔵'), Array(y).fill('🟡')), 30) });
},
/* ===== Algebra ===== */
b1(d) {
  const a = ri(2, d === 1 ? 3 : 6), b = ri(0, d === 1 ? 2 : 5), k = d === 1 ? 4 : d === 2 ? ri(6, 12) : ri(20, 100), term = i => a * i + b;
  return Q([`A tile pattern has ${term(1)}, ${term(2)}, ${term(3)} tiles in pictures 1, 2, 3. How many tiles are in picture ${k}?`, `瓷砖图案第 1、2、3 幅分别有 ${term(1)}、${term(2)}、${term(3)} 块。第 ${k} 幅有几块？`], term(k), [`It grows by ${a}. Rule: ${a} × picture number + ${b} → ${term(k)}.`, `每次多 ${a} 块。规律：${a} × 图号 + ${b} → ${term(k)}。`], [['How many tiles are added each time?', '每次增加几块？'], [`Rule: ${a} × n + ${b}`, `规律：${a} × n + ${b}`]], { t1: term(1), t2: term(2), k });
},
b2(d) {
  if (d === 1) { const x = ri(1, 12), a = ri(1, 12), sub = rand() < 0.4;
    return Q(sub ? [`□ − ${a} = ${x}`, `□ − ${a} = ${x}`] : [`□ + ${a} = ${x + a}`, `□ + ${a} = ${x + a}`], sub ? x + a : x, sub ? [`Undo − with +: ${x} + ${a} = ${x + a}.`, `减法用加法还原：${x} + ${a} = ${x + a}。`] : [`${x + a} − ${a} = ${x}.`, `${x + a} − ${a} = ${x}。`], [['What number makes both sides equal?', '什么数能让两边相等？'], ['Use the opposite operation.', '用相反的运算。']], sub ? { k: 'sub', a, c: x } : { k: 'add', a, c: x + a }); }
  if (d === 2) { const x = ri(2, 12), a = ri(2, 9), div = rand() < 0.4;
    return Q(div ? [`□ ÷ ${a} = ${x}`, `□ ÷ ${a} = ${x}`] : [`□ × ${a} = ${x * a}`, `□ × ${a} = ${x * a}`], div ? x * a : x, div ? [`${x} × ${a} = ${x * a}.`, `${x} × ${a} = ${x * a}。`] : [`${x * a} ÷ ${a} = ${x}.`, `${x * a} ÷ ${a} = ${x}。`], [['Multiplication and division undo each other.', '乘除互为逆运算。'], ['Work backwards.', '倒着算。']], div ? { k: 'div', a, c: x } : { k: 'mul', a, c: x * a }); }
  const x = ri(2, 12), a = ri(2, 9), b = ri(1, 15);
  return Q([`${a} × □ + ${b} = ${a * x + b}`, `${a} × □ + ${b} = ${a * x + b}`], x, [`First take away ${b}: ${a * x}. Then divide by ${a}: ${x}.`, `先减 ${b} 得 ${a * x}，再除以 ${a} 得 ${x}。`], [['Undo the last step first.', '先撤销最后一步。'], [`Take away ${b} from both sides.`, `两边同时减 ${b}。`]], { k: 'two', a, b, c: a * x + b });
},
b3(d) {
  const a = ri(2, d === 1 ? 4 : 9), b = ri(1, 9), f = x => a * x + b;
  if (d === 1) { const x = ri(2, 10);
    return Q([`Machine rule: × ${a}, then + ${b}. Put in ${x}. What comes out?`, `函数机规则：先 × ${a}，再 + ${b}。输入 ${x}，输出多少？`], f(x), [`${x} × ${a} = ${x * a}, + ${b} = ${f(x)}.`, `${x} × ${a} = ${x * a}，+ ${b} = ${f(x)}。`], [['Do the steps in order.', '按顺序做。'], ['Multiply first here.', '这里先乘。']], { k: 'fwd', a, b, x }); }
  if (d === 2) { const x = ri(2, 12);
    return Q([`Machine rule: × ${a}, then + ${b}. Out came ${f(x)}. What went in?`, `函数机规则：先 × ${a}，再 + ${b}。输出是 ${f(x)}，输入是多少？`], x, [`Go backwards: (${f(x)} − ${b}) ÷ ${a} = ${x}.`, `倒推：(${f(x)} − ${b}) ÷ ${a} = ${x}。`], [['Run the machine backwards.', '把机器倒着开。'], [`First − ${b}, then ÷ ${a}.`, `先减 ${b}，再除以 ${a}。`]], { k: 'back', a, b, out: f(x) }); }
  const x = ri(10, 20);
  return Q([`A machine turns 1 → ${f(1)}, 2 → ${f(2)}, 3 → ${f(3)}. What does it turn ${x} into?`, `函数机把 1 → ${f(1)}，2 → ${f(2)}，3 → ${f(3)}。那么 ${x} → ？`], f(x), [`Outputs rise by ${a}: rule × ${a} + ${b}. ${x} → ${f(x)}.`, `输出每次增加 ${a}：规则是 × ${a} + ${b}，${x} → ${f(x)}。`], [['How much does the output grow when the input grows by 1?', '输入加 1 时输出增加多少？'], ['Find the rule: × ? then + ?', '找规则：× ? 再 + ?']], { k: 'find', o1: f(1), o2: f(2), x });
},
b4(d) {
  const x = ri(2, 12), a = ri(2, 8), b = ri(1, 20);
  if (d === 1) return Q([`Solve: x + ${b} = ${x + b}`, `解方程：x + ${b} = ${x + b}`], x, [`x = ${x + b} − ${b} = ${x}.`, `x = ${x + b} − ${b} = ${x}。`], [['Keep the scales balanced.', '让天平保持平衡。'], [`Take ${b} from both sides.`, `两边同时减 ${b}。`]], { a: 1, b, c: 0, e: x + b });
  if (d === 2) return Q([`Solve: ${a}x + ${b} = ${a * x + b}`, `解方程：${a}x + ${b} = ${a * x + b}`], x, [`${a}x = ${a * x}, so x = ${x}.`, `${a}x = ${a * x}，所以 x = ${x}。`], [[`Take ${b} from both sides.`, `两边同时减 ${b}。`], [`Then divide both sides by ${a}.`, `两边同时除以 ${a}。`]], { a, b, c: 0, e: a * x + b });
  const c = ri(1, a - 1), e = (a - c) * x + b;
  return Q([`Solve: ${a}x + ${b} = ${c === 1 ? '' : c}x + ${e}`, `解方程：${a}x + ${b} = ${c === 1 ? '' : c}x + ${e}`], x, [`Take ${c === 1 ? '' : c}x from both sides: ${a - c}x + ${b} = ${e}. So x = ${x}.`, `两边同时减 ${c === 1 ? '' : c}x：${a - c}x + ${b} = ${e}，所以 x = ${x}。`], [['Get the x terms on one side.', '把含 x 的项移到同一边。'], ['Do the same thing to both sides.', '两边做同样的操作。']], { a, b, c, e });
},
/* ===== Logic ===== */
l1(d) {
  const type = d === 1 ? pick(['alt', 'square']) : d === 2 ? pick(['alt', 'square', 'tri']) : pick(['fib', 'tri', 'grow']);
  const s = ri(1, 9), p = ri(2, 5), q = ri(1, p - 1) || 1; let seq;
  if (type === 'square') { const o = d === 1 ? 1 : ri(1, 4); seq = [0, 1, 2, 3, 4, 5].map(i => (i + o) * (i + o)); }
  else if (type === 'tri') { const o = ri(1, 3); seq = [0, 1, 2, 3, 4, 5].map(i => (i + o) * (i + o + 1) / 2); }
  else if (type === 'fib') { seq = [ri(1, 4), ri(2, 6)]; while (seq.length < 6) seq.push(seq[seq.length - 1] + seq[seq.length - 2]); }
  else if (type === 'grow') { seq = [s]; for (let i = 1; i < 6; i++) seq.push(seq[i - 1] + i * p); }
  else { seq = [s + 3]; for (let i = 1; i < 6; i++) seq.push(seq[i - 1] + (i % 2 ? p : -q)); }
  const why = { square: ['square numbers', '平方数'], tri: ['differences grow by 1 each time (triangle numbers)', '相邻差每次多 1（三角形数）'], fib: ['each number is the sum of the two before it', '每个数是前两个数之和'], grow: [`differences are ${p}, ${2 * p}, ${3 * p}…`, `相邻差是 ${p}、${2 * p}、${3 * p}……`], alt: [`the steps alternate +${p}, −${q}`, `交替 +${p}、−${q}`] }[type];
  return Q([`What comes next? ${seq.slice(0, 5).join(', ')}, …`, `下一个数是什么？${seq.slice(0, 5).join('，')}，……`], seq[5], [`Pattern: ${why[0]}. Next is ${seq[5]}.`, `规律：${why[1]}。下一个是 ${seq[5]}。`], [['Write the differences between neighbours.', '写出相邻两数的差。'], [`Look for: ${why[0]}.`, `提示：${why[1]}。`]], { type, first: seq.slice(0, 5) });
},
l2(d) {
  if (d === 3) { const n = ri(3, 6), k = ri(0, 3), v = [(n - 2) ** 3, 6 * (n - 2) ** 2, 12 * (n - 2), 8][k];
    return Q([`A ${n}×${n}×${n} cube is painted outside, then cut into ${n ** 3} small cubes. How many small cubes have exactly ${k} painted face${k === 1 ? '' : 's'}?`, `把 ${n}×${n}×${n} 的正方体外面涂色，再切成 ${n ** 3} 个小正方体。恰好有 ${k} 个面涂色的有几个？`], v, [`${['Inside block', 'Middles of faces', 'Middles of edges', 'Corners'][k]}: ${v}.`, `${['内部', '各面中间', '各棱中间', '顶角'][k]}的小正方体：${v} 个。`], [['Where do cubes with 3 painted faces sit? Only at corners.', '3 面涂色的只在顶角。'], ['Think: corners, edges, faces, inside.', '分别想：顶角、棱、面、内部。']], { k: 'paint', n, faces: k }, { fig: isoStack(Array.from({ length: n }, () => Array(n).fill(n))) }); }
  const w = d === 1 ? 2 : 3, grid = Array.from({ length: w }, (_, y) => Array.from({ length: 3 }, (_, x) => ri(y === 0 ? 1 : 0, d === 1 ? 2 : 3)));
  for (let y = 1; y < w; y++) for (let x = 0; x < 3; x++) grid[y][x] = Math.min(grid[y][x], grid[y - 1][x]);
  const tot = grid.flat().reduce((a, b) => a + b, 0);
  return Q(['How many cubes are in this pile? (Some are hidden! No cube floats.)', '这堆积木一共有几块？（有些被挡住了！没有悬空的积木。）'], tot, [`Count tower by tower: ${grid.flat().filter(x => x).join(' + ')} = ${tot}.`, `一柱一柱地数：${grid.flat().filter(x => x).join(' + ')} = ${tot}。`], [['Count one tower at a time.', '一柱一柱地数。'], ['A top cube must have cubes below it.', '上面的积木下面一定有积木。']], { k: 'pile', grid }, { fig: isoStack(grid) });
},
l3(d) {
  const n = d === 1 ? 3 : d === 2 ? 4 : 5, people = shuffle(NAMES).slice(0, n), pos = d === 3 && rand() < 0.5 ? ri(1, n - 2) : pick([0, n - 1]);
  const clues = shuffle(people.slice(0, -1).map((p, i) => [i, i + 1]));
  const en = clues.map(([i, j]) => `${people[i][0]} is taller than ${people[j][0]}.`).join(' '), zh = clues.map(([i, j]) => `${people[i][1]}比${people[j][1]}高。`).join('');
  const ORD = [['second', '第二'], ['third', '第三'], ['fourth', '第四']];
  const who = pos === 0 ? ['the tallest', '最高'] : pos === n - 1 ? ['the shortest', '最矮'] : [`${ORD[pos - 1][0]} tallest`, `第${['二', '三', '四'][pos - 1]}高`];
  return mc([`${en} Who is ${who[0]}?`, `${zh}谁是${who[1]}的？`], pos, people.map((p, i) => [i, p]), [`In order from tall to short: ${people.map(p => p[0]).join(' > ')}.`, `从高到矮：${people.map(p => p[1]).join(' > ')}。`], [['Draw a line and place names in order.', '画一条线，把名字按高矮排好。'], ['Find someone who is never "shorter" in any clue.', '找出在线索里从没被说"比别人矮"的人。']], { clues, pos, n });
},
l4(d) {
  if (d === 3 && rand() < 0.5) { const n = ri(3, 8);
    return Q([`Tower of Hanoi: what is the fewest moves to shift ${n} discs?`, `汉诺塔：移动 ${n} 个圆盘最少需要几步？`], 2 ** n - 1, [`Each extra disc doubles the work and adds 1: ${2 ** n - 1}.`, `每多一个盘，步数翻倍再加 1：${2 ** n - 1}。`], [['1 disc: 1 move. 2 discs: 3. 3 discs: 7.', '1 盘 1 步，2 盘 3 步，3 盘 7 步。'], ['Double and add 1.', '翻倍再加 1。']], { k: 'hanoi', n }); }
  let sq = [[2, 7, 6], [9, 5, 1], [4, 3, 8]]; for (let i = ri(0, 3); i > 0; i--) sq = sq[0].map((_, c) => sq.map(r => r[c]).reverse()); if (rand() < 0.5) sq = sq.map(r => r.slice().reverse());
  const add = d === 1 ? 0 : ri(1, 9), mul = d === 3 ? ri(2, 4) : 1; sq = sq.map(r => r.map(v => v * mul + add));
  const y = ri(0, 2), x = ri(0, 2), sum = 15 * mul + 3 * add;
  const fig = `<table class="magic">${sq.map((r, j) => '<tr>' + r.map((v, i) => `<td>${i === x && j === y ? '?' : v}</td>`).join('') + '</tr>').join('')}</table>`;
  return Q(['Magic square: every row, column and diagonal has the same total. Find the missing number.', '幻方：每行、每列、每条对角线的和都相等。求缺少的数。'], sq[y][x], [`The magic total is ${sum}. ${sum} − ${sum - sq[y][x]} = ${sq[y][x]}.`, `幻和是 ${sum}，${sum} − ${sum - sq[y][x]} = ${sq[y][x]}。`], [['Add a row that has no gap.', '先把没有空格的一行加起来。'], ['Then use the row with the gap.', '再看有空格的那一行。']], { k: 'magic', sq: sq.map((r, j) => r.map((v, i) => i === x && j === y ? null : v)) }, { fig });
},
/* ===== Olympiad ===== */
o1(d) {
  let a = 1, step = 1, n;
  if (d === 1) n = pick([10, 20]); else if (d === 2) { n = ri(15, 100); } else { step = pick([2, 3, 4, 5]); a = ri(1, 9); n = ri(10, 40); }
  const last = a + (n - 1) * step, sum = (a + last) * n / 2;
  const seq = `${a} + ${a + step} + ${a + 2 * step} + … + ${last}`;
  return Q([`Find the sum: ${seq}`, `求和：${seq}`], sum, [`Pair first with last: ${a} + ${last} = ${a + last}. There are ${n} numbers, so sum = ${a + last} × ${n} ÷ 2 = ${sum}.`, `首尾配对：${a} + ${last} = ${a + last}，共 ${n} 个数，和 = ${a + last} × ${n} ÷ 2 = ${sum}。`], [['Pair the first and last numbers.', '把第一个和最后一个配对。'], [`There are ${n} numbers in the list.`, `这一列共有 ${n} 个数。`]], { a, step, last });
},
o2(d) {
  const k = pick(d === 1 ? ['outfit', 'arrange'] : d === 2 ? ['outfit', 'hand', 'digits'] : ['hand', 'paths', 'digits0', 'arrange']);
  const fact = n => n <= 1 ? 1 : n * fact(n - 1), C = (n, r) => { let v = 1; for (let i = 1; i <= r; i++) v = v * (n - r + i) / i; return Math.round(v); };
  if (k === 'outfit') { const a = ri(2, 5), b = ri(2, 4), c = d === 1 ? 1 : ri(2, 3);
    return Q([`You have ${a} shirts, ${b} shorts${c > 1 ? ' and ' + c + ' caps' : ''}. How many different outfits?`, `你有 ${a} 件上衣、${b} 条短裤${c > 1 ? '和 ' + c + ' 顶帽子' : ''}。有多少种不同的搭配？`], a * b * c, [`Multiply the choices: ${a} × ${b}${c > 1 ? ' × ' + c : ''} = ${a * b * c}.`, `选择数相乘：${a} × ${b}${c > 1 ? ' × ' + c : ''} = ${a * b * c}。`], [['Each shirt can go with every pair of shorts.', '每件上衣可配每条短裤。'], ['Draw a tree diagram.', '画一个树状图。']], { k, a, b, c }); }
  if (k === 'arrange') { const n = d === 3 ? ri(4, 6) : 3;
    return Q([`In how many different orders can ${n} friends stand in a line?`, `${n} 个朋友排成一排，有多少种不同的排法？`], fact(n), [`${Array.from({ length: n }, (_, i) => n - i).join(' × ')} = ${fact(n)}.`, `${Array.from({ length: n }, (_, i) => n - i).join(' × ')} = ${fact(n)}。`], [['How many choices for the first place?', '第一个位置有几种选择？'], ['Then one fewer for each next place.', '之后每个位置少一种。']], { k, n }); }
  if (k === 'hand') { const n = ri(5, d === 3 ? 25 : 10);
    return Q([`${n} children each shake hands once with every other child. How many handshakes?`, `${n} 个小朋友两两握手一次，一共握手多少次？`], C(n, 2), [`Each of ${n} shakes ${n - 1} hands, counted twice: ${n} × ${n - 1} ÷ 2 = ${C(n, 2)}.`, `每人握 ${n - 1} 次，每次被数了两遍：${n} × ${n - 1} ÷ 2 = ${C(n, 2)}。`], [['Try with 3 or 4 children first.', '先用 3、4 个人试一试。'], ['Every handshake has two people.', '一次握手涉及两个人。']], { k, n }); }
  if (k === 'paths') { const m = ri(2, 5), n = ri(2, 4);
    return Q([`A robot walks on a grid, only right or up. It must go ${m} steps right and ${n} steps up. How many different paths?`, `机器人在方格上只能向右或向上走，要向右 ${m} 步、向上 ${n} 步。有多少条不同的路线？`], C(m + n, n), [`Each corner = paths from the left + from below. Total ${C(m + n, n)}.`, `每个交点的走法 = 左边的 + 下边的。共 ${C(m + n, n)} 条。`], [['Write on each corner how many ways reach it.', '在每个交点写上到达它的走法数。'], ['Add the number on the left and below.', '把左边和下边的数相加。']], { k, m, n }); }
  const zero = k === 'digits0', pool = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, ri(3, 4)); if (zero) pool.push(0);
  const n = pool.length, v = zero ? (n - 1) * (n - 1) * (n - 2) : n * (n - 1) * (n - 2);
  return Q([`Using the digits ${pool.slice().sort().join(', ')} without repeating, how many three-digit numbers can you make?`, `用数字 ${pool.slice().sort().join('、')}（不重复），可以组成多少个三位数？`], v, [zero ? `Hundreds cannot be 0: ${n - 1} × ${n - 1} × ${n - 2} = ${v}.` : `${n} × ${n - 1} × ${n - 2} = ${v}.`, zero ? `百位不能是 0：${n - 1} × ${n - 1} × ${n - 2} = ${v}。` : `${n} × ${n - 1} × ${n - 2} = ${v}。`], [['Choose the hundreds digit first.', '先选百位。'], [zero ? 'A number cannot start with 0.' : 'Each choice leaves one fewer digit.', zero ? '首位不能是 0。' : '每选一个就少一个。']], { k: 'digits', pool });
},
o3(d) {
  const k = pick(d === 1 ? ['factors', 'lcm'] : d === 2 ? ['factors', 'lcm', 'last'] : ['last', 'crt', 'factors']);
  if (k === 'factors') { const n = d === 1 ? pick([12, 16, 18, 20, 24]) : d === 2 ? pick([36, 48, 60, 72, 100]) : pick([120, 144, 180, 360]); const list = []; for (let i = 1; i <= n; i++) if (n % i === 0) list.push(i);
    return Q([`How many factors does ${n} have?`, `${n} 有多少个因数？`], list.length, [`${list.join(', ')} → ${list.length} factors.`, `${list.join('、')} → 共 ${list.length} 个。`], [['Find factor pairs: 1 × n, 2 × …', '成对找因数：1 × n、2 × ……'], ['Stop when the pairs meet in the middle.', '当两个因数相遇时就停止。']], { k, n }); }
  if (k === 'lcm') { const [a, b] = pick([[4, 6], [6, 8], [8, 12], [5, 7], [9, 12], [10, 15], [6, 10], [12, 18], [14, 21]]), v = a * b / gcd(a, b);
    return Q([`One light flashes every ${a} seconds, another every ${b} seconds. They flash together now. After how many seconds will they next flash together?`, `一盏灯每 ${a} 秒闪一次，另一盏每 ${b} 秒闪一次。现在同时闪，多少秒后再次同时闪？`], v, [`The lowest common multiple of ${a} and ${b} is ${v}.`, `${a} 和 ${b} 的最小公倍数是 ${v}。`], [['List the multiples of each.', '分别列出倍数。'], ['Find the first number in both lists.', '找第一个公共的倍数。']], { k, a, b }); }
  if (k === 'last') { const base = pick([2, 3, 7, 8]), e = ri(10, 60), cyc = { 2: [2, 4, 8, 6], 3: [3, 9, 7, 1], 7: [7, 9, 3, 1], 8: [8, 4, 2, 6] }[base], v = cyc[(e - 1) % 4];
    return Q([`What is the last digit of ${base} multiplied by itself ${e} times (${base}^${e})?`, `${base} 的 ${e} 次方（${e} 个 ${base} 相乘）个位数字是几？`], v, [`Last digits repeat: ${cyc.join(', ')}. ${e} leaves remainder ${e % 4} when divided by 4 → ${v}.`, `个位按 ${cyc.join('、')} 循环。${e} 除以 4 余 ${e % 4} → ${v}。`], [['Work out the first few powers.', '先算前几个次方。'], ['The last digits repeat every 4.', '个位每 4 个一循环。']], { k, base, e }); }
  const [a, b] = pick([[3, 5], [4, 7], [5, 6], [5, 7], [3, 8]]), r = ri(1, a - 1), s = ri(1, b - 1); let v = 1; while (!(v % a === r && v % b === s)) v++;
  return Q([`Find the smallest number that leaves remainder ${r} when divided by ${a}, and remainder ${s} when divided by ${b}.`, `求最小的数：除以 ${a} 余 ${r}，除以 ${b} 余 ${s}。`], v, [`Numbers giving remainder ${s} with ${b}: ${s}, ${s + b}, ${s + 2 * b}… The first that works with ${a} is ${v}.`, `除以 ${b} 余 ${s} 的数：${s}、${s + b}、${s + 2 * b}……第一个满足除以 ${a} 余 ${r} 的是 ${v}。`], [['List numbers that satisfy one condition.', '先列出满足一个条件的数。'], ['Test each with the other condition.', '再逐个检验另一个条件。']], { k, a, r, b, s });
},
o4(d) {
  const k = pick(d === 1 ? ['squares', 'angsum'] : d === 2 ? ['squares', 'angsum', 'regular'] : ['rects', 'regular', 'mid']);
  if (k === 'squares') { const n = ri(3, d === 1 ? 4 : 8), v = n * (n + 1) * (2 * n + 1) / 6;
    return Q([`How many squares of ALL sizes are on a ${n} × ${n} grid?`, `${n} × ${n} 的方格图中，一共有多少个（各种大小的）正方形？`], v, [`${Array.from({ length: n }, (_, i) => (n - i) ** 2).join(' + ')} = ${v}.`, `${Array.from({ length: n }, (_, i) => (n - i) ** 2).join(' + ')} = ${v}。`], [['Count 1×1 squares, then 2×2, and so on.', '先数 1×1，再数 2×2……'], [`There are ${(n - 1) ** 2} squares of size 2×2.`, `2×2 的正方形有 ${(n - 1) ** 2} 个。`]], { k, n }, { fig: P.area(n, n, { one: 1 }) }); }
  if (k === 'angsum') { const n = ri(4, 10);
    return Q([`What do the inside angles of a ${n}-sided polygon add up to?`, `${n} 边形的内角和是多少度？`], (n - 2) * 180, [`It splits into ${n - 2} triangles: ${n - 2} × 180 = ${(n - 2) * 180}°.`, `可以分成 ${n - 2} 个三角形：${n - 2} × 180 = ${(n - 2) * 180}°。`], [['Draw lines from one corner.', '从一个顶点画对角线。'], ['How many triangles appear?', '分出几个三角形？']], { k, n }, { suf: '°', fig: n <= 8 ? P.shape(n, '#ffe9a8') : '' }); }
  if (k === 'regular') { const n = pick([5, 6, 8, 9, 10, 12]);
    return Q([`Each inside angle of a regular ${n}-sided polygon is how many degrees?`, `正 ${n} 边形的每个内角是多少度？`], (n - 2) * 180 / n, [`(${n} − 2) × 180 ÷ ${n} = ${(n - 2) * 180 / n}°.`, `(${n} − 2) × 180 ÷ ${n} = ${(n - 2) * 180 / n}°。`], [['First find the total of all angles.', '先求内角和。'], ['All the angles are equal.', '每个角相等。']], { k, n }, { suf: '°' }); }
  if (k === 'rects') { const m = ri(2, 5), n = ri(2, 4), v = m * (m + 1) / 2 * n * (n + 1) / 2;
    return Q([`How many rectangles (including squares) are in a grid ${m} wide and ${n} tall?`, `宽 ${m} 格、高 ${n} 格的方格图中，有多少个长方形（含正方形）？`], v, [`Choose 2 of ${m + 1} vertical lines and 2 of ${n + 1} horizontal lines: ${m * (m + 1) / 2} × ${n * (n + 1) / 2} = ${v}.`, `从 ${m + 1} 条竖线选 2 条、${n + 1} 条横线选 2 条：${m * (m + 1) / 2} × ${n * (n + 1) / 2} = ${v}。`], [['A rectangle is fixed by two vertical and two horizontal lines.', '两条竖线和两条横线确定一个长方形。'], ['Count the choices for each pair.', '分别数两种线的选法。']], { k, m, n }, { fig: P.area(m, n, { one: 1 }) }); }
  const s = ri(2, 10) * 2;
  return Q([`Join the midpoints of a square with side ${s} cm to make a smaller tilted square. What is the area of the small square?`, `把边长 ${s} 厘米的正方形各边中点连起来，得到一个斜的小正方形。小正方形的面积是多少？`], s * s / 2, [`The four corner triangles fill exactly the other half: ${s}² ÷ 2 = ${s * s / 2} cm².`, `四个角上的三角形正好占另一半：${s}² ÷ 2 = ${s * s / 2} 平方厘米。`], [['Fold the four corners inwards.', '把四个角向里折。'], ['The corners cover the small square exactly.', '四个角刚好盖住小正方形。']], { k, s }, { suf: 'cm²', fig: svg(160, 160, rect(20, 20, 120, 120, '#ffe9a8', 'stroke="#243056" stroke-width="3"') + poly([[80, 20], [140, 80], [80, 140], [20, 80]], '#48dbfb', 'stroke="#243056" stroke-width="3"')) });
},
o5(d) {
  const k = pick(d === 1 ? ['legs', 'socks'] : d === 2 ? ['legs', 'socks', 'back'] : ['legs', 'back', 'same']);
  if (k === 'legs') { const c = ri(2, d === 1 ? 8 : 20), r = ri(2, d === 1 ? 8 : 20), heads = c + r, legs = 2 * c + 4 * r, askC = rand() < 0.5;
    return Q([`A farm has chickens and rabbits: ${heads} heads and ${legs} legs. How many ${askC ? 'chickens' : 'rabbits'}?`, `鸡兔同笼：共有 ${heads} 个头、${legs} 条腿。${askC ? '鸡' : '兔'}有几只？`], askC ? c : r, [`If all were chickens: ${2 * heads} legs. Extra ${legs - 2 * heads} legs ÷ 2 = ${r} rabbits, so ${c} chickens.`, `假设全是鸡：${2 * heads} 条腿。多出 ${legs - 2 * heads} 条，÷ 2 = ${r} 只兔，鸡 ${c} 只。`], [['Imagine every animal is a chicken.', '先假设全是鸡。'], ['Each rabbit adds 2 more legs.', '每换一只兔多 2 条腿。']], { k, heads, legs, askC }, { fig: P.emoji(['🐔', '🐇'], 56) }); }
  if (k === 'socks') { const c = ri(3, 8);
    return Q([`A drawer has socks in ${c} colours (plenty of each). In the dark, how many must you take to be SURE of a matching pair?`, `抽屉里有 ${c} 种颜色的袜子（每种很多）。摸黑至少拿几只，才能保证有一双同色的？`], c + 1, [`Worst case: one of each colour (${c}). The next one must match: ${c + 1}.`, `最坏情况：每种颜色各一只（${c} 只），下一只一定配对：${c + 1}。`], [['Think about the unluckiest case.', '想想最倒霉的情况。'], ['How many can you take with no pair?', '最多拿几只还配不成对？']], { k, c }); }
  if (k === 'same') { const c = ri(3, 6), n = ri(3, 5);
    return Q([`A jar has sweets of ${c} flavours. How many must you take to be SURE of ${n} of the same flavour?`, `罐里有 ${c} 种口味的糖。至少拿几颗，才能保证有 ${n} 颗口味相同？`], c * (n - 1) + 1, [`Worst case: ${n - 1} of each = ${c * (n - 1)}; one more gives ${c * (n - 1) + 1}.`, `最坏情况：每种 ${n - 1} 颗共 ${c * (n - 1)} 颗，再多一颗：${c * (n - 1) + 1}。`], [['Fill each flavour with as many as possible without reaching the goal.', '让每种口味尽量多但还不达标。'], ['Then take one more.', '再多拿一颗。']], { k, c, n }); }
  const x = ri(4, 20), a = ri(2, 5), b = ri(3, 12), c = ri(2, 4); const y = (x * c + b - a * 0) ;
  const out = x * c + b - a;
  return Q([`I think of a number, multiply it by ${c}, add ${b}, then take away ${a}. I get ${out}. What was my number?`, `我想了一个数，乘 ${c}，加 ${b}，再减 ${a}，得到 ${out}。我想的数是多少？`], x, [`Work backwards: (${out} + ${a} − ${b}) ÷ ${c} = ${x}.`, `倒推：(${out} + ${a} − ${b}) ÷ ${c} = ${x}。`], [['Start from the end and undo each step.', '从结果开始，逐步还原。'], ['+ undoes −, ÷ undoes ×.', '加抵消减，除抵消乘。']], { k: 'back', c, b, a, out });
},
o6(d) {
  const k = pick(d === 1 ? ['dist', 'age'] : d === 2 ? ['meet', 'age'] : ['meet', 'work', 'age']);
  if (k === 'dist') { const s = ri(3, 15), t = ri(2, 6);
    return Q([`A cyclist rides ${s} km every hour for ${t} hours. How far is that (km)?`, `骑车人每小时骑 ${s} 千米，骑了 ${t} 小时。一共多少千米？`], s * t, [`Distance = speed × time = ${s} × ${t} = ${s * t} km.`, `路程 = 速度 × 时间 = ${s} × ${t} = ${s * t} 千米。`], [['How far after 1 hour? 2 hours?', '1 小时走多远？2 小时呢？'], ['Distance = speed × time.', '路程 = 速度 × 时间。']], { k, s, t }, { suf: 'km' }); }
  if (k === 'meet') { const a = ri(3, 12), b = ri(3, 12), t = ri(2, 6), D = (a + b) * t;
    return Q([`Two friends are ${D} km apart and ride towards each other at ${a} km/h and ${b} km/h. After how many hours do they meet?`, `两人相距 ${D} 千米，同时相向而行，速度分别是每小时 ${a} 和 ${b} 千米。几小时后相遇？`], t, [`Every hour they get ${a + b} km closer. ${D} ÷ ${a + b} = ${t} hours.`, `每小时靠近 ${a + b} 千米。${D} ÷ ${a + b} = ${t} 小时。`], [['How much closer do they get in one hour?', '一小时靠近多少？'], ['Add the speeds.', '把速度相加。']], { k, a, b, D }); }
  if (k === 'work') { const [a, b] = pick([[3, 6], [4, 12], [6, 12], [10, 15], [12, 24], [20, 30]]), v = a * b / (a + b);
    return Q([`Ali paints a fence in ${a} hours. Mei paints it in ${b} hours. Working together, how many hours?`, `阿里刷一面篱笆要 ${a} 小时，美玲要 ${b} 小时。两人合作要几小时？`], v, [`In 1 hour: 1/${a} + 1/${b} = 1/${v} of the fence, so ${v} hours.`, `每小时完成 1/${a} + 1/${b} = 1/${v}，所以需要 ${v} 小时。`], [['What part does each paint in one hour?', '每人一小时完成几分之几？'], ['Add the parts.', '把两部分相加。']], { k, a, b }); }
  const m = ri(3, 4), child = ri(4, 10), parent = child * m, later = child * (m - 2);
  if (later > 0) return Q([`A parent is ${parent} and a child is ${child}. In how many years will the parent be exactly twice as old as the child?`, `妈妈 ${parent} 岁，孩子 ${child} 岁。几年后妈妈的年龄正好是孩子的 2 倍？`], later, [`The age gap stays ${parent - child}. Twice happens when the child is ${parent - child}: in ${later} years.`, `年龄差永远是 ${parent - child}。当孩子 ${parent - child} 岁时正好是 2 倍：${later} 年后。`], [['The difference in ages never changes.', '年龄差永远不变。'], ['When is the child’s age equal to the difference?', '孩子什么时候等于年龄差？']], { k: 'age', parent, child });
  return GEN.o6(1);
}
};
