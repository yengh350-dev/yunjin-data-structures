'use strict';
// 每一步携带可重放的局面、可选操作和解释。关卡无 DOM 依赖。
const range = (n) => Array.from({ length: n }, (_, i) => i);
function randomStream(seed) {
  let x = seed >>> 0;
  return (n) => {
    x = (Math.imul(1664525, x) + 1013904223) >>> 0;
    return Math.floor((x / 4294967296) * n);
  };
}
function puzzle(id, seed = 0) {
  const rand = randomStream(seed + id * 1741),
    delta = seed ? 1 + rand(4) : 0,
    steps = [];
  function shuffle(a) {
    for (let k = a.length - 1; k > 0; k--) {
      const i = rand(k + 1);
      [a[i], a[k]] = [a[k], a[i]];
    }
    return a;
  }
  function ask(q, board, opts, ans, why, view = 'row', extra = {}) {
    const choices = [...new Set(opts.map(String))];
    if (!choices.includes(String(ans))) throw Error('缺少选项 ' + id + ' ' + ans);
    steps.push({ q, board: board.map(String), choices, answer: String(ans), why, view, ...extra });
  }
  function num(q, b, x, why, view = 'row') {
    const options = [x];
    while (options.length < 4) {
      const y = x + rand(9) - 4;
      if (y >= 0 && !options.includes(y)) options.push(y);
    }
    ask(
      q,
      b,
      options.sort((a, b) => a - b),
      x,
      why,
      view,
    );
  }
  const signs = ['东', '南', '西', '北'],
    letters = ['甲', '乙', '丙', '丁', '戊', '己'];
  if (id === 1 || id === 12) {
    let ring = id === 1 ? signs.slice() : ['青', '赤', '白', '玄', '黄'],
      i = 0;
    const items = ring.slice(),
      removed = [];
    const cmds =
      id === 1
        ? ['左', '右', seed && rand(2) ? '左' : '右', '右']
        : ['左', '摘下', '摘下', '左', '恢复', '恢复'];
    if (seed) shuffle(ring);
    for (const op of cmds) {
      const b = ring.map((x, j) => (j === i ? '◆ ' + x : x));
      if (op === '左') i = (i + ring.length - 1) % ring.length;
      if (op === '右') i = (i + 1) % ring.length;
      if (op === '摘下') {
        removed.push([i, ring.splice(i, 1)[0]]);
        i %= ring.length;
      }
      if (op === '恢复') {
        const [j, x] = removed.pop();
        ring.splice(j, 0, x);
        i = j;
      }
      const tip = {
        左: '沿逆时针走一格',
        右: '沿顺时针走一格',
        摘下: '移去当前牌，选中它的顺时针邻居',
        恢复: '插回最近摘下的牌并选中它',
      }[op];
      ask(
        '「' + op + '」' + tip + '，会停在哪一牌？',
        b,
        items,
        ring[i],
        tip + '，停在「' + ring[i] + '」。',
        'ring',
      );
    }
  } else if (id === 2 || id === 3) {
    const bag = { 艾草: 2 + delta, 薄荷: 1, 紫苏: 3 };
    const ops =
      id === 2
        ? [
            ['艾草', 2],
            ['甘草', 1],
            ['薄荷', 3],
          ]
        : [
            ['薄荷', 1],
            ['紫苏', 2],
            ['艾草', 2 + delta],
          ];
    for (const [herb, k] of ops) {
      let t = bag[herb],
        b = Object.entries(bag).map(([x, n]) => x + ' × ' + n);
      let ans = id === 2 ? (t ? '原处加量' : '挂在绳尾') : t === k ? '解下此包' : '原处扣量';
      ask(
        (id === 2 ? '收入' : '取用') + herb + ' × ' + k + '，怎样更新药绳？',
        b,
        id === 2 ? ['原处加量', '插到绳首', '挂在绳尾'] : ['原处扣量', '解下此包', '拒绝取用'],
        ans,
        '现有 ' + (t || 0) + ' 份，应当' + ans + '。',
        'chain',
      );
      bag[herb] = (t || 0) + (id === 2 ? k : -k);
      if (!bag[herb]) delete bag[herb];
    }
    num(
      '现在有几种药？每种药只占一个结点。',
      Object.keys(bag),
      Object.keys(bag).length,
      '头结点不计入药包数量。',
      'chain',
    );
  } else if (id === 4) {
    let a = shuffle(['月', '星', '云', '风']),
      b = ['灯', a[0], '？', a[1], a[2], '·', '·'];
    for (const [i, j] of [
      [2, 1],
      [5, 4],
      [6, 3],
    ]) {
      b[i] = '？';
      ask(
        '为「？」选一枚与另一侧镜像匹配的纹样。',
        b,
        a,
        b[j],
        '关于中轴对折，此处对应「' + b[j] + '」。',
        'tree',
      );
      b[i] = b[j];
    }
  } else if (id === 5 || id === 24) {
    const size = id === 5 ? 6 : 8,
      start = size - 2,
      a = Array(size).fill('·'),
      line = shuffle(letters.slice());
    let count = id === 5 ? 3 : 5;
    for (let i = 0; i < count; i++) a[(start + i) % size] = line[i];
    for (let i = 0; i < (id === 5 ? 4 : 5); i++) {
      const at = (start + i) % size;
      const b = a.map((s, k) => k + ' · ' + s);
      const extra = id === 5 && i < 2 ? '，再把「' + line[count + i] + '」放到队尾' : '';
      ask(
        '队首位于格 ' +
          at +
          '。' +
          (id === 5 ? '取出队首' + extra : '按逻辑顺序抄录下一盏灯') +
          '，本次读到什么？',
        b,
        line,
        a[at],
        '读第 ' + at + ' 格，下一格为 ' + ((at + 1) % size) + '。',
      );
      if (id === 5) {
        a[at] = '·';
        if (i < 2) a[(start + count + i) % size] = line[count + i];
      }
    }
  } else if (id === 6 || id === 7) {
    const f = [1, 1];
    for (let i = 2; i <= 40; i++) f[i] = f[i - 1] + f[i - 2];
    let last = id === 6 ? 5 + delta : 40 - delta;
    for (let i = last - 3; i <= last; i++) {
      const a = f[i - 2],
        b = f[i - 1];
      const board =
        id === 6 ? ['第 ' + i + ' 级 · ？', i - 2 + ' 级 · ' + a, i - 1 + ' 级 · ' + b] : [a, b, '？'];
      num(
        '最后一步走 1 或 2 级。第 ' + i + ' 级共有几种走法？',
        board,
        a + b,
        a + ' + ' + b + ' = ' + (a + b) + '。两类走法没有重叠。',
        id === 6 ? 'tree' : 'chain',
      );
    }
  } else if (id === 8) {
    const a = ['竹', '梅', '兰', '菊', '松'];
    for (let k = a.length; k > 1; k--) {
      const v = 2 + rand(21),
        i = v % k;
      ask(
        '剩 ' + k + ' 支，随机数为 ' + v + '。选哪支与第 ' + (k - 1) + ' 号位交换？',
        a.map((x, j) => (j < k ? j + ' · ' + x : '✓ ' + x)),
        a.slice(0, k),
        a[i],
        v + ' mod ' + k + ' = ' + i + '，固定「' + a[i] + '」。',
      );
      [a[i], a[k - 1]] = [a[k - 1], a[i]];
    }
  } else if (id === 9) {
    let a = [1, 4 + delta, 8 + delta],
      b = [2, 4 + delta, 7 + delta];
    while (a.length && b.length) {
      let first = a[0] <= b[0],
        tie = a[0] === b[0];
      ask(
        '按时刻合并。相同时先点灯，这一步从哪一行取？',
        ['灯　' + a.join('　→　'), '鼓　' + b.join('　→　')],
        ['点灯', '击鼓'],
        first ? '点灯' : '击鼓',
        tie ? '同刻动作优先。' : '较早的是第 ' + Math.min(a[0], b[0]) + ' 刻。',
        'lines',
      );
      (first ? a : b).shift();
    }
  } else if (id === 10 || id === 15 || id === 30) {
    const keys = ['甲', '乙', '丙', '丁', '戊'];
    let vals =
      id === 10
        ? ['甲', '·', '乙', '丙', '·', '丁', '戊']
        : id === 15
          ? [5, 3, 5, 1, 4]
          : [
              [2, 80, 7],
              [2, 80, 7],
              [1, 40, 3],
              [2, 80, 20],
              [2, 90, 0],
            ];
    if (seed) shuffle(vals);
    const b = vals.map((v, i) =>
      id === 10 ? v : keys[i] + '　' + (id === 15 ? 'y = ' + v : v.join(' / ')),
    );
    const order =
      id === 10
        ? vals.filter((v) => v !== '·')
        : keys.slice().sort((a, b) => {
            const x = vals[keys.indexOf(a)],
              y = vals[keys.indexOf(b)];
            return id === 15 ? x - y : x[0] - y[0] || y[1] - x[1] || y[2] - x[2];
          });
    const rule =
      id === 10
        ? '跳过空格，保持次序'
        : id === 15
          ? '纵坐标从小到大，同值保序'
          : '回合少优先，再看体力高、灵力高，平手保序';
    order.forEach((s, i) =>
      ask(
        rule + '。选出第 ' + (i + 1) + ' 项。',
        b,
        keys,
        s,
        '前 ' + (i + 1) + ' 项为 ' + order.slice(0, i + 1).join(' → ') + '。',
        id === 30 ? 'lines' : 'row',
      ),
    );
  } else if (id === 11) {
    let group = shuffle(['取木', '备漆', '磨刀']);
    const jobs = [...group, '立柱', '挂灯'];
    jobs.forEach((x, i) => {
      let states = [
        '第一组 · 并行　' + (group.slice(i).join('、') || '✓'),
        '第二组 · 串行　' + jobs.slice(Math.max(3, i)).join(' → '),
      ];
      ask(
        '先完成第一组，再按顺序做第二组。当前可做的任务中，最靠左的是？',
        states,
        jobs,
        x,
        '依次展开，当前最左侧的可做叶是「' + x + '」。',
        'lines',
      );
    });
  } else if (id === 13) {
    let p = [1, 2 + delta, 7 + delta],
      f = [];
    for (const op of ['后退', '后退', '前进', '保存 12', '前进']) {
      const b = ['过去　' + p.join('　'), '恢复　' + (f.join('　') || '空')];
      if (op === '后退') f.push(p.pop());
      else if (op === '保存 12') {
        p.push(12);
        f = [];
      } else if (f.length) p.push(f.pop());
      ask(
        '栈顶在右。执行「' + op + '」后停在哪一页？',
        b,
        [...new Set([1, 2 + delta, 7 + delta, 12])],
        p.at(-1),
        '当前栈为 ' + p.join(' → ') + '，恢复栈' + (f.length ? '为 ' + f.join(' → ') : '为空') + '。',
        'lines',
      );
    }
  } else if (id === 14) {
    const t = [2, 5, 12, 12, 14, 22].map((x) => x + delta);
    for (const time of [12 + delta, 1, 19 + delta, 22 + delta]) {
      const i = t.filter((x) => x <= time).length - 1;
      ask(
        '第 ' + time + ' 秒之前或当时，最后一笔记录的下标是？无记录选 −1。',
        t.map((s, k) => k + ' · ' + s + '秒'),
        [-1, ...range(t.length)],
        i,
        '首个更晚的位置为 ' + (i + 1) + '，向前退一格得到 ' + i + '。',
      );
    }
  } else if (id === 16) {
    const a = shuffle([1, 2, 3, 4, 5, 6]),
      r = a[1],
      m = a[3];
    a[3] = r;
    shuffle(a);
    for (const [q, x] of [
      ['重复的票号是？', r],
      ['缺少的票号是？', m],
      ['重号首次出现的下标是？从 0 计。', a.indexOf(r)],
    ]) {
      ask(
        '票号范围 1 至 6。' + q,
        a,
        range(7),
        x,
        '重号为 ' + r + '，第二次看到它时不应覆盖第一次的下标。',
      );
    }
    steps.at(-2).why = '逐号核对，只有 ' + m + ' 号从未出现。';
    steps.at(-1).why = '从下标 0 开始，首次看到重号的位置为 ' + a.indexOf(r) + '。';
  } else if (id === 17) {
    const a = Array(17).fill('·');
    for (const x of [16, 33, 50, 33, 67].map((v) => v + 17 * delta)) {
      let i = x % 17;
      while (a[i] !== '·' && a[i] !== x) i = (i + 1) % 17;
      ask(
        '存入 ' + x + '，从编号 mod 17 开始，右移探测。应落在哪格？',
        [14, 15, 16, 0, 1, 2, 3].map((k) => k + ' · ' + a[k]),
        [14, 15, 16, 0, 1, 2, 3],
        i,
        '起点是 16，' + (a[i] === x ? '找到同一编号，复用' : '第一个空位是') + '格 ' + i + '。',
      );
      a[i] = x;
    }
  } else if ([18, 19, 20, 21, 32].includes(id)) {
    const nodes = 'ABCDEFG'.split(''),
      edges = ['AB', 'BC', 'BD', 'CE', 'DE', 'EF', 'FG'];
    const graph = { edges, closed: id === 18 ? ['BC'] : [], boxes: id === 32 ? ['C', 'D'] : [] };
    if (id === 19) {
      const raw = ['AB', 'BA', 'BC', 'DD', 'BD', 'DB', 'CE', 'DE', 'EF', 'FG'];
      if (seed) shuffle(raw);
      const seen = [];
      for (const e of raw) {
        let k = e.split('').sort().join(''),
          ok = e[0] !== e[1] && !seen.includes(k);
        ask(
          '读到 ' + e + '。无向图忽略自环和重复边。',
          [],
          ['接入', '忽略'],
          ok ? '接入' : '忽略',
          ok ? '首次出现，双向写入。' : '这是自环或已记录的通道。',
          'graph',
          { edges: seen.slice() },
        );
        if (ok) seen.push(k);
      }
    } else if (id === 21) {
      for (const k of edges)
        ask(
          '如果只封闭 ' + k + '，A 与 G 会断开吗？',
          [],
          ['会', '不会'],
          ['AB', 'EF', 'FG'].includes(k) ? '会' : '不会',
          ['AB', 'EF', 'FG'].includes(k) ? '这座桥没有替代路径。' : '中间的环提供了另一条路。',
          'graph',
          { edges, closed: [k] },
        );
    } else {
      // 计算等长最优动作集合，允许左右对称路线和折返取箱。
      const goal = id === 32 ? 3 : 0;
      function move(x, m) {
        return m | (x === 'C' ? 1 : x === 'D' ? 2 : 0);
      }
      const adjacent = (x) =>
        edges.filter((e) => e.includes(x) && !graph.closed.includes(e)).map((e) => e.replace(x, ''));
      function dist(x, m) {
        const q = [[x, m, 0]],
          seen = new Set();
        for (const [at, mask, d] of q) {
          if (at === 'G' && (mask & goal) === goal) return d;
          if (seen.has(at + mask)) continue;
          seen.add(at + mask);
          adjacent(at).forEach((y) => q.push([y, move(y, mask), d + 1]));
        }
        return Infinity;
      }
      function build(path, mask) {
        const x = path.at(-1),
          n = dist(x, mask);
        if (!n) return;
        const ok = adjacent(x).filter((y) => dist(y, move(y, mask)) === n - 1);
        ask(
          (id === 32 ? '必须取 C、D 两箱。' : '') + '从 ' + x + ' 前往 G，走最短路线，下一步到哪？',
          [],
          nodes,
          ok[0],
          '可选 ' + ok.join(' 或 ') + '，走完这一步还需 ' + (n - 1) + ' 步。',
          'graph',
          {
            ...graph,
            path,
            mask,
            ok,
            branch(y) {
              steps.length = path.length;
              build([...path, y], move(y, mask));
            },
          },
        );
        build([...path, ok[0]], move(ok[0], mask));
      }
      build(['A'], 0);
    }
  } else if (id === 22) {
    let mp = 28 + delta,
      stack = [];
    for (const action of ['挡', '炎', '炎', '撤回', '撤回', '撤回']) {
      let b = ['当前灵力 ' + mp, '招式栈　' + (stack.map((x) => x[0]).join(' → ') || '空')];
      if (action === '撤回') mp = stack.pop()[1];
      else {
        stack.push([action, mp]);
        mp = action === '挡' ? Math.min(35, mp + 12) : mp - 7;
      }
      num(
        '执行「' + action + '」。挡 +12，上限 35，炎 −7。剩余灵力？',
        b,
        mp,
        '执行后为 ' + mp + '。撤回时读取入栈前的数值。',
        'lines',
      );
    }
  } else if (id === 23) {
    let a = [3, 3, 6, 2, 4, 8];
    if (seed) shuffle(a);
    a.forEach((x, i) => {
      let j = a.findIndex((y, k) => k > i && y > x);
      ask(
        '从标记处到右边第一道更高的浪，相隔几步？没有则选 0。',
        a.map((y, k) => (k === i ? '◆ ' : '') + y),
        range(6),
        j < 0 ? 0 : j - i,
        j < 0 ? '右边没有更高的浪。' : '下标 ' + j + ' 的高度 ' + a[j] + ' 首先超过 ' + x + '。',
        'bars',
      );
    });
  } else if (id === 25) {
    const lens = [4, 3, 6, 2, 5].map((x) => x + delta),
      gap = lens[3] + lens[4];
    while (lens.length) {
      let a = lens.reduce((x, y) => x + y, 0) - lens[0],
        ok = a >= gap;
      ask(
        '各段长度如下。去掉首段后至少要剩 ' + gap + ' 米。能继续向前吗？',
        lens,
        ['前进', '停下'],
        ok ? '前进' : '停下',
        '去掉首段后剩 ' + a + ' 米。',
        'chain',
      );
      if (!ok) break;
      lens.shift();
    }
  } else if (id === 26) {
    let b = ['识风', '定向', '踏浪', '引潮', '点灯'],
      learned = 1 + rand(2);
    b.forEach((x, i) => {
      if (i !== learned && i < 4)
        ask(
          '从根到目标，依次选出「点灯」缺少的前置技法。',
          b.map((s, j) => (j === learned ? '✓ ' : '') + s),
          b,
          x,
          '先学「' + x + '」，已学的跳过。',
          'chain',
        );
    });
  } else if (id === 27) {
    let a = shuffle(['阿芦', '船夫', '你']),
      hp = 25;
    for (let i = 0; i < 3; i++) {
      ask(
        '黑潮剩 ' + hp + ' 点，每次行动击退 15 点。下一位是？',
        a,
        ['阿芦', '船夫', '你', '清队'],
        hp ? a[0] : '清队',
        hp ? '取出队首「' + a[0] + '」。' : '目标已退，取消剩余行动。',
        'chain',
      );
      a.shift();
      hp = Math.max(0, hp - 15);
    }
  } else if (id === 28) {
    let a = [
      [2, 9],
      [5, 7],
      [5, 1],
      [9, 0],
      [8, 6],
      [6, 4],
    ];
    const less = (x, y) => x[0] < y[0] || (x[0] === y[0] && x[1] < y[1]);
    while (a.length) {
      const [t, x] = a[0],
        due = t <= 6;
      ask(
        '现在是第 ' + (6 + delta) + ' 刻。按时刻、序号取最小。应敲哪一号？',
        a.map(([v, k]) => v + delta + '刻 · ' + k + '号'),
        [0, 1, 4, 6, 7, 9, '等待'],
        due ? x : '等待',
        due ? '堆顶已到时，弹出 ' + x + ' 号。' : '堆顶也未到时，必须等待。',
        'tree',
      );
      if (!due) break;
      a[0] = a.pop();
      for (let i = 0; 2 * i + 1 < a.length; ) {
        let j = i * 2 + 1;
        if (a[j + 1] && less(a[j + 1], a[j])) j++;
        if (!less(a[j], a[i])) break;
        [a[j], a[i]] = [a[i], a[j]];
        i = j;
      }
    }
  } else if (id === 29) {
    let totals = [],
      b = ['东', '南', '西'].map((s) => {
        const a = shuffle(['胜', '败', rand(2) ? '胜' : '败', rand(2) ? '胜' : '败']);
        totals.push(a.filter((x) => x === '胜').length);
        return s + '路　' + a.join('　');
      });
    [...totals, totals.reduce((x, y) => x + y)].forEach((n, i) =>
      num(
        ['东路', '南路', '西路', '三路合计'][i] + '有多少个胜利叶？',
        b,
        n,
        '统计得到 ' + n + ' 个胜利叶。',
        'lines',
      ),
    );
  } else if (id === 31) {
    const common = 3 + delta;
    const b = ['甲卷　12 → 10 → ' + common + ' → 2 → 0', '乙卷　15 → 14 → 9 → ' + common + ' → 2 → 0'];
    for (const [q, x] of [
      ['两卷最早相遇的共同页号是？从左向右找。', common],
      ['共同的后缀一共有几页？', 3],
      ['乙卷比甲卷多几页？', 1],
    ])
      num(q, b, x, '共享部分为 ' + common + ' → 2 → 0。', 'lines');
  }
  if (!steps.length) throw Error('空关卡 ' + id);
  return steps;
}
