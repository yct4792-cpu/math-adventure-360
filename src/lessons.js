'use strict';
/* Curriculum: 11 worlds, 56 lessons. S(en, zh, picture) is one animated "why it works" step. */
const S = (en, zh, pic) => [en, zh, pic];
const W = (en, zh, den, dzh) => [en, zh, den, dzh];
/* videos found by web search on 28 Dec 2026; titles as the search listed them */
const VIDEOS = {
  T5Qf0qSSJFI: 'Math Antics - Place Value', EGkrssfLdZ0: 'Math Antics - Decimal Place Value', I1u3pM9g9o8: 'What Are Fractions? - Math Antics', pWJzqTYS8no: 'Fractions on the Number Line - Math Antics', do_IbHId2Os: 'Math Antics - Convert any Fraction to a Decimal', Zcc8etQR49c: 'Math Antics - Perimeter', ZZIkvTWFnYo: 'Math Antics Area', EcVRXQKzZjo: 'Math Antics Angles & Degrees', f2LUpJgOi1U: 'Math Antics - Mean, Median and Mode', KzfWUEJjG18: 'Math Antics - Basic Probability', '3idLmqvghkY': 'Odd Side Story & Odds and Evens compilation', '5mkQ6H806Yc': 'Math Antics - Multi-Digit Multiplication', f3bo0dfdaKk: 'Math Antics - Ratios And Rates', t5osQpRvxFo: 'Percents', vZHD5tnGqjE: 'Telling Time For Children', YppG6YY9JPs: 'Units of Time for Kids', Kibgf9jCDEs: 'Metric System for Kids', i1sUWP80cmA: 'Measurement/Length: mm cm m and km for Kids', 'uVg-hvZhzUY': '3D Shapes Faces Edges Vertices', cF33Y7VtF5Y: 'Vertices, edges and faces for kids (3D shapes)', S91lswNwkVw: '认识马币-懂马来西亚币值 Ringgit dan sen', YytHuow4VnU: 'Can you solve the sea monster riddle? - Dan Finkel (TED-Ed)', 'SEDabz-hyKo': 'Can you solve the Big Bang riddle? - James Tanton (TED-Ed)', HDLBCv4yyIs: 'Fundamental principle of counting', 'SXPsfr-Fnu4': 'LCM: Prime Factorization Method - Math Antics Extras', NybHckSEQBI: 'Algebra Basics: What Is Algebra? - Math Antics', '0Rg7_NY_TyA': 'Lines of Symmetry Made Easy!'
};
const WORLDS = [
  { id: 'n', name: ['Number Cove', '数字海湾'], color: '#38bdf8', icon: '🐠', about: ['Counting, place value, patterns and number lines', '数数、位值、规律与数线'] },
  { id: 'a', name: ['Operation Jungle', '运算丛林'], color: '#34d399', icon: '🐒', about: ['Add, subtract, multiply, divide and times tables', '加减乘除与乘法表'] },
  { id: 'f', name: ['Fraction Bakery', '分数面包坊'], color: '#fb923c', icon: '🥧', about: ['Fractions, decimals, percentages and ratios', '分数、小数、百分比与比'] },
  { id: 'm', name: ['Ringgit Market', '令吉市集'], color: '#f472b6', icon: '🛍️', about: ['Money, change, saving and discounts', '钱币、找钱、储蓄与折扣'] },
  { id: 't', name: ['Time Tower', '时间钟楼'], color: '#a78bfa', icon: '🕰️', about: ['Clocks, calendars, duration and timetables', '时钟、日历、时间长度与时间表'] },
  { id: 'u', name: ['Measure Mountain', '测量山'], color: '#f59e0b', icon: '🏕️', about: ['Length, mass, volume, temperature and units', '长度、重量、容量、温度与单位'] },
  { id: 'g', name: ['Shape City', '图形之城'], color: '#60a5fa', icon: '🏗️', about: ['2D, 3D, angles, symmetry, area and volume', '平面、立体、角、对称、面积与体积'] },
  { id: 'd', name: ['Data Island', '数据岛'], color: '#2dd4bf', icon: '📊', about: ['Tables, graphs, averages and probability', '表格、图表、平均数与概率'] },
  { id: 'b', name: ['Algebra Grove', '代数森林'], color: '#c084fc', icon: '🌳', about: ['Patterns, unknowns, variables and equations', '规律、未知数、变量与方程'] },
  { id: 'l', name: ['Puzzle Caves', '谜题洞穴'], color: '#94a3b8', icon: '🔦', about: ['Sequences, space, deduction and puzzles', '序列、空间、推理与谜题'] },
  { id: 'o', name: ['Olympiad Peak', '奥数高峰'], color: '#f87171', icon: '🏔️', about: ['Gauss, combinatorics, number theory and clever tricks', '高斯求和、组合、数论与巧思'] }
];
const LEVELS = [['Sprout · age 6–7', '幼苗 · 6–7 岁'], ['Explorer · age 8–9', '探索 · 8–9 岁'], ['Builder · age 10–11', '建造 · 10–11 岁'], ['Champion · Olympiad', '冠军 · 奥数']];
const LESSONS = [];
const L = (id, level, icon, title, o) => LESSONS.push(Object.assign({ id, world: id[0], level, icon, title }, o));

L('n1', 1, '🔢', ['Counting & numbers', '数数与认数'], { pre: [], lab: 'count', wiki: 'Abacus',
  idea: ['Counting tells us "how many". Each thing gets exactly one number, and the last number you say is the total.', '数数告诉我们"有多少"。每样东西只数一次，最后说出的数就是总数。'],
  why: [S('One number for one object — never skip, never repeat.', '一个东西对一个数——不漏数，不重数。', () => P.dots(7, 7)), S('The order does not matter. Count from the other side and it is still 7.', '从哪边开始数都一样，还是 7。', () => P.dots(7, 4)), S('Groups of ten make big numbers easy: 10 and 3 is 13.', '十个一组，大数就容易数：10 和 3 是 13。', () => P.dots(13, 5, { split: 10 }))],
  life: ['Setting the table: count the people, then count out the same number of spoons.', '摆餐具：先数有几个人，再数出同样多的汤匙。'],
  methods: [['Point and count one by one.', '一个一个指着数。'], ['Group into fives or tens, then count the groups.', '五个或十个一组，再数有几组。']],
  words: [W('digit', '数字', 'One of the symbols 0–9 used to write numbers.', '用来写数的符号 0–9。'), W('total', '总数', 'How many there are altogether.', '一共有多少。')] });
L('n2', 1, '🧱', ['Place value', '位值'], { pre: ['n1'], lab: 'pv', video: 'T5Qf0qSSJFI', wiki: 'Positional notation',
  idea: ['A digit’s value depends on where it sits. In 352, the 3 means three hundreds.', '数字所在的位置决定它的大小。在 352 中，3 表示 3 个百。'],
  why: [S('Ten ones snap together into one ten-rod.', '10 个一拼成 1 根十条。', () => P.blocks(0, 1, 10)), S('Ten ten-rods make one hundred-square.', '10 根十条拼成 1 个百板。', () => P.blocks(1, 10, 0)), S('So 352 is 3 hundreds, 5 tens and 2 ones.', '所以 352 是 3 个百、5 个十、2 个一。', () => P.blocks(3, 5, 2))],
  life: ['RM352 = three RM100 notes, five RM10 notes and two RM1 notes.', 'RM352 = 3 张 RM100、5 张 RM10 和 2 张 RM1。'],
  methods: [['Build the number with blocks.', '用积木拼出这个数。'], ['Write it in expanded form: 300 + 50 + 2.', '写成展开式：300 + 50 + 2。']],
  words: [W('place', '数位', 'The position of a digit: ones, tens, hundreds…', '数字所在的位置：个位、十位、百位……'), W('expanded form', '展开式', 'A number written as a sum of its place values.', '把一个数写成各数位值相加。')] });
L('n3', 1, '🧦', ['Odd & even', '奇数与偶数'], { pre: ['n1'], lab: 'pairs', video: '3idLmqvghkY', wiki: 'Parity (mathematics)',
  idea: ['Even numbers split into pairs with nothing left over. Odd numbers always have one left.', '偶数能两个两个配对没有剩下；奇数总会剩下一个。'],
  why: [S('8 makes 4 perfect pairs: even.', '8 可以配成 4 对：偶数。', () => P.dots(8, 4)), S('7 leaves one alone: odd.', '7 会落单一个：奇数。', () => P.dots(7, 4)), S('Odd + odd = even, because the two lonely ones pair up!', '奇数 + 奇数 = 偶数，因为两个落单的配成一对了！', () => P.eq(['3 + 5 = 8', '(2+1) + (4+1)', '= 2 + 4 + 2']))],
  life: ['Socks and shoes come in pairs; with an odd number, one is missing its friend.', '袜子和鞋成对；数量是奇数时，总有一只没伴。'],
  methods: [['Pair objects up.', '两个两个配对。'], ['Look only at the last digit.', '只看个位数字。']],
  words: [W('even', '偶数', 'A whole number divisible by 2.', '能被 2 整除的整数。'), W('odd', '奇数', 'A whole number that leaves 1 when divided by 2.', '除以 2 余 1 的整数。')] });
L('n4', 2, '📏', ['Number line & comparing', '数线与比较'], { pre: ['n2'], lab: 'numline', wiki: 'Number line',
  idea: ['A number line shows numbers in order. Further right is bigger; further left is smaller — even below zero.', '数线把数按顺序排开。越靠右越大，越靠左越小——零以下也一样。'],
  why: [S('Equal steps: each tick is one more than the one before.', '间隔相等：每一格多 1。', () => P.numline(0, 10, [], [3, 8])), S('Adding jumps to the right: 3 + 4 = 7.', '加法向右跳：3 + 4 = 7。', () => P.numline(0, 10, [[3, 7, '+4']], [3, 7])), S('Subtracting jumps left, even past zero: 2 − 5 = −3.', '减法向左跳，还能跳过零：2 − 5 = −3。', () => P.numline(-6, 6, [[2, -3, '−5']], [2, -3]))],
  life: ['Lift buttons: basements are below zero, floors above are positive.', '电梯按钮：地下室在零以下，楼上是正数。'],
  methods: [['Compare positions on the line.', '比较在数线上的位置。'], ['Compare digits from the highest place.', '从最高位开始逐位比较。']],
  words: [W('negative number', '负数', 'A number less than zero.', '比零小的数。')] });
L('n5', 2, '🔁', ['Number patterns', '数字规律'], { pre: ['n4'], lab: 'skip', wiki: 'Sequence',
  idea: ['A pattern follows a rule. Find the rule and you can predict any missing number.', '规律就是按一定规则变化。找到规则，就能推出缺少的数。'],
  why: [S('3, 6, 9, 12: each jump is the same size.', '3、6、9、12：每次跳一样远。', () => P.numline(0, 12, [[0, 3, '+3'], [3, 6, '+3'], [6, 9, '+3'], [9, 12, '+3']])), S('Doubling grows much faster: 1, 2, 4, 8, 16.', '翻倍增长快得多：1、2、4、8、16。', () => P.eq(['1 → 2 → 4 → 8 → 16', '× 2   × 2   × 2   × 2'])), S('Check the rule on every pair before you trust it.', '每一对相邻数都要验证规则。', () => P.eq(['20, 17, 14, 11', '− 3   − 3   − 3']))],
  life: ['House numbers on one side of a street often go 1, 3, 5, 7.', '街道一边的门牌常是 1、3、5、7。'],
  methods: [['Find the difference between neighbours.', '求相邻两数的差。'], ['Test multiplying by the same number.', '试试是不是每次乘同一个数。']],
  words: [W('sequence', '数列', 'Numbers in a particular order.', '按一定顺序排列的数。'), W('term', '项', 'One number in a sequence.', '数列中的一个数。')] });
L('n6', 3, '🌡️', ['Rounding & negatives', '凑整与负数'], { pre: ['n4'], lab: 'rounding', wiki: 'Rounding',
  idea: ['Rounding gives a nearby easy number. Negative numbers measure below zero.', '四舍五入得到附近好算的数。负数表示零以下。'],
  why: [S('47 sits between 40 and 50, closer to 50.', '47 在 40 和 50 之间，离 50 更近。', () => P.numline(40, 50, [[47, 50, '→50']], [47])), S('45 is exactly halfway — by agreement we round up.', '45 正好在中间——按规定向上进。', () => P.numline(40, 50, [[45, 50, '→50']], [45])), S('3 °C cooling by 5 degrees crosses zero to −2 °C.', '3 °C 下降 5 度，越过零变成 −2 °C。', () => P.numline(-6, 6, [[3, -2, '−5']], [3, -2]))],
  life: ['"About 300 people came" is easier to remember than 297.', '"大约来了 300 人"比 297 好记。'],
  methods: [['Picture it on a number line.', '在数线上看。'], ['Look at the next digit: 0–4 down, 5–9 up.', '看下一位：0–4 舍，5–9 入。']],
  words: [W('estimate', '估算', 'A sensible, close answer.', '合理的近似答案。')] });

L('a1', 1, '➕', ['Addition', '加法'], { pre: ['n1'], lab: 'addsub', wiki: 'Addition',
  idea: ['Addition joins groups together. The order does not change the total.', '加法把几组合在一起。交换顺序，总数不变。'],
  why: [S('5 red and 3 blue make 8.', '5 个红和 3 个蓝合起来是 8。', () => P.dots(8, 8, { split: 5 })), S('Swap them: 3 + 5 is still 8.', '换过来：3 + 5 还是 8。', () => P.dots(8, 8, { split: 3 })), S('Make ten first: 8 + 5 = 8 + 2 + 3 = 13.', '凑十法：8 + 5 = 8 + 2 + 3 = 13。', () => P.eq(['8 + 5', '= 8 + 2 + 3', '= 10 + 3', '= 13'])), S('Carrying: 10 ones become 1 ten.', '进位：10 个一变成 1 个十。', () => P.eq(['27 + 15', '= 30 + 12', '= 30 + 10 + 2', '= 42']))],
  life: ['At the mamak stall: roti RM2 and teh RM3 — you pay RM5.', '在嘛嘛档：煎饼 RM2 加拉茶 RM3，一共 RM5。'],
  methods: [['Count on from the bigger number.', '从大数往后数。'], ['Split into tens and ones.', '拆成十和一分别相加。']],
  words: [W('sum', '和', 'The answer to an addition.', '加法的结果。'), W('carry', '进位', 'Moving a group of ten to the next place.', '满十向前一位进一。')] });
L('a2', 1, '➖', ['Subtraction', '减法'], { pre: ['a1'], lab: 'addsub', wiki: 'Subtraction',
  idea: ['Subtraction takes away, or finds the difference between two amounts.', '减法表示拿走，或求两个数量相差多少。'],
  why: [S('9 − 4: cross out 4, five remain.', '9 − 4：拿走 4 个，剩 5 个。', () => P.dots(9, 9, { split: 5 })), S('It is also a gap: from 4 up to 9 is 5.', '也可以看作距离：从 4 到 9 是 5。', () => P.numline(0, 10, [[4, 9, '5']], [4, 9])), S('Borrowing trades 1 ten for 10 ones: 42 − 17.', '退位就是把 1 个十换成 10 个一：42 − 17。', () => P.eq(['42 − 17', '= (30 − 10) + (12 − 7)', '= 20 + 5', '= 25']))],
  life: ['A bus has 30 seats and 18 are taken. 12 are free.', '巴士有 30 个座位，坐了 18 个，还空 12 个。'],
  methods: [['Take away step by step.', '一步步减。'], ['Count up from the smaller number (shopkeeper’s way).', '从小数往上数到大数（店员找钱法）。']],
  words: [W('difference', '差', 'The answer to a subtraction.', '减法的结果。')] });
L('a3', 2, '✖️', ['Multiplication', '乘法'], { pre: ['a1'], lab: 'array', video: '5mkQ6H806Yc', wiki: 'Multiplication',
  idea: ['Multiplication counts equal groups quickly: 4 × 3 means 4 groups of 3.', '乘法快速数相同的组：4 × 3 表示 4 组，每组 3 个。'],
  why: [S('4 baskets with 3 apples each.', '4 个篮子，每个 3 个苹果。', () => P.groups(4, 3)), S('Line them up as an array: 4 rows of 3.', '排成阵列：4 行，每行 3 个。', () => P.area(3, 4)), S('Turn the array: 3 rows of 4 — same squares, so 4 × 3 = 3 × 4.', '转个方向：3 行，每行 4 个——方格没变，所以 4 × 3 = 3 × 4。', () => P.area(4, 3)), S('Split big ones: 6 × 14 = 6 × 10 + 6 × 4.', '大数拆开乘：6 × 14 = 6 × 10 + 6 × 4。', () => P.eq(['6 × 14', '= 6×10 + 6×4', '= 60 + 24', '= 84']))],
  life: ['A tray of eggs: 5 rows of 6 = 30 eggs.', '一盘鸡蛋：5 行 × 6 个 = 30 个。'],
  methods: [['Repeated addition.', '连加法。'], ['Area model: split into tens and ones.', '面积模型：拆成十和一。']],
  words: [W('product', '积', 'The answer to a multiplication.', '乘法的结果。'), W('factor', '因数', 'A number being multiplied.', '相乘的数。')] });
L('a4', 2, '🧮', ['Times tables 乘法表', '乘法表'], { pre: ['a3'], lab: 'tables', wiki: 'Multiplication table',
  idea: ['The times tables are facts worth knowing by heart. Patterns make them much easier.', '乘法表值得熟记。找到规律就容易多了。'],
  why: [S('×2 doubles. ×4 doubles twice.', '×2 是翻倍，×4 是翻两次。', () => P.eq(['2 × 7 = 14', '4 × 7 = 28', '8 × 7 = 56'])), S('×5 is half of ×10.', '×5 是 ×10 的一半。', () => P.eq(['10 × 8 = 80', '5 × 8 = 40'])), S('×9 is ×10 minus one group; its digits add to 9.', '×9 等于 ×10 减一组；积的各位数字和是 9。', () => P.eq(['9 × 7 = 70 − 7', '= 63', '6 + 3 = 9'])), S('Because a × b = b × a, you only need to learn about half!', '因为 a × b = b × a，只要记一半左右！', () => P.area(6, 6))],
  life: ['6 boxes of 8 crayons: you know it is 48 at once.', '6 盒蜡笔，每盒 8 支：马上知道是 48。'],
  methods: [['Skip count.', '跳着数。'], ['Start from a known fact and add or remove a group.', '从记住的口诀加一组或减一组。']],
  words: [W('multiple', '倍数', 'A number in a times table, e.g. 6, 12, 18 are multiples of 6.', '乘法表里的数，例如 6、12、18 是 6 的倍数。')] });
L('a5', 2, '➗', ['Division', '除法'], { pre: ['a3'], lab: 'share', wiki: 'Division (mathematics)',
  idea: ['Division shares equally, or counts how many groups fit. It undoes multiplication.', '除法是平均分，或求能分成几组。它是乘法的逆运算。'],
  why: [S('Share 12 among 3: deal one each until none is left.', '12 个分给 3 人：每人轮流发一个，直到发完。', () => P.groups(3, 4, '🍪')), S('Check with multiplication: 3 × 4 = 12.', '用乘法验算：3 × 4 = 12。', () => P.area(4, 3)), S('13 ÷ 3 leaves 1 over: that is the remainder.', '13 ÷ 3 还剩 1：这就是余数。', () => P.dots(13, 3))],
  life: ['22 pupils into vans of 7: 3 full vans, 1 pupil left — so you need 4 vans!', '22 个学生每车坐 7 人：坐满 3 车还剩 1 人——所以需要 4 辆车！'],
  methods: [['Deal out one at a time.', '一个一个分。'], ['Think of the times-table fact backwards.', '倒过来想乘法口诀。']],
  words: [W('quotient', '商', 'The answer to a division.', '除法的结果。'), W('remainder', '余数', 'What is left over.', '分剩下的数。')] });
L('a6', 3, '🧠', ['Mental maths & order', '心算与运算顺序'], { pre: ['a4', 'a5'], lab: 'order', wiki: 'Order of operations',
  idea: ['Clever regrouping makes mental maths fast. When signs mix, brackets come first, then × ÷, then + −.', '灵活拆合让心算更快。混合运算先算括号，再乘除，后加减。'],
  why: [S('Round and adjust: 48 + 99 = 48 + 100 − 1.', '凑整再调整：48 + 99 = 48 + 100 − 1。', () => P.eq(['48 + 99', '= 48 + 100 − 1', '= 147'])), S('2 + 3 × 4 means 2 plus three groups of 4.', '2 + 3 × 4 表示 2 加上 3 组 4。', () => P.dots(14, 4, { split: 2 })), S('Brackets change the groups: (2 + 3) × 4 = 20.', '括号改变分组：(2 + 3) × 4 = 20。', () => P.area(4, 5))],
  life: ['2 tickets at RM8 plus one drink at RM3: 2 × 8 + 3 = RM19.', '2 张 RM8 的票加一杯 RM3 饮料：2 × 8 + 3 = RM19。'],
  methods: [['Make friendly numbers (tens, hundreds).', '凑成整十整百。'], ['Reorder: 25 × 17 × 4 = 100 × 17.', '换顺序：25 × 17 × 4 = 100 × 17。']],
  words: [W('brackets', '括号', 'They tell you to work that part first.', '表示这部分要先算。')] });

L('f1', 1, '🍕', ['What is a fraction?', '认识分数'], { pre: ['n1'], lab: 'pie', video: 'I1u3pM9g9o8', wiki: 'Fraction',
  idea: ['A fraction is part of a whole cut into equal pieces. The bottom says how many pieces; the top says how many we take.', '分数表示把整体平均分后的一部分。分母是分成几份，分子是取几份。'],
  why: [S('Cut one pizza into 4 equal slices: each is 1/4.', '把一个披萨平均切 4 块：每块是 1/4。', () => P.pie(4, 1)), S('Take 3 slices: 3/4.', '拿 3 块：3/4。', () => P.pie(4, 3)), S('More pieces means smaller pieces: 1/8 is less than 1/4.', '分得越多，每份越小：1/8 比 1/4 小。', () => P.bar(4, 1, '1/4') + P.bar(8, 1, '1/8', '#48dbfb'))],
  life: ['Half a cup of milk in a recipe; a quarter of an hour on the clock.', '食谱里的半杯牛奶；时钟上的一刻钟。'],
  methods: [['Fold or draw equal parts.', '折纸或画出相等的份。'], ['Mark it on a number line between 0 and 1.', '在 0 到 1 的数线上标出来。']],
  words: [W('numerator', '分子', 'The top number.', '分数线上面的数。'), W('denominator', '分母', 'The bottom number.', '分数线下面的数。')] });
L('f2', 2, '🟰', ['Equivalent fractions', '等值分数'], { pre: ['f1', 'a4'], lab: 'wall', video: 'pWJzqTYS8no', wiki: 'Irreducible fraction',
  idea: ['Different fractions can name the same amount: 1/2 = 2/4 = 4/8.', '不同的分数可以表示同样大小：1/2 = 2/4 = 4/8。'],
  why: [S('Half a bar is coloured.', '一条的一半涂色。', () => P.bar(2, 1, '1/2')), S('Cut every piece in two: the colour does not move!', '每份再切一半：涂色部分没有变！', () => P.bar(4, 2, '2/4')), S('So multiplying top and bottom by the same number keeps the value.', '所以分子分母同乘一个数，大小不变。', () => P.bar(8, 4, '4/8'))],
  life: ['Half a dozen eggs = 6/12 = 1/2 of the box.', '半打鸡蛋 = 盒子的 6/12 = 1/2。'],
  methods: [['Multiply or divide top and bottom together.', '分子分母同乘或同除。'], ['Compare bars of the same length.', '用等长的分数条比较。']],
  words: [W('simplest form', '最简分数', 'When only 1 divides both top and bottom.', '分子分母只有公因数 1。')] });
L('f3', 3, '🥧', ['Adding fractions', '分数加减'], { pre: ['f2'], lab: 'fracadd', wiki: 'Fraction',
  idea: ['You can only add pieces of the same size. Make the denominators match first.', '只有大小相同的份才能相加。先把分母变成一样。'],
  why: [S('1/2 and 1/3 are different sizes.', '1/2 和 1/3 大小不同。', () => P.bar(2, 1, '1/2') + P.bar(3, 1, '1/3', '#48dbfb')), S('Cut both into sixths.', '都切成六分之一。', () => P.bar(6, 3, '3/6') + P.bar(6, 2, '2/6', '#48dbfb')), S('Now count the sixths: 3 + 2 = 5 sixths.', '现在数六分之几：3 + 2 = 5 个。', () => P.bar(6, 5, '1/2 + 1/3 = 5/6', '#1dd1a1'))],
  life: ['Half a cake at lunch and a third at tea: 5/6 is eaten.', '午饭吃了半个蛋糕，下午茶吃了三分之一：共吃了 5/6。'],
  methods: [['Use the lowest common multiple as the denominator.', '用最小公倍数作公分母。'], ['Draw both on equal bars.', '画在等长的分数条上。']],
  words: [W('common denominator', '公分母', 'A shared bottom number.', '几个分数共同的分母。')] });
L('f4', 3, '🔸', ['Decimals', '小数'], { pre: ['f1', 'n2'], lab: 'grid100', video: 'EGkrssfLdZ0', wiki: 'Decimal',
  idea: ['Decimals continue place value to the right: tenths, hundredths.', '小数把位值向右延续：十分位、百分位。'],
  why: [S('One square split into 100: each little square is 0.01.', '一个正方形分成 100 格：每格是 0.01。', () => P.hundred(1)), S('One column is ten of them: 0.1.', '一列有十格：0.1。', () => P.hundred(10)), S('35 squares = 3 tenths and 5 hundredths = 0.35.', '35 格 = 3 个十分之一和 5 个百分之一 = 0.35。', () => P.hundred(35))],
  life: ['RM4.50 is 4 ringgit and 50 hundredths of a ringgit (sen).', 'RM4.50 是 4 令吉和百分之五十令吉（50 仙）。'],
  methods: [['Read it as a fraction: 0.35 = 35/100.', '读成分数：0.35 = 35/100。'], ['Line up decimal points to add.', '相加时小数点对齐。']],
  words: [W('decimal point', '小数点', 'Separates whole numbers from parts.', '分开整数部分和小数部分。')] });
L('f5', 3, '💯', ['Percentages', '百分比'], { pre: ['f4'], lab: 'grid100', video: 't5osQpRvxFo', wiki: 'Percentage',
  idea: ['Per cent means "out of every hundred". 50% is one half.', '百分数表示"每一百份中的几份"。50% 就是一半。'],
  why: [S('25 of 100 squares = 25% = 1/4.', '100 格中的 25 格 = 25% = 1/4。', () => P.hundred(25)), S('75% is three quarters.', '75% 就是四分之三。', () => P.hundred(75)), S('For 20% of 60: find 10% (6), then double it.', '求 60 的 20%：先求 10%（6），再乘 2。', () => P.eq(['10% of 60 = 6', '20% = 6 × 2 = 12']))],
  life: ['A phone shows 80% battery; a shop offers 30% off.', '手机电量 80%；商店打七折（减 30%）。'],
  methods: [['Turn the percent into a fraction.', '把百分数化成分数。'], ['Build from 10% and 1%.', '从 10% 和 1% 累加。']],
  words: [W('per cent (%)', '百分号', 'Out of 100.', '每 100 中的几份。')] });
L('f6', 3, '🎨', ['Ratio', '比与比例'], { pre: ['f2'], lab: 'mixer', video: 'f3bo0dfdaKk', wiki: 'Ratio',
  idea: ['A ratio compares amounts: 2 : 3 means 2 of one for every 3 of the other.', '比表示数量之间的关系：2 : 3 表示每 2 份这个配 3 份那个。'],
  why: [S('2 red for every 3 blue.', '每 2 个红配 3 个蓝。', () => P.dots(5, 5, { split: 2 })), S('Make two batches: 4 : 6 — the mix looks the same.', '做两份：4 : 6——混合效果一样。', () => P.dots(10, 5, { split: 4 })), S('Sharing 20 in 2 : 3 → 5 parts of 4: 8 and 12.', '把 20 按 2 : 3 分 → 5 份每份 4：8 和 12。', () => P.bar(5, 2, '8 : 12'))],
  life: ['Cordial drink: 1 cup syrup to 4 cups water.', '调果汁：1 杯浓缩液配 4 杯水。'],
  methods: [['Scale both sides by the same number.', '两边同乘同除。'], ['Find one part, then multiply.', '先求一份再乘。']],
  words: [W('proportion', '比例', 'Two ratios that are equal.', '两个相等的比。')] });

L('m1', 1, '🪙', ['Ringgit & sen', '令吉与仙'], { pre: ['n2'], lab: 'coins', video: 'S91lswNwkVw', wiki: 'Malaysian ringgit',
  idea: ['Malaysia’s money is the ringgit (RM). 1 ringgit = 100 sen.', '马来西亚的货币是令吉（RM）。1 令吉 = 100 仙。'],
  why: [S('Two 50 sen coins make RM1.', '两个 50 仙是 RM1。', () => `<div class="moneyrow">${money(50)}${money(50)}</div>`), S('Five 20 sen coins also make RM1.', '五个 20 仙也是 RM1。', () => `<div class="moneyrow">${money(20).repeat(5)}</div>`), S('Count notes first, then coins: RM10 + RM1 + 50 sen = RM11.50.', '先数纸币再数硬币：RM10 + RM1 + 50 仙 = RM11.50。', () => `<div class="moneyrow">${money(1000)}${money(100)}${money(50)}</div>`)],
  life: ['Paying RM3.70 for nasi lemak: choose notes and coins that add up.', '付 RM3.70 买椰浆饭：挑出合起来正好的钱。'],
  methods: [['Start with the largest value.', '从面值最大的开始。'], ['Change everything into sen, then back.', '全部换成仙，再换回令吉。']],
  words: [W('sen', '仙', '100 sen make one ringgit.', '100 仙等于 1 令吉。')] });
L('m2', 2, '🧾', ['Shopping & change', '购物与找钱'], { pre: ['m1', 'a2'], lab: 'shop', wiki: 'Change-making problem',
  idea: ['Change is what you get back: money paid minus the cost.', '找零是退回给你的钱：付款减去价钱。'],
  why: [S('Cost RM3.60, pay RM10.', '价钱 RM3.60，付 RM10。', () => P.eq(['RM10.00 − RM3.60', '= RM6.40'])), S('Or count up like a cashier: 3.60 → 4.00 → 10.00.', '也可以像收银员往上数：3.60 → 4.00 → 10.00。', () => P.eq(['+ 40 sen → RM4', '+ RM6 → RM10', 'change = RM6.40']))],
  life: ['Check your change at the school canteen before you walk away.', '在学校食堂离开前先数一数找回的钱。'],
  methods: [['Subtract in columns.', '列竖式相减。'], ['Count up from the price.', '从价钱往上数。']],
  words: [W('receipt', '收据', 'A paper listing what you paid.', '记录付款内容的单据。')] });
L('m3', 3, '🐷', ['Budget & saving', '预算与储蓄'], { pre: ['m2', 'a5'], lab: 'savings', wiki: 'Budget',
  idea: ['A budget is a plan for money: what comes in, what goes out, what is saved.', '预算是用钱计划：收入、支出和储蓄。'],
  why: [S('Saved = money in − money spent.', '储蓄 = 收入 − 支出。', () => P.eq(['RM10 − RM6', '= RM4 saved 储蓄'])), S('Small amounts add up week after week.', '每周一点点，积少成多。', () => P.bars([4, 8, 12, 16], [['w1', 'w1'], ['w2', 'w2'], ['w3', 'w3'], ['w4', 'w4']])), S('A goal of RM40 at RM4 a week takes 10 weeks.', '目标 RM40，每周存 RM4，需要 10 周。', () => P.eq(['40 ÷ 4 = 10']))],
  life: ['Planning for a birthday present: decide needs first, wants second.', '存钱买生日礼物：先顾"需要"，再考虑"想要"。'],
  methods: [['Make a table week by week.', '按周列表。'], ['Divide the goal by the weekly saving.', '目标除以每周储蓄。']],
  words: [W('need', '需要', 'Something you must have, like food.', '必不可少的东西，如食物。'), W('want', '想要', 'Something nice but optional.', '喜欢但非必需的东西。')] });
L('m4', 3, '🏷️', ['Discounts', '折扣'], { pre: ['f5', 'm2'], lab: 'discount', video: 't5osQpRvxFo', wiki: 'Discounts and allowances',
  idea: ['A discount lowers the price. "20% off" means you pay 80%.', '折扣让价格变低。"减 20%"就是付 80%（打八折）。'],
  why: [S('The whole price is 100%.', '原价是 100%。', () => P.bar(10, 10, '100%', '#e6a8ff')), S('Take off 2 tenths: 80% remains.', '去掉十分之二：还剩 80%。', () => P.bar(10, 8, '80%', '#1dd1a1')), S('RM50 with 20% off: save RM10, pay RM40.', 'RM50 减 20%：省 RM10，付 RM40。', () => P.eq(['50 × 20 ÷ 100 = 10', '50 − 10 = 40']))],
  life: ['Compare: "RM15 off" or "25% off" a RM80 jacket? (25% saves RM20.)', '比一比：RM80 外套"减 RM15"还是"减 25%"？（25% 省 RM20。）'],
  methods: [['Find the saving, then subtract.', '先算省多少再减。'], ['Find the percentage you pay directly.', '直接算要付的百分比。']],
  words: [W('discount', '折扣', 'Money taken off the price.', '价格上减掉的钱。')] });

L('t1', 1, '🕒', ['Reading clocks', '认时钟'], { pre: ['n5'], lab: 'clock', video: 'vZHD5tnGqjE', wiki: 'Clock face',
  idea: ['The short hand shows hours; the long hand shows minutes. Each number is 5 minutes for the long hand.', '短针看时，长针看分。长针每走一个数字是 5 分钟。'],
  why: [S('Long hand on 12: exactly on the hour. This is 3 o’clock.', '长针指 12：整点。这是 3 时。', () => P.clock(3, 0)), S('Long hand on 6: it has gone half way — 30 minutes.', '长针指 6：走了半圈——30 分。', () => P.clock(3, 30)), S('Count in fives round the face: 5, 10, 15…', '顺着钟面五个五个数：5、10、15……', () => P.clock(8, 45))],
  life: ['School starts at 7:30 — where will the hands be?', '学校 7:30 上课——两根针指在哪里？'],
  methods: [['Read the hour first, then count minutes by fives.', '先读时，再五分五分数。'], ['Think in halves and quarters.', '用半点和刻来想。']],
  words: [W('quarter past', '一刻', '15 minutes after the hour.', '整点过 15 分。'), W('a.m. / p.m.', '上午 / 下午', 'Before noon / after noon.', '中午以前 / 中午以后。')] });
L('t2', 2, '📅', ['Calendar', '日历'], { pre: ['t1'], lab: 'calendar', wiki: 'Gregorian calendar',
  idea: ['A week has 7 days; a year has 12 months and usually 365 days.', '一周 7 天；一年 12 个月，通常 365 天。'],
  why: [S('Days repeat every 7: 7 days after Monday is Monday again.', '星期每 7 天循环：星期一过 7 天还是星期一。', () => P.eq(['Mon + 7 = Mon', 'Mon + 10 = Mon + 3 = Thu'])), S('Months have 30 or 31 days, except February (28, or 29 in a leap year).', '每月 30 或 31 天，二月除外（28 天，闰年 29 天）。', () => P.eq(['31 28 31 30 31 30', '31 31 30 31 30 31'])), S('The extra leap day keeps the calendar in step with Earth’s trip round the Sun.', '闰日让日历跟上地球绕太阳的周期。', () => P.eq(['≈ 365¼ days', '¼ × 4 = 1 extra day']))],
  life: ['Count the days to a holiday or a birthday.', '数一数离假期或生日还有几天。'],
  methods: [['Count weeks, then spare days.', '先数几周，再数零几天。'], ['Count to the end of the month, then on.', '先数到月底，再接着数。']],
  words: [W('leap year', '闰年', 'A year with 366 days, usually every 4 years.', '有 366 天的年份，通常每 4 年一次。')] });
L('t3', 2, '⏱️', ['Duration', '时间长度'], { pre: ['t1', 'a1'], lab: 'duration', video: 'YppG6YY9JPs', wiki: 'Time',
  idea: ['Duration is how long something lasts. Time counts in 60s, not 100s.', '时间长度是某事经过多久。时间是 60 进制，不是 100 进制。'],
  why: [S('From 2:40 to 3:00 is 20 minutes.', '从 2:40 到 3:00 是 20 分钟。', () => P.clock(2, 40)), S('From 3:00 to 4:05 is 1 hour 5 minutes.', '从 3:00 到 4:05 是 1 小时 5 分。', () => P.clock(4, 5)), S('Add the jumps: 20 min + 1 h 5 min = 1 h 25 min.', '把两段相加：20 分 + 1 小时 5 分 = 1 小时 25 分。', () => P.eq(['20 min + 65 min', '= 85 min', '= 1 h 25 min']))],
  life: ['A movie starts at 7:45 and lasts 100 minutes — when does it end?', '电影 7:45 开场，放 100 分钟——几点结束？'],
  methods: [['Jump to the next full hour.', '先跳到下一个整点。'], ['Turn everything into minutes.', '全部换成分钟。']],
  words: [W('duration', '时间长度', 'The time between start and end.', '开始到结束经过的时间。')] });
L('t4', 3, '🚉', ['Timetables & 24-hour', '时间表与24小时制'], { pre: ['t3'], lab: 'timetable', wiki: 'Public transport timetable',
  idea: ['Timetables list when things happen, often in the 24-hour clock: 15:00 is 3 p.m.', '时间表列出各项时间，常用 24 小时制：15:00 就是下午 3 时。'],
  why: [S('After 12:00 the hours keep counting: 13, 14, 15…', '过了 12:00 继续数：13、14、15……', () => P.eq(['1 p.m. = 13:00', '6 p.m. = 18:00'])), S('To convert, take away 12.', '换回 12 小时制就减 12。', () => P.eq(['17:25 − 12:00', '= 5:25 p.m.'])), S('Read across a row for a place and down a column for one bus.', '横看是一个站，竖看是一班车。', () => P.clock(5, 25))],
  life: ['Planning which train to take to reach grandma before lunch.', '计划搭哪班火车能在午饭前到奶奶家。'],
  methods: [['Find your column, then read down.', '找到车次那列往下读。'], ['Work backwards from arrival time.', '从到达时间倒推。']],
  words: [W('24-hour clock', '24 小时制', 'Hours run from 00 to 23.', '小时从 00 数到 23。')] });

L('u1', 1, '📐', ['Length', '长度'], { pre: ['n2'], lab: 'ruler', video: 'i1sUWP80cmA', wiki: 'Ruler',
  idea: ['Length is how long. We measure in millimetres, centimetres, metres and kilometres.', '长度表示多长。常用单位：毫米、厘米、米、千米。'],
  why: [S('Start measuring at 0.', '从 0 刻度开始量。', () => P.numline(0, 10, [[0, 6, '6 cm']], [0, 6])), S('If you start at 2, subtract: 9 − 2 = 7 cm.', '若从 2 开始，要相减：9 − 2 = 7 厘米。', () => P.numline(0, 10, [[2, 9, '7 cm']], [2, 9])), S('100 cm make 1 m; 1000 m make 1 km.', '100 厘米 = 1 米；1000 米 = 1 千米。', () => P.eq(['10 mm = 1 cm', '100 cm = 1 m', '1000 m = 1 km']))],
  life: ['Is the new table short enough to fit through the door? Measure both.', '新桌子能搬进门吗？两样都量一量。'],
  methods: [['Use a ruler or tape.', '用尺或卷尺。'], ['Estimate with body parts, then check.', '先用手掌步长估计，再量。']],
  words: [W('metre', '米', 'The base unit of length.', '长度的基本单位。')] });
L('u2', 2, '⚖️', ['Mass (weight)', '重量'], { pre: ['u1'], lab: 'scale', video: 'Kibgf9jCDEs', wiki: 'Weighing scale',
  idea: ['Mass is how much matter something has, measured in grams and kilograms. In daily talk we say "weight".', '质量表示物体含多少物质，用克和千克量。日常说"重量"。'],
  why: [S('A balance is level when both sides have equal mass.', '两边质量相等时天平平衡。', () => P.eq(['🍉 = 500g + 200g + 50g', '🍉 = 750 g'])), S('1000 g make 1 kg.', '1000 克 = 1 千克。', () => P.eq(['1 kg = 1000 g', '750 g = 0.75 kg'])), S('Big does not mean heavy: a balloon is bigger than a stone.', '大不一定重：气球比石头大却更轻。', () => P.emoji(['🎈', '🪨'], 80))],
  life: ['Buying 500 g of prawns or a 5 kg bag of rice.', '买 500 克虾或一包 5 千克的米。'],
  methods: [['Balance against known weights.', '用砝码比较。'], ['Read a digital or dial scale.', '读电子秤或指针秤。']],
  words: [W('kilogram', '千克', '1000 grams.', '等于 1000 克。')] });
L('u3', 2, '🧃', ['Liquid volume', '容量'], { pre: ['u1'], lab: 'jug', video: 'Kibgf9jCDEs', wiki: 'Litre',
  idea: ['Capacity tells how much a container holds: millilitres and litres.', '容量表示容器能装多少：毫升和升。'],
  why: [S('1000 ml fill exactly 1 litre.', '1000 毫升正好是 1 升。', () => P.eq(['4 × 250 ml', '= 1000 ml = 1 L'])), S('A tall thin glass may hold less than a short wide one.', '高瘦的杯子可能比矮胖的装得少。', () => P.emoji(['🥛', '🥣'], 80)), S('Read the level with your eyes level with the water.', '读数时视线要和水面平齐。', () => P.emoji(['👀', '➡️', '🧪'], 56))],
  life: ['Cooking: the recipe needs 250 ml of coconut milk.', '做菜：食谱需要 250 毫升椰浆。'],
  methods: [['Pour into a measuring jug.', '倒进量杯。'], ['Count how many known cups fill it.', '数能倒几个已知容量的杯子。']],
  words: [W('capacity', '容量', 'The amount a container can hold.', '容器能装的量。')] });
L('u4', 2, '🌞', ['Temperature', '温度'], { pre: ['n6'], lab: 'thermo', wiki: 'Thermometer',
  idea: ['Temperature says how hot or cold, usually in degrees Celsius (°C).', '温度表示冷热，常用摄氏度（°C）。'],
  why: [S('Water freezes at 0 °C and boils at 100 °C (at sea level).', '（在海平面）水在 0 °C 结冰，100 °C 沸腾。', () => P.eq(['🧊 0 °C', '♨️ 100 °C'])), S('Liquid in a thermometer expands when warm, so it climbs.', '温度计里的液体受热膨胀，所以上升。', () => P.emoji(['🌡️', '⬆️', '🔥'], 64)), S('Your body is about 37 °C.', '人体约 37 °C。', () => P.eq(['≈ 37 °C']))],
  life: ['Checking the weather, or a fever with a parent’s help.', '看天气，或请家长帮忙量体温。'],
  methods: [['Read the scale.', '读刻度。'], ['Convert with F = C × 9 ÷ 5 + 32.', '用 F = C × 9 ÷ 5 + 32 换算。']],
  words: [W('Celsius', '摄氏度', 'A temperature scale with water freezing at 0.', '以水的冰点为 0 的温标。')] });
L('u5', 3, '🔄', ['Converting units', '单位换算'], { pre: ['u1', 'u2', 'a5'], lab: 'converter', video: 'Kibgf9jCDEs', wiki: 'Metric system',
  idea: ['Metric units go up in tens: kilo means 1000, centi means a hundredth, milli a thousandth.', '公制单位以十进位：千是 1000 倍，厘是百分之一，毫是千分之一。'],
  why: [S('Smaller unit → you need more of them: multiply.', '换成小单位需要更多个：用乘法。', () => P.eq(['3 m = 3 × 100 cm', '= 300 cm'])), S('Bigger unit → fewer of them: divide.', '换成大单位个数变少：用除法。', () => P.eq(['2500 g = 2500 ÷ 1000', '= 2.5 kg'])), S('Time is different: 60 s = 1 min, 60 min = 1 h.', '时间不同：60 秒 = 1 分，60 分 = 1 时。', () => P.clock(12, 0))],
  life: ['A road sign says 2 km; your fitness band says 2000 m.', '路牌写 2 千米；手环显示 2000 米。'],
  methods: [['Use the conversion factor.', '用进率换算。'], ['Draw a double number line.', '画双数线。']],
  words: [W('kilo-', '千', '1000 times.', '1000 倍。'), W('milli-', '毫', 'One thousandth.', '千分之一。')] });

L('g1', 1, '🔺', ['2D shapes', '平面图形'], { pre: ['n1'], lab: 'polygon', wiki: 'Polygon',
  idea: ['Flat shapes are named by their sides and corners.', '平面图形按边和角的数量命名。'],
  why: [S('3 sides: triangle.', '3 条边：三角形。', () => P.shape(3, '#ff9f43')), S('4 sides: quadrilateral. A square has 4 equal sides and 4 right angles.', '4 条边：四边形。正方形四边相等、四个直角。', () => P.shape(4, '#48dbfb')), S('More sides look rounder and rounder.', '边越多，看起来越接近圆。', () => P.shape(12, '#1dd1a1'))],
  life: ['Road signs, floor tiles, honeycombs.', '路牌、地砖、蜂巢。'],
  methods: [['Count sides.', '数边。'], ['Count corners.', '数角。']],
  words: [W('polygon', '多边形', 'A closed flat shape with straight sides.', '由线段围成的封闭图形。'), W('vertex', '顶点', 'A corner.', '角的尖端。')] });
L('g2', 1, '🧊', ['3D solids', '立体图形'], { pre: ['g1'], lab: 'solids', video: 'uVg-hvZhzUY', wiki: 'Solid geometry',
  idea: ['Solids have length, width and height. They have faces, edges and vertices.', '立体图形有长、宽、高，有面、棱和顶点。'],
  why: [S('A face is a flat side; a cube has 6.', '面是平的一侧；正方体有 6 个面。', () => P.emoji(['🎲'], 100)), S('An edge is where two faces meet; a cube has 12.', '两个面相交处是棱；正方体有 12 条棱。', () => P.eq(['4 top + 4 bottom + 4 sides', '= 12 edges 条棱'])), S('Euler’s surprise: vertices − edges + faces = 2.', '欧拉公式：顶点 − 棱 + 面 = 2。', () => P.eq(['8 − 12 + 6 = 2']))],
  life: ['A can is a cylinder; a ball is a sphere; a box is a cuboid.', '罐头是圆柱，球是球体，盒子是长方体。'],
  methods: [['Hold and count a real box.', '拿真盒子数一数。'], ['Turn the 3D model.', '转动 3D 模型。']],
  words: [W('face', '面', 'A flat surface of a solid.', '立体的平表面。'), W('edge', '棱', 'Where two faces meet.', '两个面的交线。')] });
L('g3', 2, '🦋', ['Symmetry', '对称'], { pre: ['g1'], lab: 'mirror', video: '0Rg7_NY_TyA', wiki: 'Reflection symmetry',
  idea: ['A shape has line symmetry if one half folds exactly onto the other.', '图形沿一条线对折后两边完全重合，就是轴对称。'],
  why: [S('A butterfly’s wings mirror each other.', '蝴蝶的两翼互为镜像。', () => P.emoji(['🦋'], 120)), S('A square has 4 fold lines.', '正方形有 4 条对称轴。', () => svg(120, 120, rect(20, 20, 80, 80, '#ffe9a8', 'stroke="#243056" stroke-width="3"') + [[60, 10, 60, 110], [10, 60, 110, 60], [15, 15, 105, 105], [105, 15, 15, 105]].map((a, i) => line(...a, '#ff6b6b', 2, 'stroke-dasharray="5 5" ' + pop(i, 0.4))).join(''), 'pic small')), S('A mirror point is the same distance on the other side.', '对称点在另一边同样远。', () => P.numline(0, 10, [[2, 5, '3'], [5, 8, '3']], [2, 8]))],
  life: ['Batik patterns, leaves, the letters A, H and M.', '蜡染图案、树叶、字母 A、H、M。'],
  methods: [['Fold paper.', '对折纸张。'], ['Count squares from the mirror line.', '从对称轴数格子。']],
  words: [W('line of symmetry', '对称轴', 'The fold line.', '对折的那条线。')] });
L('g4', 3, '📐', ['Angles', '角'], { pre: ['g1'], lab: 'angle', video: 'EcVRXQKzZjo', wiki: 'Angle',
  idea: ['An angle measures turning, in degrees. A full turn is 360°.', '角度量的是旋转的大小，单位是度。一周是 360°。'],
  why: [S('A quarter turn is a right angle: 90°.', '四分之一圈是直角：90°。', () => P.angle(90, true)), S('A half turn makes a straight line: 180°.', '半圈成一条直线：180°。', () => P.angle(180, true)), S('So angles on a line add to 180°.', '所以直线上的角之和是 180°。', () => P.angle(130, true))],
  life: ['Opening a door, cutting pizza, a ramp.', '开门、切披萨、斜坡。'],
  methods: [['Compare with a right angle.', '与直角比较。'], ['Use a protractor.', '用量角器。']],
  words: [W('degree', '度', '1/360 of a full turn.', '一周的 1/360。')] });
L('g5', 3, '🟦', ['Perimeter & area', '周长与面积'], { pre: ['g1', 'a3'], lab: 'geoboard', video: 'ZZIkvTWFnYo', wiki: 'Area',
  idea: ['Perimeter is the distance round; area is the space inside, counted in squares.', '周长是一圈的长度；面积是里面的大小，用小方格来数。'],
  why: [S('A 4 by 3 rectangle holds 3 rows of 4 squares: area 12.', '4×3 的长方形有 3 行，每行 4 格：面积 12。', () => P.area(4, 3)), S('Its perimeter walks the edge: 4 + 3 + 4 + 3 = 14.', '周长是沿边走一圈：4+3+4+3 = 14。', () => P.eq(['4 + 3 + 4 + 3 = 14'])), S('A triangle with the same base and height is half the rectangle.', '同底同高的三角形是长方形的一半。', () => P.triRect()), S('Why half? The two side pieces together make another copy of the triangle.', '为什么是一半？两旁的小块合起来又是一个同样的三角形。', () => P.triRect())],
  life: ['Fencing a garden (perimeter) vs. tiling its floor (area).', '围篱笆（周长）和铺地砖（面积）。'],
  methods: [['Count squares and edges.', '数方格和边。'], ['Use length × width, and 2 × (l + w).', '用 长×宽 和 2×(长+宽)。']],
  words: [W('perimeter', '周长', 'Distance round a shape.', '图形一周的长度。'), W('area', '面积', 'Space inside a flat shape.', '平面图形的大小。')] });
L('g6', 3, '📦', ['Volume', '体积'], { pre: ['g5', 'g2'], lab: 'cubes3d', video: 'ZZIkvTWFnYo', wiki: 'Volume',
  idea: ['Volume is the space a solid fills, counted in unit cubes.', '体积是立体占的空间，用单位正方体来数。'],
  why: [S('One layer: 4 × 3 = 12 cubes.', '一层：4 × 3 = 12 块。', () => P.area(4, 3)), S('Stack 2 layers: 12 × 2 = 24.', '叠 2 层：12 × 2 = 24。', () => P.eq(['4 × 3 × 2 = 24'])), S('So volume = length × width × height.', '所以体积 = 长 × 宽 × 高。', () => P.eq(['V = l × w × h']))],
  life: ['How much sand fills a construction box?', '一个建筑用沙箱能装多少沙？'],
  methods: [['Count layer by layer.', '一层一层数。'], ['Base area × height.', '底面积 × 高。']],
  words: [W('cubic unit', '立方单位', 'A cube with edge 1.', '棱长为 1 的正方体。')] });
L('g7', 4, '🎁', ['Nets & surface area', '展开图与表面积'], { pre: ['g6'], lab: 'net', wiki: 'Net (polyhedron)',
  idea: ['A net is a solid unfolded flat. Surface area is the total area of all its faces.', '展开图是把立体剪开摊平。表面积是所有面的面积总和。'],
  why: [S('A cube unfolds into 6 equal squares.', '正方体展开是 6 个相同的正方形。', () => svg(200, 150, [[1, 0], [0, 1], [1, 1], [2, 1], [3, 1], [1, 2]].map((c, i) => rect(10 + c[0] * 45, 5 + c[1] * 45, 45, 45, PAL[i], 'stroke="#243056" stroke-width="2" ' + pop(i, 0.25))).join(''))), S('So its surface area is 6 × side × side.', '所以表面积 = 6 × 棱长 × 棱长。', () => P.eq(['6 × s × s'])), S('A box has 3 pairs of matching faces.', '长方体有 3 对相同的面。', () => P.eq(['2 × (lw + lh + wh)']))],
  life: ['How much wrapping paper covers a present?', '包礼物需要多少包装纸？'],
  methods: [['Unfold and add the faces.', '展开后相加。'], ['Use the pairs formula.', '用成对面的公式。']],
  words: [W('net', '展开图', 'A flat pattern that folds into a solid.', '可折成立体的平面图。')] });

L('d1', 1, '📊', ['Tables & bar graphs', '表格与条形图'], { pre: ['n1'], lab: 'bars', wiki: 'Bar chart',
  idea: ['Data is information we collect. A bar graph lets us compare at a glance.', '数据是收集到的资料。条形图让我们一眼比较多少。'],
  why: [S('Tally first: one mark for each answer.', '先做记录：每个回答画一笔。', () => P.eq(['🐱 ||||', '🐶 |||||| '])), S('Each bar’s height is its count.', '柱子的高度就是数量。', () => P.bars([4, 6], [['cats', '猫'], ['dogs', '狗']])), S('The tallest bar is the most popular.', '最高的柱子最受欢迎。', () => P.bars([4, 6, 9, 3], [['cats', '猫'], ['dogs', '狗'], ['fish', '鱼'], ['birds', '鸟']]))],
  life: ['Class vote for the sports day colour.', '全班投票选运动会颜色。'],
  methods: [['Read from the scale.', '看刻度读数。'], ['Put the numbers in a table.', '把数填进表格。']],
  words: [W('data', '数据', 'Collected facts or numbers.', '收集的事实或数字。')] });
L('d2', 2, '🥧', ['Pictographs & pie charts', '象形图与扇形图'], { pre: ['d1', 'f1'], lab: 'piemaker', wiki: 'Pie chart',
  idea: ['Pictographs use symbols with a key; pie charts show parts of one whole.', '象形图用图标加图例；扇形图表示整体中的部分。'],
  why: [S('Key: 🍦 = 2 ice creams. Four symbols mean 8.', '图例：🍦 = 2 支。四个图标是 8 支。', () => P.emoji(['🍦', '🍦', '🍦', '🍦'], 50)), S('A pie is one whole: all slices make 100%.', '扇形图是一个整体：所有扇形合起来 100%。', () => P.pie(4, 1)), S('Half the circle means half the people.', '半个圆就是一半的人。', () => P.pie(2, 1))],
  life: ['How you spend a day: sleep, school, play.', '一天的时间分配：睡觉、上学、玩。'],
  methods: [['Multiply symbols by the key.', '图标数乘图例。'], ['Find the fraction of the total.', '求总数的几分之几。']],
  words: [W('key', '图例', 'What one symbol stands for.', '一个图标代表多少。')] });
L('d3', 3, '⚖️', ['Mean, median, mode', '平均数、中位数、众数'], { pre: ['d1', 'a5'], lab: 'leveller', video: 'f2LUpJgOi1U', wiki: 'Average',
  idea: ['Three kinds of "typical": mean (shared evenly), median (middle), mode (most often).', '三种"典型值"：平均数（均分）、中位数（中间）、众数（最常见）。'],
  why: [S('Towers 7, 2, 5, 2 have 16 blocks in all.', '高为 7、2、5、2 的塔共 16 块。', () => P.bars([7, 2, 5, 2], [['A', 'A'], ['B', 'B'], ['C', 'C'], ['D', 'D']])), S('Move blocks until level: each is 4. That is the mean!', '搬到一样高：都是 4。这就是平均数！', () => P.bars([4, 4, 4, 4], [['A', 'A'], ['B', 'B'], ['C', 'C'], ['D', 'D']], { max: 7 })), S('Median: line up 2, 2, 5, 7 — middle is between 2 and 5 = 3.5. Mode: 2.', '中位数：排好 2、2、5、7，中间两数平均是 3.5。众数是 2。', () => P.eq(['2, 2, 5, 7', 'median 中位数 = 3.5', 'mode 众数 = 2']))],
  life: ['Your typical time for running 50 m.', '你跑 50 米的"一般"成绩。'],
  methods: [['Add then divide (mean).', '相加再除（平均数）。'], ['Level out blocks.', '移多补少。']],
  words: [W('range', '极差', 'Largest minus smallest.', '最大值减最小值。')] });
L('d4', 3, '🎲', ['Probability', '概率'], { pre: ['f1'], lab: 'chance', video: 'KzfWUEJjG18', wiki: 'Probability',
  idea: ['Probability says how likely something is, from 0 (impossible) to 1 (certain).', '概率表示可能性大小，从 0（不可能）到 1（一定）。'],
  why: [S('A fair coin has 2 equal outcomes: each 1/2.', '公平硬币有 2 种等可能结果：各 1/2。', () => P.pie(2, 1)), S('Chance = wanted outcomes ÷ all equal outcomes.', '概率 = 符合的结果 ÷ 全部等可能结果。', () => P.eq(['3 red, 1 blue', 'P(red) = 3/4'])), S('A few throws can look lucky; many throws settle near the probability.', '次数少时看运气；次数多时接近概率。', () => P.bars([9, 11, 10, 10, 8, 12], [['1', '1'], ['2', '2'], ['3', '3'], ['4', '4'], ['5', '5'], ['6', '6']]))],
  life: ['"70% chance of rain" — take an umbrella.', '"降雨概率 70%"——带把伞。'],
  methods: [['List every outcome.', '列出所有结果。'], ['Experiment many times.', '多次实验。']],
  words: [W('outcome', '结果', 'One thing that can happen.', '可能发生的一种情况。')] });

L('b1', 2, '🟪', ['Patterns & rules', '规律与法则'], { pre: ['n5'], lab: 'tiles', wiki: 'Pattern',
  idea: ['Algebra begins when we describe a pattern with a rule that works for any step.', '用一条对任何一步都适用的规则描述规律，代数就开始了。'],
  why: [S('Pictures have 4, 7, 10 tiles: +3 each time.', '图案有 4、7、10 块：每次 +3。', () => P.bars([4, 7, 10], [['1', '1'], ['2', '2'], ['3', '3']])), S('There is 1 starting tile plus 3 for each picture.', '固定 1 块，每幅图再加 3 块。', () => P.eq(['1 + 3 = 4', '1 + 3 + 3 = 7', '1 + 3 + 3 + 3 = 10'])), S('Picture n has 3 × n + 1 tiles — even picture 100!', '第 n 幅有 3 × n + 1 块——第 100 幅也能算！', () => P.eq(['3 × n + 1', 'n = 100 → 301']))],
  life: ['Chairs round joined tables follow a rule.', '拼桌能坐几人也有规律。'],
  methods: [['Make a table of n and value.', '列出 n 和数量的表。'], ['Split the picture into fixed and growing parts.', '把图分成固定部分和增长部分。']],
  words: [W('variable', '变量', 'A letter that stands for a number that can change.', '代表可变数的字母。')] });
L('b2', 2, '❓', ['Missing numbers', '未知数'], { pre: ['a1', 'a3'], lab: 'equation', video: 'NybHckSEQBI', wiki: 'Equation',
  idea: ['A box or letter hides a number. Use the opposite operation to find it.', '方框或字母藏着一个数。用相反的运算把它找出来。'],
  why: [S('□ + 3 = 8: take 3 from 8.', '□ + 3 = 8：从 8 里去掉 3。', () => P.bar(8, 5, '5 + 3 = 8')), S('Opposites: + ↔ −, × ↔ ÷.', '互逆：加↔减，乘↔除。', () => P.eq(['+ ↔ −', '× ↔ ÷'])), S('Always check by putting your number back.', '把答案代回去验算。', () => P.eq(['5 + 3 = 8 ✓']))],
  life: ['I had some marbles, got 6 more, now 15. How many at first?', '我原有一些弹珠，又得 6 颗，现在 15 颗。原来几颗？'],
  methods: [['Work backwards.', '倒着算。'], ['Try and check.', '尝试再检验。']],
  words: [W('inverse', '逆运算', 'An operation that undoes another.', '能抵消另一个运算的运算。')] });
L('b3', 3, '⚙️', ['Variables & machines', '变量与函数机'], { pre: ['b1', 'b2'], lab: 'machine', video: 'NybHckSEQBI', wiki: 'Function (mathematics)',
  idea: ['A function machine gives one output for each input, always by the same rule.', '函数机对每个输入按同一规则给出一个输出。'],
  why: [S('Rule × 2 + 1: 3 goes in, 7 comes out.', '规则 × 2 + 1：输入 3，输出 7。', () => P.eq(['3 → ×2 → 6 → +1 → 7'])), S('Write it with x: output = 2x + 1.', '用 x 表示：输出 = 2x + 1。', () => P.eq(['y = 2x + 1'])), S('To reverse, undo the steps in reverse order.', '反过来时，按相反顺序撤销。', () => P.eq(['7 → −1 → 6 → ÷2 → 3']))],
  life: ['Taxi fare: a starting fee plus a price for each km.', '车费：起步价加每千米的价钱。'],
  methods: [['Make an input/output table.', '列输入输出表。'], ['See how output changes as input grows by 1.', '看输入加 1 时输出怎么变。']],
  words: [W('function', '函数', 'A rule linking each input to one output.', '把每个输入对应到一个输出的规则。')] });
L('b4', 4, '⚖️', ['Equations', '方程'], { pre: ['b3'], lab: 'equation', wiki: 'Equation',
  idea: ['An equation is a balance. Do the same to both sides and it stays true.', '方程像天平。两边做同样的操作，等式依然成立。'],
  why: [S('2x + 3 = 11 — two boxes and 3 balls balance 11 balls.', '2x + 3 = 11——两个盒子加 3 球等于 11 球。', () => P.eq(['📦📦 ●●● = ●●●●●●●●●●●'])), S('Take 3 from both sides: 2x = 8.', '两边各拿走 3：2x = 8。', () => P.eq(['📦📦 = ●●●●●●●●'])), S('Halve both sides: x = 4.', '两边各取一半：x = 4。', () => P.eq(['📦 = ●●●●', 'x = 4']))],
  life: ['Three identical tickets plus RM5 booking cost RM38. Price of one? RM11.', '3 张同价票加 RM5 手续费共 RM38。一张多少？RM11。'],
  methods: [['Balance method.', '天平法。'], ['Bar model.', '线段图法。']],
  words: [W('solve', '解', 'Find the value that makes it true.', '求使等式成立的值。')] });

L('l1', 2, '🐍', ['Sequences', '序列'], { pre: ['n5'], lab: 'sequence', wiki: 'Fibonacci sequence',
  idea: ['Some sequences have hidden rules: look at the differences, or the previous terms.', '有些序列规律藏得深：看相邻差，或看前面的项。'],
  why: [S('Square numbers make squares of dots: 1, 4, 9, 16.', '平方数能排成点阵正方形：1、4、9、16。', () => P.dots(16, 4)), S('Their differences are odd numbers: 3, 5, 7.', '它们的差是奇数：3、5、7。', () => P.eq(['1  4  9  16', ' +3 +5 +7'])), S('Fibonacci: add the two before — 1, 1, 2, 3, 5, 8.', '斐波那契：前两项相加——1、1、2、3、5、8。', () => P.eq(['1, 1, 2, 3, 5, 8, 13']))],
  life: ['Spirals in sunflowers often follow Fibonacci numbers.', '向日葵的螺旋常常符合斐波那契数。'],
  methods: [['Differences.', '看差。'], ['Differences of differences.', '看差的差。']],
  words: [W('square number', '平方数', 'A number times itself.', '一个数乘自己。')] });
L('l2', 2, '🧩', ['Spatial reasoning', '空间思维'], { pre: ['g2'], lab: 'blocks3d', wiki: 'Spatial visualization ability',
  idea: ['Picture shapes in your head: turn them, look from the front, top and side.', '在脑中想象形状：旋转它，从前、上、侧面看。'],
  why: [S('The same pile looks different from each side.', '同一堆积木从不同方向看不一样。', () => P.emoji(['👀', '🧊', '👀'], 60)), S('Count tower by tower, including hidden cubes.', '一柱一柱数，别忘了藏起来的。', () => P.bars([3, 2, 1], [['A', 'A'], ['B', 'B'], ['C', 'C']])), S('A top view with heights tells the whole story.', '标了高度的俯视图能说明全部。', () => P.eq(['3 2 1', '2 1 0', '1 0 0']))],
  life: ['Packing a suitcase or a lunch box.', '收拾行李箱或便当盒。'],
  methods: [['Build it with real blocks.', '用实物积木搭。'], ['Draw the three views.', '画三视图。']],
  words: [W('view', '视图', 'What you see from one direction.', '从某个方向看到的样子。')] });
L('l3', 3, '🕵️', ['Deduction', '推理'], { pre: ['n4'], lab: 'ranking', video: 'SEDabz-hyKo', wiki: 'Deductive reasoning',
  idea: ['Deduction uses clues to reach a certain conclusion, step by step.', '推理就是根据线索一步步得出确定的结论。'],
  why: [S('Ali > Bala and Bala > Chong…', '阿里 > 巴拉，巴拉 > 阿聪……', () => P.bars([9, 7], [['Ali', '阿里'], ['Bala', '巴拉']], { max: 10 })), S('…so Ali > Chong, even though no clue said it!', '……所以阿里 > 阿聪，虽然线索里没直接说！', () => P.bars([9, 7, 5], [['Ali', '阿里'], ['Bala', '巴拉'], ['Chong', '阿聪']], { max: 10 })), S('Cross out what is impossible; what remains must be true.', '排除不可能的，剩下的就是真的。', () => P.emoji(['❌', '❌', '✅'], 60))],
  life: ['Who left the fridge open? Check the clues.', '谁没关冰箱？看看线索。'],
  methods: [['Draw a line and order names.', '画线排序。'], ['Use a grid of ticks and crosses.', '用打勾打叉的表格。']],
  words: [W('clue', '线索', 'A fact that helps decide.', '帮助判断的事实。')] });
L('l4', 3, '🗼', ['Puzzles: Hanoi & magic squares', '益智：汉诺塔与幻方'], { pre: ['l1'], lab: 'hanoi', video: 'YytHuow4VnU', wiki: 'Tower of Hanoi',
  idea: ['Big puzzles become easy when you solve a smaller one first.', '先解决小问题，大谜题就容易了。'],
  why: [S('1 disc takes 1 move.', '1 个盘要 1 步。', () => P.eq(['1'])), S('2 discs: move the small one away, the big one, then the small one back: 3.', '2 个盘：小盘移开、移大盘、小盘放回：3 步。', () => P.eq(['1 + 1 + 1 = 3'])), S('Each new disc: move the pile twice plus one big move: 7, 15, 31.', '每加一盘：小堆搬两次，加一步大盘：7、15、31。', () => P.eq(['3 → 7 → 15 → 31'])), S('A 3×3 magic square using 1–9 has every line adding to 15.', '用 1–9 的三阶幻方，每条线和都是 15。', () => '<table class="magic"><tr><td>2</td><td>7</td><td>6</td></tr><tr><td>9</td><td>5</td><td>1</td></tr><tr><td>4</td><td>3</td><td>8</td></tr></table>')],
  life: ['Planning moves ahead, like packing shelves or playing chess.', '提前规划步骤，像整理书架或下棋。'],
  methods: [['Try small cases.', '从小情况试起。'], ['Look for the pattern.', '找规律。']],
  words: [W('strategy', '策略', 'A plan for solving.', '解题的计划。')] });

L('o1', 4, '🧮', ['Gauss sums', '高斯求和'], { pre: ['a3', 'l1'], lab: 'gauss', wiki: 'Carl Friedrich Gauss',
  idea: ['To add 1 + 2 + … + 100, pair the ends: 101 fifty times. Young Gauss is said to have done this at school.', '求 1 + 2 + … + 100：首尾配对，50 个 101。传说少年高斯在课堂上就这样算。'],
  why: [S('Write the list forwards and backwards.', '正着写一遍，倒着写一遍。', () => P.eq(['1 2 3 4 5', '5 4 3 2 1'])), S('Every column makes 6; five columns make 30.', '每一列都是 6；五列共 30。', () => P.eq(['6 6 6 6 6', '5 × 6 = 30'])), S('That counted the list twice, so halve it: 15.', '这样加了两遍，所以除以 2：15。', () => P.eq(['30 ÷ 2 = 15', 'n × (n + 1) ÷ 2']))],
  life: ['Cans stacked in a triangle: 1 on top, then 2, 3…', '三角形叠罐头：顶上 1 个，往下 2、3……'],
  methods: [['Pair first with last.', '首尾配对。'], ['Middle number × how many.', '中间数 × 个数。']],
  words: [W('arithmetic sequence', '等差数列', 'Each term goes up by the same amount.', '每项增加相同的数。')] });
L('o2', 4, '🎽', ['Counting & combinatorics', '计数与组合'], { pre: ['a4'], lab: 'tree', video: 'HDLBCv4yyIs', wiki: 'Combinatorics',
  idea: ['Count cleverly: multiply independent choices, and don’t count the same pair twice.', '聪明地计数：分步选择用乘法，别把同一对数两遍。'],
  why: [S('3 tops, each with 2 bottoms: 3 × 2 = 6 outfits.', '3 件上衣各配 2 件下装：3 × 2 = 6 种。', () => P.groups(3, 2, '👖')), S('Handshakes among 4: each shakes 3 hands → 12, but each shake was counted twice → 6.', '4 人握手：每人握 3 次 → 12，但每次数了两遍 → 6。', () => P.eq(['4 × 3 ÷ 2 = 6'])), S('Orders of 3 friends: 3 × 2 × 1 = 6.', '3 个朋友排队：3 × 2 × 1 = 6。', () => P.eq(['ABC ACB BAC', 'BCA CAB CBA']))],
  life: ['Menu sets: 3 dishes × 4 drinks = 12 meals.', '套餐：3 种主食 × 4 种饮料 = 12 种。'],
  methods: [['Tree diagram.', '树状图。'], ['Organised list.', '有序列举。']],
  words: [W('arrangement', '排列', 'A way of ordering things.', '排顺序的方式。')] });
L('o3', 4, '🔍', ['Number theory', '数论'], { pre: ['a5', 'n5'], lab: 'sieve', video: 'SXPsfr-Fnu4', wiki: 'Sieve of Eratosthenes',
  idea: ['Study whole numbers: factors, primes, multiples and remainders.', '研究整数：因数、质数、倍数与余数。'],
  why: [S('12 dots make rectangles 1×12, 2×6, 3×4: six factors.', '12 个点能排成 1×12、2×6、3×4：6 个因数。', () => P.area(4, 3)), S('A prime, like 7, only makes a 1×7 line.', '像 7 这样的质数只能排成 1×7 一条线。', () => P.dots(7, 7)), S('Last digits of powers repeat in cycles: 2, 4, 8, 6, 2, 4…', '次方的个位循环出现：2、4、8、6、2、4……', () => P.eq(['2 4 8 16 32 64', '2 4 8 6 2 4']))],
  life: ['Two buses leave every 6 and 8 minutes — together again in 24.', '两班车每 6、8 分钟一班——24 分钟后再同时出发。'],
  methods: [['List factor pairs.', '成对列因数。'], ['Use prime factors.', '分解质因数。']],
  words: [W('prime', '质数', 'A number with exactly two factors: 1 and itself.', '只有 1 和自身两个因数。'), W('LCM', '最小公倍数', 'The smallest shared multiple.', '最小的公共倍数。')] });
L('o4', 4, '💠', ['Geometry challenges', '几何挑战'], { pre: ['g4', 'g5'], lab: 'anglesum', wiki: 'Euclidean geometry',
  idea: ['Cut, move and add helper lines to see why geometry facts are true.', '剪一剪、移一移、添辅助线，就能看出几何规律为何成立。'],
  why: [S('The three corners of any triangle fit onto a straight line: 180°.', '任何三角形的三个角都能拼成平角：180°。', () => P.angle(180, true)), S('A polygon splits into (n − 2) triangles.', '多边形能分成 (n − 2) 个三角形。', () => svg(120, 120, poly([[60, 8], [110, 45], [91, 105], [29, 105], [10, 45]], '#ffe9a8', 'stroke="#243056" stroke-width="3"') + line(60, 8, 91, 105, '#ff6b6b', 2, pop(1, 0.4)) + line(60, 8, 29, 105, '#ff6b6b', 2, pop(2, 0.4)), 'pic small')), S('Count squares on a grid by size: 9 + 4 + 1 = 14 on a 3×3.', '按大小数正方形：3×3 中有 9+4+1 = 14 个。', () => P.area(3, 3, { one: 1 }))],
  life: ['Architects use triangles because they keep their shape.', '建筑师常用三角形，因为它很稳固。'],
  methods: [['Draw extra lines.', '添辅助线。'], ['Solve a smaller case first.', '先解小情况。']],
  words: [W('proof', '证明', 'A chain of reasons showing something is always true.', '说明结论总成立的推理链。')] });
L('o5', 4, '🐇', ['Clever reasoning', '巧思：鸡兔同笼'], { pre: ['b2', 'l3'], lab: 'chickens', wiki: 'Pigeonhole principle',
  idea: ['Famous tricks: assume all one kind, think of the worst case, or work backwards.', '经典技巧：假设法、最不利原则、倒推法。'],
  why: [S('Chickens & rabbits (a classic from ancient China): pretend all are chickens.', '鸡兔同笼（中国古代名题）：先假设全是鸡。', () => P.emoji(['🐔', '🐔', '🐔', '🐔', '🐔'], 50)), S('Missing legs? Each swap to a rabbit adds 2.', '腿不够？每换一只兔多 2 条。', () => P.eq(['5 heads, 14 legs', '5 × 2 = 10', '(14 − 10) ÷ 2 = 2 🐇'])), S('Pigeonhole: 4 pigeons in 3 holes means some hole has 2.', '鸽巢原理：4 只鸽子进 3 个巢，必有一巢有 2 只。', () => P.emoji(['🕊️🕊️', '🕊️', '🕊️'], 50))],
  life: ['13 people: at least two share a birth month.', '13 个人中至少两人生日在同一个月。'],
  methods: [['Assume and adjust.', '假设再调整。'], ['Table of possibilities.', '列表尝试。']],
  words: [W('worst case', '最不利情况', 'The unluckiest way things could go.', '最倒霉的情况。')] });
L('o6', 4, '🚴', ['Speed, age & work', '行程、年龄与工程'], { pre: ['b4', 'f3'], lab: 'race', wiki: 'Speed',
  idea: ['Rate problems: find what happens in one unit of time, then scale.', '速率问题：先找单位时间里发生什么，再放大。'],
  why: [S('Moving together, speeds add: 6 + 4 = 10 km closer each hour.', '相向而行速度相加：每小时靠近 6 + 4 = 10 千米。', () => P.numline(0, 30, [[0, 6, '6'], [30, 26, '4']], [6, 26])), S('Ages: the difference never changes.', '年龄问题：年龄差永远不变。', () => P.eq(['35 − 5 = 30', '45 − 15 = 30'])), S('Work: add the fractions done per hour.', '工程问题：把每小时完成的分数相加。', () => P.bar(6, 2, '1/6 + 1/6 … 1/3', '#1dd1a1'))],
  life: ['When will two friends meet on the bicycle path?', '两个朋友在脚车道上何时相遇？'],
  methods: [['Draw a line diagram.', '画线段图。'], ['Make a table hour by hour.', '按小时列表。']],
  words: [W('rate', '速率', 'How much per unit of time.', '单位时间内的量。')] });
const LESSON = Object.fromEntries(LESSONS.map(l => [l.id, l]));
