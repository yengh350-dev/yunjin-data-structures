'use strict';
// 独立于参考答案的交互模型。以数组槽位表示二叉树，null 区分空枝与数值 0。
let bench,
  tab = 0;
const groups = ['链表与插入', '二叉树', '整数镜像', '栈与队列', '插入排序'];
const toolsByTab = [
  [
    ['head', '头插'],
    ['insert', '按位插入'],
    ['tail', '尾插'],
    ['erase', '按位删除'],
    ['find', '查找'],
    ['reverse', '反转'],
    ['merge', '合并有序链'],
    ['cycle', '环入口'],
  ],
  [
    ['add', '搜索树插入'],
    ['del', '删除值'],
    ['flip', '镜像翻转'],
    ['sym', '判断对称'],
    ['pre', '前序'],
    ['in', '中序'],
    ['post', '后序'],
    ['level', '层序'],
    ['sample', '对称示例'],
  ],
  [
    ['digits', '逐位反转'],
    ['pal', '回文判断'],
  ],
  [
    ['push', '入栈'],
    ['pop', '出栈'],
    ['inQ', '入队'],
    ['outQ', '出队'],
  ],
  [
    ['step', '插入下一项'],
    ['sort', '完成排序'],
    ['ins', '按位插入'],
  ],
];
const lessonMap = {
  head: 33,
  insert: 33,
  tail: 33,
  erase: 34,
  reverse: 35,
  cycle: 36,
  merge: 37,
  add: 38,
  del: 39,
  flip: 40,
  sym: 4,
  pre: 42,
  in: 42,
  post: 42,
  level: 42,
  digits: 44,
  pal: 45,
  push: 22,
  pop: 22,
  inQ: 5,
  outQ: 5,
  step: 15,
  sort: 15,
  ins: 46,
};
const titles = [
  '位置从 0 开始，允许在末尾插入。合并会先对当前链排序，再与右侧输入的序列合并。',
  '用层序槽位表示树，# 表示空位。第 i 项的孩子在 2i+1 与 2i+2。搜索树须严格左小右大。',
  '输入 32 位有符号整数。负号保留，反转后检查是否越界。',
  '栈从右侧进出，队列从右侧进入、左侧离开。容量各为 12。',
  '高亮部分已经有序。每一步将下一个值插进前段，同值不越过原有元素。',
];
const demo = [[3, 6, 9, 12], [8, 4, 12, 2, 6, 10, 14], [], [1, 2, 3], [7, 3, 5, 3, 9, 2]];
function resetBench() {
  bench = {
    a: demo[tab].slice(),
    queue: [1, 2, 3],
    history: [],
    log: '',
    index: 1,
    lesson: [33, 40, 44, 5, 15][tab],
    marked: -1,
    cycle: -1,
    num: tab === 2 ? 12021 : 5,
    pos: 1,
    other: '1, 7, 11',
  };
}
function studio(which = 0) {
  tab = which;
  resetBench();
  paint();
}
function parseSeq(value, tree = false) {
  const a = value.trim()
    ? value
        .trim()
        .split(/[,，\s]+/)
        .map((x) => (tree && x === '#' ? null : integer(x)))
    : [];
  if (a.length > (tree ? 31 : 12))
    throw Error(tree ? '仅显示前 5 层，最多 31 个槽位。' : '最多展示 12 项。');
  if (tree)
    a.forEach((v, i) => {
      if (i && v != null && a[(i - 1) >> 1] == null) throw Error('空枝下不能有孩子，请补上父结点。');
    });
  return a;
}
function integer(s) {
  if (!/^[+-]?\d+$/.test(s.trim()) || +s < -2147483648 || +s > 2147483647)
    throw Error('请输入 32 位有符号整数。');
  return Number(s);
}
function analyze(a) {
  const orders = { pre: [], in: [], post: [], level: a.filter((v) => v != null) };
  let balanced = true;
  function go(i) {
    if (a[i] == null) return 0;
    orders.pre.push(a[i]);
    const left = go(i * 2 + 1);
    orders.in.push(a[i]);
    const right = go(i * 2 + 2);
    orders.post.push(a[i]);
    if (Math.abs(left - right) > 1) balanced = false;
    return 1 + Math.max(left, right);
  }
  const height = go(0);
  function pair(i, j) {
    return a[i] == null || a[j] == null
      ? a[i] == null && a[j] == null
      : a[i] === a[j] && pair(2 * i + 1, 2 * j + 2) && pair(2 * i + 2, 2 * j + 1);
  }
  return {
    orders,
    balanced,
    height,
    symmetric: pair(1, 2),
    bst: orders.in.every((v, i, b) => !i || b[i - 1] < v),
  };
}
function trimTree(a) {
  while (a.length && a.at(-1) == null) a.pop();
  return Array.from(a, (x) => x ?? null);
}
function mirrored(a) {
  const out = [];
  function rev(i, j) {
    if (a[i] != null) {
      out[j] = a[i];
      rev(i * 2 + 1, j * 2 + 2);
      rev(i * 2 + 2, j * 2 + 1);
    }
  }
  rev(0, 0);
  return trimTree(out);
}
function editTree(a, num, remove) {
  if (!analyze(a).bst) throw Error('当前不是严格递增的搜索树，请恢复镜像或重置后再操作。');
  let i = 0;
  while (a[i] != null && a[i] !== num) i = 2 * i + (num < a[i] ? 1 : 2);
  if (!remove) {
    if (a[i] != null) throw Error('重复值不插入。');
    if (i >= 31) throw Error('插入将超出五层显示范围。');
    a[i] = num;
    return trimTree(a);
  }
  if (a[i] == null) throw Error('搜索树没有这个值。');
  if (a[2 * i + 1] != null && a[2 * i + 2] != null) {
    let j = 2 * i + 2;
    while (a[2 * j + 1] != null) j = 2 * j + 1;
    a[i] = a[j];
    i = j;
  }
  const before = a.slice();
  function replace(dst, src) {
    if (before[dst] == null && before[src] == null) return;
    a[dst] = before[src] ?? null;
    replace(dst * 2 + 1, src * 2 + 1);
    replace(dst * 2 + 2, src * 2 + 2);
  }
  replace(i, 2 * i + (a[2 * i + 1] != null ? 1 : 2));
  return trimTree(a);
}
function plotTree(a) {
  const info = analyze(a),
    h = info.height,
    w = Math.max(490, 2 ** (h - 1) * 70),
    height = Math.max(h * 68, 94);
  function pos(i) {
    const row = Math.floor(Math.log2(i + 1));
    return [w * ((i + 1.5) / 2 ** row - 1), row * 68 + 32];
  }
  let lines = '',
    values = '';
  a.forEach((v, i) => {
    if (v == null) return;
    const [x, y] = pos(i),
      [u, z] = pos((i - 1) >> 1);
    if (i) lines += `<line x1="${x}" y1="${y}" x2="${u}" y2="${z}"/>`;
    values += `<circle cx="${x}" cy="${y}" r="23"/><text x="${x}" y="${y + 5}" font-size="${Math.min(16, 62 / String(v).length)}">${v}</text>`;
  });
  return `<div class="plot"><svg class="graph" style="min-width:${w}px;height:${height}px;max-height:none" viewBox="0 0 ${w} ${height}">${lines + values}</svg></div><div class="trail">树高 ${h}　·　${info.balanced ? '平衡' : '不平衡'}　·　${info.bst ? '二叉搜索树' : '普通二叉树'}　·　${info.symmetric ? '左右对称' : '左右不对称'}</div>`;
}
function cells(a, label, condition = () => false) {
  return (
    '<div class="trail">' +
    label +
    '</div><div class="board chain">' +
    (a.length
      ? a
          .map((x, i) => `<b class="${condition(i) ? 'marked' : ''}">${x}<small>${i}</small></b>`)
          .join('')
      : '空') +
    '</div>'
  );
}
function paint() {
  const b = bench,
    a = b.a;
  const display =
    tab === 1
      ? plotTree(a)
      : tab === 2
        ? cells(Array.from(String(b.num)), '原数')
        : tab === 3
          ? cells(a, '栈底 → 栈顶') + cells(b.queue, '队首 → 队尾')
          : cells(
              a,
              tab === 0
                ? b.cycle >= 0
                  ? '尾结点 → 下标 ' + b.cycle + '，形成环'
                  : 'head → 链表 → NULL'
                : '已排序 ' + Math.min(b.index, a.length) + ' / ' + a.length,
              (i) => (tab === 4 ? i < b.index : i === b.marked),
            );
  modal(
    'studio',
    `<div class="kicker">云津书院　/　交互演算</div><h2>结构实验台</h2>
 <div class="tabs">${groups.map((t, i) => `<button class="${i === tab ? 'gold' : ''}" data-act="studioTab" data-v="${i}">${t}</button>`).join('')}</div>
 <p>${titles[tab]}</p>
 ${tab !== 2 ? `<div class="inputs"><label class="wide">输入序列 <input id="seq" value="${a.map((x) => x ?? '#').join(', ')}"></label><button data-act="loadSeq">载入</button></div>` : ''}
 <div class="display">${display}</div>
 <div class="inputs"><label>数值 <input id="num" inputmode="numeric" value="${b.num}"></label>${tab === 0 || tab === 4 ? `<label>位置 <input id="pos" value="${b.pos}"></label>` : ''}${tab === 0 ? `<label class="wide">并入序列 <input id="other" value="${esc(b.other)}"></label>` : ''}</div>
 <div class="tabs">${toolsByTab[tab].map(([k, v], i) => `<button data-act="operate" data-v="${i}">${v}</button>`).join('')}</div>
 <div class="out" role="status">${esc(b.log || '选择一项操作，查看结构变化和计算过程。')}</div>
 <footer><button data-act="revert" ${!b.history.length ? 'disabled' : ''}>撤回一步</button><button data-act="resetBench">重置示例</button><button data-act="toLab">练习 ${pad(b.lesson)} · C 工坊 →</button></footer>`,
  );
}
function operate(k) {
  const old = bench,
    { history, ...rest } = old;
  const b = JSON.parse(JSON.stringify(rest));
  try {
    const a = b.a;
    if (
      ['head', 'insert', 'tail', 'find', 'add', 'del', 'digits', 'pal', 'push', 'inQ', 'ins'].includes(k)
    )
      b.num = integer($('#num').value);
    if (['insert', 'erase', 'cycle', 'ins'].includes(k)) b.pos = integer($('#pos').value);
    if ($('#other')) b.other = $('#other').value;
    const v = b.num,
      i = b.pos;
    if (k !== 'cycle' && k !== 'load' && b.cycle >= 0)
      throw Error('请先再点「环入口」断环，再进行普通链表操作。');
    b.marked = -1;
    if (lessonMap[k]) b.lesson = lessonMap[k];
    if (k === 'load') {
      b.a = parseSeq($('#seq').value, tab === 1);
      b.index = 1;
      b.cycle = -1;
      if (tab === 3) b.queue = b.a.slice();
      b.log = '已载入 ' + b.a.length + ' 个槽位。';
    } else if (['head', 'insert', 'tail', 'ins'].includes(k)) {
      const p = k === 'head' ? 0 : k === 'tail' ? a.length : i;
      if (p < 0 || p > a.length || a.length >= 12) throw Error('插入位置无效或已达 12 项上限。');
      a.splice(p, 0, v);
      b.marked = p;
      b.index = 1;
      b.log =
        tab === 0
          ? '把新结点的 next 指向原后继，再把前驱链接到新结点。插入下标 ' + p + '。'
          : '向右移动 ' + (a.length - 1 - p) + ' 项，再写入 ' + v + '。';
    } else if (k === 'erase') {
      if (i < 0 || i >= a.length) throw Error('删除位置不存在。');
      b.log = '已断开并删除结点 ' + a.splice(i, 1)[0] + '。';
    } else if (k === 'find') {
      b.marked = a.indexOf(v);
      b.log = b.marked < 0 ? '未找到该值。' : '首次出现的下标为 ' + b.marked + '。';
    } else if (k === 'reverse') {
      a.reverse();
      b.log = '依次保存后继、反转指针、前移。新表头为 ' + (a[0] ?? 'NULL') + '。';
    } else if (k === 'cycle') {
      if (b.cycle >= 0) {
        b.cycle = -1;
        b.log = '已断开尾结点的回边。';
      } else {
        if (i < 0 || i >= a.length) throw Error('环入口位置不存在。');
        const next = (x) => (x === a.length - 1 ? i : x + 1);
        let x = 0,
          y = 0;
        do {
          x = next(x);
          y = next(next(y));
        } while (x !== y);
        const meet = x;
        x = 0;
        while (x !== y) {
          x = next(x);
          y = next(y);
        }
        b.marked = b.cycle = x;
        b.log =
          '快慢指针在下标 ' +
          meet +
          ' 相遇。从表头和相遇点同步走，入口下标为 ' +
          x +
          '。再点一次可断环。';
      }
    } else if (k === 'merge') {
      const other = parseSeq(b.other).sort((x, y) => x - y);
      if (a.length + other.length > 12) throw Error('合并后超过 12 项。');
      a.sort((x, y) => x - y);
      let out = [];
      while (a.length && other.length) out.push(a[0] <= other[0] ? a.shift() : other.shift());
      b.a = out.concat(a, other);
      b.log = '先排序，再依次摘取较小的链头。合并有序链用时 O(m+n)。';
    } else if (k === 'sample') {
      b.a = [1, 2, 2, 3, 4, 4, 3];
      b.log = '两侧子树互为镜像，可尝试改动一个值再载入。';
    } else if (k === 'add' || k === 'del') {
      b.a = editTree(a, v, k === 'del');
      b.log =
        (k === 'del' ? '已删除 ' : '已插入 ') + v + '。中序结果为 ' + analyze(b.a).orders.in.join(' → ');
    } else if (k === 'flip') {
      b.a = mirrored(a);
      b.log = '每个结点的左右孩子都已交换。再做一次镜像可复原。';
    } else if (k === 'sym') {
      b.log = analyze(a).symmetric
        ? '对称。对应的值与缺枝位置都相符。'
        : '不对称。请交叉比较左右子树的内侧和外侧。';
    } else if (['pre', 'in', 'post', 'level'].includes(k)) {
      b.log =
        toolsByTab[1].find((x) => x[0] === k)[1] +
        '遍历　' +
        (analyze(a).orders[k].join(' → ') || '空树');
    } else if (k === 'digits' || k === 'pal') {
      let x = Math.abs(v),
        rev = 0,
        trace = [];
      do {
        rev = rev * 10 + (x % 10);
        x = Math.trunc(x / 10);
        trace.push(rev);
      } while (x);
      if (v < 0) rev = -rev;
      b.log =
        '逐位累积　' +
        trace.join(' → ') +
        '\n镜像结果　' +
        (rev < -2147483648 || rev > 2147483647 ? '超出 int32 范围' : rev) +
        '　·　' +
        (v >= 0 && v === rev ? '是回文数' : '不是回文数');
    } else if (tab === 3) {
      const data = ['push', 'pop'].includes(k) ? a : b.queue;
      if (['push', 'inQ'].includes(k)) {
        if (data.length >= 12) throw Error('已满。');
        data.push(v);
        b.log = '写入 ' + v;
      } else {
        if (!data.length) throw Error('已空。');
        b.log = '取出 ' + (k === 'pop' ? data.pop() : data.shift());
      }
    } else if (tab === 4) {
      const trace = [];
      while (b.index < a.length) {
        const x = a[b.index];
        let j = b.index;
        while (j && a[j - 1] > x) {
          a[j] = a[j - 1];
          j--;
        }
        a[j] = x;
        trace.push(x + ' 插入下标 ' + j);
        b.index++;
        if (k === 'step') break;
      }
      b.log = trace.join('，') || '排序已完成。';
    }
    bench = { ...b, history: [...history.slice(-29), rest] };
    paint();
  } catch (error) {
    $('.out').textContent = error.message;
  }
}
Object.assign(actions, {
  studio: () => studio(),
  studioTab: studio,
  loadSeq: () => operate('load'),
  operate: (i) => operate(toolsByTab[tab][i][0]),
  resetBench: () => studio(tab),
  toLab: () => openLab(bench.lesson),
  revert() {
    const h = bench.history;
    bench = { ...h.pop(), history: h };
    paint();
  },
});
