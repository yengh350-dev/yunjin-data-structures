'use strict';
const $ = (s) => document.querySelector(s),
  sheet = $('#sheet'),
  pad = (i) => String(i).padStart(2, '0');
const esc = (s) =>
  String(s).replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
  );
const symbols = {
  book: 'M12 6Q7 2 2 5V19Q7 16 12 20Q17 16 22 19V5Q17 2 12 6V20',
  sword:
    'M3 21L8 16M4 12L12 20M7 15L18 4L22 2L21 7L10 18M11 7L6 2L2 2L3 7L7 11M14 17L17 14M15.5 15.5L21 21',
  gear: 'M4 5H20M4 12H20M4 19H20M8 2V8M16 9V15M10 16V22',
  code: 'M7 6L1 12L7 18M17 6L23 12L17 18M14 3L10 21',
  close: 'M5 5L19 19M19 5L5 19',
  right: 'M3 12H21M14 5L21 12L14 19',
  lantern:
    'M7 4H17M12 1V4M7 17H17M12 17V23M9 19V21M15 19V21M8 4C2 7 2 14 8 17M16 4C22 7 22 14 16 17M10 4Q6 10 10 17M14 4Q18 10 14 17',
  flag: 'M5 22V3Q9 1 13 4T21 4L20 14Q16 16 12 13T5 13',
  tick: 'M4 12L10 18L21 6',
  star: 'M12 1Q13 11 23 12Q13 13 12 23Q11 13 1 12Q11 11 12 1Z',
  pin: 'M5 10A7 7 0 1 1 19 10Q19 15 12 22Q5 15 5 10M10 10A2 2 0 1 0 14 10A2 2 0 1 0 10 10',
  repeat: 'M4 11A8 8 0 1 1 6 18M4 4V11H11',
  leaf: 'M3 21L16 8M5 18C0 2 16 6 21 2C21 19 13 21 5 18Z',
};
const icon = (k) =>
  `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="${symbols[k]}"/></svg>`;
document.querySelectorAll('[data-icon]').forEach((el) => (el.innerHTML = icon(el.dataset.icon)));
const key = 'yunjin-v1',
  fresh = () => ({ stars: {}, code: {}, battles: [], id: 1, sound: false });
let state = fresh(),
  timer,
  session = null,
  mode = '',
  battle,
  ctx,
  lab = null;
function checked(s) {
  if (
    !s ||
    !Number.isInteger(s.id) ||
    !atlas[s.id - 1] ||
    !s.stars ||
    !s.code ||
    !Array.isArray(s.battles)
  )
    throw Error();
  let out = fresh();
  out.id = s.id;
  out.sound = s.sound === true;
  for (let i = 1; i <= 46; i++) {
    if (i <= 32 && [1, 2, 3].includes(s.stars[i])) out.stars[i] = s.stars[i];
    if (s.code[i] === true) out.code[i] = true;
  }
  out.battles = range(4).filter((i) => s.battles.includes(i));
  return out;
}
try {
  if (localStorage.getItem(key)) state = checked(JSON.parse(localStorage.getItem(key)));
} catch {
  toast('未能读取行记，可以在设置中导入备份。');
}
function save() {
  try {
    localStorage.setItem(key, JSON.stringify(state));
  } catch {
    toast('浏览器存储不可用，请及时导出行记。');
  }
}
function toast(s) {
  clearTimeout(timer);
  $('#toast').textContent = s;
  $('#toast').classList.add('show');
  timer = setTimeout(() => $('#toast').classList.remove('show'), 3000);
}
function ping(good = true) {
  if (!state.sound) return;
  try {
    ctx ??= new AudioContext();
    ctx.resume();
    const osc = ctx.createOscillator(),
      v = ctx.createGain(),
      now = ctx.currentTime;
    osc.type = 'sine';
    osc.frequency.value = good ? 720 : 165;
    v.gain.setValueAtTime(0.08, now);
    v.gain.exponentialRampToValueAtTime(0.0001, now + 0.32);
    osc.connect(v).connect(ctx.destination);
    osc.start();
    osc.stop(now + 0.33);
  } catch {}
}
const chap = (id) => Math.floor((id - 1) / 8),
  names = ['壹', '贰', '叁', '肆'],
  current = () => atlas[state.id - 1];
const got = (i) => !!state.stars[i],
  count = (c) => atlas.filter((x) => chap(x.id) === c && got(x.id)).length;
const mainDone = (c) => range(c === 3 ? 7 : 8).every((i) => got(1 + 8 * c + i));
const positions = [
  [
    [12, 67],
    [23, 49],
    [34, 65],
    [46, 54],
    [40, 34],
    [55, 28],
    [65, 44],
    [83, 32],
  ],
  [
    [11, 62],
    [23, 70],
    [32, 50],
    [20, 31],
    [40, 27],
    [49, 44],
    [62, 35],
    [81, 25],
  ],
  [
    [11, 68],
    [26, 56],
    [16, 35],
    [33, 26],
    [45, 43],
    [55, 62],
    [63, 36],
    [83, 29],
  ],
  [
    [12, 69],
    [20, 47],
    [34, 62],
    [46, 46],
    [35, 29],
    [55, 25],
    [72, 36],
    [88, 25],
  ],
];
function render() {
  const a = current(),
    c = chap(a.id),
    pos = positions[c],
    panel = $('#mission');
  if ($('#back').dataset.n !== String(c)) {
    $('#back').style.backgroundImage = 'url(art/' + (c + 1) + '.png)';
    $('#back').dataset.n = c;
  }
  let d = 'M' + pos[0].join(' ');
  pos.slice(1).forEach(([x, y], i) => {
    const [u, v] = pos[i];
    d +=
      ' Q ' +
      ((u + x) / 2 + (i % 2 ? 2 : -2)) +
      ' ' +
      ((v + y) / 2 + (i % 2 ? 5 : -5)) +
      ' ' +
      x +
      ' ' +
      y;
  });
  $('#route').innerHTML =
    `<svg class="road" viewBox="0 0 100 100" preserveAspectRatio="none"><path d="${d}" class="under"/><path d="${d}"/></svg>` +
    pos
      .map(([x, y], i) => {
        let id = c * 8 + i + 1,
          active = id === a.id;
        return `<button aria-label="${pad(id)} ${atlas[id - 1].name}" data-act="select" data-v="${id}" class="node ${active ? 'active' : ''} ${got(id) ? 'done' : ''}" style="left:${x}%;top:${y}%"><b>${active ? icon('lantern') : got(id) ? icon('tick') : pad(id)}</b><span>${atlas[id - 1].name}</span></button>`;
      })
      .join('');
  panel.innerHTML = `<div class="kicker">${icon('pin')} ${chapters[c][0]}　/　${a.id === 32 ? '番外' : '第 ' + pad(a.id) + ' 关'} <em>${got(a.id) ? '✦'.repeat(state.stars[a.id]) : ''}</em></div>
  <h1>${a.name}</h1><p>${a.story}</p>
  <div class="actions"><button class="gold" data-act="play">${got(a.id) ? '再探此地' : '进入关卡'} ${icon('right')}</button><button data-act="lab" title="打开 C 工坊">${icon('code')} ${a.topic}</button></div>`;
  $('#chapters').innerHTML = chapters
    .map(
      ([name], i) =>
        `<button class="${i === c ? 'on' : ''}" data-act="chapter" data-v="${i}"><b>${names[i]}</b><span>${name}<small>${count(i)} / 8</small></span></button>`,
    )
    .join('');
}
function pick(id) {
  state.id = id;
  save();
  render();
}
function closeSheet() {
  if (mode === 'lab') {
    leaveLab();
    if (returnToPuzzle && session && session.i < session.steps.length) {
      returnToPuzzle = false;
      draw();
      return;
    }
  }
  sheet.close();
  mode = '';
  render();
}
function modal(type, html) {
  if (mode === 'lab' && type !== 'lab') leaveLab();
  mode = type;
  sheet.className = type;
  sheet.innerHTML =
    `<button class="close" data-act="close" aria-label="关闭">${icon('close')}</button>` + html;
  if (!sheet.open) sheet.showModal();
  sheet.scrollTop = 0;
}
function start(id = state.id, seed = 0) {
  pick(id);
  session = {
    id,
    seed,
    steps: puzzle(id, seed),
    i: 0,
    mistakes: 0,
    hints: 0,
    history: [],
    seen: new Set(),
  };
  draw();
}
function board(s) {
  if (s.view === 'graph') {
    let xy = [
        [30, 88],
        [116, 88],
        [210, 26],
        [210, 150],
        [304, 88],
        [390, 88],
        [479, 88],
      ],
      letter = (i) => 'ABCDEFG'[i],
      pos = (x) => xy[x.charCodeAt(0) - 65];
    return (
      '<svg class="graph" viewBox="0 0 510 176">' +
      s.edges
        .map((e) => {
          const [x, y] = pos(e[0]),
            [u, v] = pos(e[1]);
          return `<line x1="${x}" y1="${y}" x2="${u}" y2="${v}" class="${s.closed?.includes(e) ? 'cut' : ''}"/>`;
        })
        .join('') +
      xy
        .map(
          ([x, y], i) =>
            `<g transform="translate(${x} ${y})" class="${s.path?.at(-1) === letter(i) ? 'here' : s.boxes?.includes(letter(i)) && !(s.mask & (i === 2 ? 1 : 2)) ? 'box' : ''}"><circle r="20"/><text y="6">${letter(i)}</text></g>`,
        )
        .join('') +
      '</svg>'
    );
  }
  if (s.view === 'tree') {
    const points = [
      [50, 15],
      [26, 50],
      [74, 50],
      [14, 85],
      [38, 85],
      [62, 85],
      [86, 85],
    ];
    return (
      '<div class="tree"><svg viewBox="0 0 100 100" preserveAspectRatio="none">' +
      s.board
        .slice(1)
        .map((_, i) => {
          let [x, y] = points[i + 1],
            [u, v] = points[Math.floor(i / 2)];
          return `<line x1="${x}" y1="${y}" x2="${u}" y2="${v}"/>`;
        })
        .join('') +
      '</svg>' +
      s.board.map((x, i) => `<b style="left:${points[i][0]}%;top:${points[i][1]}%">${x}</b>`).join('') +
      '</div>'
    );
  }
  return (
    `<div class="board ${s.view}">` +
    s.board
      .map((x, i) => {
        let style = '',
          rad = (2 * Math.PI * i) / s.board.length;
        if (s.view === 'ring')
          style = 'left:' + (50 + 41 * Math.sin(rad)) + '%;top:' + (50 - 39 * Math.cos(rad)) + '%';
        if (s.view === 'bars') style = 'height:' + (25 + parseInt(x.at(-1)) * 13) + 'px';
        return `<b class="${x.includes('◆') ? 'marked' : ''}" style="${style}">${x}</b>`;
      })
      .join('') +
    '</div>'
  );
}
function draw() {
  const r = session,
    a = atlas[r.id - 1],
    s = r.steps[r.i];
  modal(
    'puzzle',
    `<div class="kicker">${pad(a.id)}　/　${a.topic}</div>
  <h2>${a.name} <small>${r.i + 1} / ${r.steps.length}</small></h2>
  <div class="meter"><i style="width:${(100 * r.i) / r.steps.length}%"></i></div>
  <div class="stage">${board(s)}</div>
  <div class="trail">${r.history.length ? '已选　' + r.history.join('　›　') : s.view === 'ring' ? '◆ 当前位置　·　顺时针为右' : s.view === 'graph' ? '红色虚线表示封路，金色表示未取的箱子' : '依次选择下方答案'}</div>
  <h3>${s.q}</h3><div class="options">${s.choices.map((x, j) => `<button data-act="answer" data-v="${j}" ${r.rejected?.has(j) ? 'disabled class="wrong"' : ''}>${x}</button>`).join('')}</div>
  <div class="feedback" aria-live="polite">${r.i ? r.steps[r.i - 1].why : ''}</div>
  <footer><button data-act="hint">${icon('leaf')} 提示</button><button data-act="restart">${icon('repeat')} 重来</button><button data-act="lab">${icon('code')} C 工坊</button></footer>`,
  );
}
function answer(i) {
  let r = session,
    s = r.steps[r.i],
    x = s.choices[i],
    ok = s.ok ? s.ok.includes(x) : x === s.answer;
  ping(ok);
  if (!ok) {
    r.mistakes++;
    $('.feedback').textContent = '再试一次。' + current().hint;
    r.rejected ??= new Set();
    r.rejected.add(i);
    const wrong = $('.options').children[i];
    wrong.disabled = true;
    wrong.classList.add('wrong');
    return;
  }
  if (s.branch) s.branch(x);
  r.history.push(x);
  r.i++;
  r.rejected = null;
  if (r.i < r.steps.length) return draw();
  let stars = r.mistakes === 0 && !r.hints ? 3 : r.mistakes <= 2 ? 2 : 1;
  const c = chap(r.id),
    was = mainDone(c);
  state.stars[r.id] = Math.max(state.stars[r.id] || 0, stars);
  save();
  render();
  let prize =
    !was && mainDone(c)
      ? '获得「' + chapters[c][2] + '」　' + chapters[c][3]
      : r.id === 32
        ? '信里只有一句话。「有些路，走第二次才能带人回家。」'
        : '你已点亮「' + current().name + '」。' + current().hint;
  modal(
    'result',
    `<div class="kicker">${chapters[c][0]}　·　${pad(r.id)}</div><div class="stars">${'✦'.repeat(stars)}<span>${'✦'.repeat(3 - stars)}</span></div><h2>${r.id === 31 && range(4).every(mainDone) ? '万舟归港' : '一灯已明'}</h2><p>${prize}</p><p class="sub">${r.i} 步　·　失误 ${r.mistakes} 次　·　提示 ${r.hints} 次</p>
  <div class="options"><button data-act="review">逐步复盘</button><button data-act="variant">变式再练</button><button data-act="lab">写 C 代码</button><button class="gold" data-act="next">${r.id === 32 ? '返回行记' : '下一关 →'}</button></div>`,
  );
}
function review() {
  const r = session;
  modal(
    'review',
    `<div class="kicker">推演回放　/　${current().cost}</div><h2>${current().name}</h2>` +
      r.steps
        .map(
          (s, i) => `<section><b>${i + 1}. ${s.q}</b><p>选中「${r.history[i]}」　${s.why}</p></section>`,
        )
        .join('') +
      `<button data-act="next" class="gold">继续行程 →</button>`,
  );
}
function book() {
  modal(
    'book',
    `<div class="kicker">游学手册　/　主线 ${atlas.slice(0, 31).filter((a) => got(a.id)).length} / 31　·　C 自测 ${Object.keys(state.code).length} / 46</div><h2>江湖行记</h2><p>随时选关。无失误且未用提示可得三星，行记保留最高星级。每卷点亮三灯后，可挑战守灯。</p>` +
      chapters
        .map(
          (
            c,
            k,
          ) => `<section><h3>${names[k]} · ${c[0]}　<small>${mainDone(k) ? '已获 ' + c[2] : '未集齐'} ${state.battles.includes(k) ? ' · 守灯成功' : ''}</small></h3>
  <p>${mainDone(k) ? c[3] : c[1]}</p><div class="grid">${atlas
    .slice(8 * k, 8 * k + 8)
    .map(
      (a) =>
        `<button data-act="start" data-v="${a.id}"><span>${pad(a.id)}　${a.name} ${state.code[a.id] ? '✓' : ''}</span><small>${got(a.id) ? '✦'.repeat(state.stars[a.id]) + ' ' : ''}${a.topic}</small></button>`,
    )
    .join('')}</div></section>`,
        )
        .join(''),
  );
}
function beginBattle() {
  const c = chap(state.id);
  if (count(c) < 3)
    return modal(
      'result',
      `<div class="kicker">${chapters[c][0]}　·　支线</div><h2>守灯之约</h2><p>潮兽入夜才来。点亮本卷任意三盏灯，便能上塔守夜。当前已点亮 ${count(c)} 盏。</p><button data-act="close" class="gold">返回地图</button>`,
    );
  battle = { c, hp: 40, mp: 9, enemy: 46 + 12 * c, turn: 0, log: '预知下一击，选择出招。', moves: [] };
  fight();
}
function fight(move) {
  const b = battle,
    attacks = [6, 10, 18, 5, 14],
    damage = () => attacks[b.turn % 5] + b.c;
  if (move === 'undo' && b.moves.length) Object.assign(b, b.moves.pop());
  else if (['strike', 'fire', 'guard'].includes(move)) {
    if (move === 'fire' && b.mp < 7) return;
    const { hp, mp, enemy, turn, log } = b;
    b.moves.push({ hp, mp, enemy, turn, log });
    const harm = move === 'fire' ? 23 : move === 'strike' ? 13 : 3;
    b.enemy = Math.max(0, b.enemy - harm);
    const hit = b.enemy && move !== 'guard' ? damage() : 0;
    b.hp = Math.max(0, b.hp - hit);
    b.mp = Math.min(35, b.mp + (move === 'fire' ? -7 : move === 'guard' ? 12 : 0));
    b.turn++;
    b.log = '本轮击退 ' + harm + ' 点黑潮，灯火损失 ' + hit + ' 点。';
    ping(b.hp > 0);
  }
  if (!b.enemy && !state.battles.includes(b.c)) {
    state.battles.push(b.c);
    save();
  }
  const bar = (s, n, m) =>
    `<p>${s}　${n} / ${m}</p><div class="meter"><i style="width:${(100 * n) / m}%"></i></div>`;
  modal(
    'battle',
    `<div class="kicker">${chapters[b.c][0]}　·　第 ${b.turn + 1} 轮</div><h2>${!b.enemy ? '守灯成功' : !b.hp ? '灯火熄灭' : '守灯之战'}</h2>${bar('黑潮', b.enemy, 46 + 12 * b.c)}${bar('灯火', b.hp, 40)}${bar('灵力', b.mp, 35)}<p>${b.log}</p>` +
      (b.hp && b.enemy
        ? `<h3>下一击将损失 ${damage()} 点灯火</h3><div class="options"><button data-act="strike">剑击 −13</button><button data-act="fire" ${b.mp < 7 ? 'disabled' : ''}>炎术 −23 · 耗灵 7</button><button data-act="guard">格挡 −3 · 免伤回灵 12</button></div>`
        : `<p>${!b.hp ? '试着在浪头最高时格挡。' : state.battles.length === 4 ? '四方灯塔同时亮起。你获得了「云津守夜人」称号。' : '这一夜，港口的灯没有熄灭。'}</p>`) +
      `<footer><button data-act="undo" ${!b.moves.length || !b.enemy ? 'disabled' : ''}>撤回一轮</button><button data-act="battle">重新挑战</button></footer>`,
  );
}
function download(name, text) {
  let a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([text], { type: 'text/plain;charset=utf-8' }));
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
function settings() {
  modal(
    'settings',
    `<div class="kicker">游学手册　/　偏好</div><h2>设置与存档</h2>
 <p>点击地图上的灯标选关，点「进入关卡」开始。四卷都能自由探索。第 32 关是番外。</p>
 <p>方向键选关　回车进入　K 行记　X 实验台　E 工坊　Esc 返回<br>闯关时可用数字键选答案，H 提示。</p>
 <section><h3>本机行记</h3><p>自动保存在当前浏览器。导出包含星级、守灯和自测记录。代码草稿请在工坊单独导出。</p>
 <div class="options"><button data-act="sound">操作音效 · ${state.sound ? '开' : '关'}</button><button data-act="export">导出行记</button><button data-act="import">导入行记</button><input type="file" accept=".json" hidden id="file"></div></section><button data-act="reset">重置行记</button>`,
  );
  $('#file').onchange = async (e) => {
    try {
      const file = e.target.files[0];
      if (!file) return;
      if (file.size > 50000) throw Error();
      const s = checked(JSON.parse(await file.text()));
      if (confirm('用导入的行记替换当前进度？')) {
        state = s;
        save();
        closeSheet();
      }
    } catch {
      alert('请使用本游戏导出的有效行记。');
    }
  };
}
const actions = {
  select: (n) => (state.id === n ? start() : pick(n)),
  chapter: (c) => pick(atlas.find((a) => chap(a.id) === c && !got(a.id))?.id || 8 * c + 1),
  play: () => start(),
  start: (n) => start(n),
  close: closeSheet,
  book,
  answer,
  review,
  battle: beginBattle,
  settings,
  hint: () => {
    let r = session;
    r.hints++;
    $('.feedback').textContent =
      current().hint +
      ' ' +
      (r.seen.has(r.i) ? '这一步选「' + r.steps[r.i].answer + '」。' : '再点一次查看本步答案。');
    r.seen.add(r.i);
  },
  restart: () => start(state.id, session.seed),
  variant: () => start(state.id, 1 + Math.floor(Math.random() * 100000)),
  next: () => (state.id === 32 ? book() : start(state.id + 1)),
  lab: () => openLab(),
  sound: () => {
    state.sound = !state.sound;
    save();
    ping();
    settings();
  },
  export: () => download('云津行记.json', JSON.stringify(state)),
  import: () => $('#file').click(),
  reset: () => {
    if (confirm('确定重置全部星级、守灯和自测记录？代码草稿将保留。')) {
      state = fresh();
      save();
      closeSheet();
    }
  },
};
for (const m of ['guard', 'fire', 'strike', 'undo']) actions[m] = () => fight(m);
document.addEventListener('click', (e) => {
  const b = e.target.closest('button[data-act]');
  if (!b || b.disabled) return;
  actions[b.dataset.act]?.(Number(b.dataset.v));
});
sheet.addEventListener('cancel', (e) => {
  e.preventDefault();
  closeSheet();
});
document.addEventListener('keydown', (e) => {
  if (e.isComposing || e.repeat) return;
  const k = e.key.toLowerCase();
  if (mode === 'lab') return labKey(e);
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  if (mode === 'puzzle') {
    if (k === 'h') actions.hint();
    if (/^[1-9]$/.test(k)) $('.options').children[+k - 1]?.click();
  }
  if (mode) return;
  if (k === 'enter' && e.target.tagName !== 'BUTTON') {
    e.preventDefault();
    start();
  }
  if (k === 'x') studio();
  if (k === 'k') book();
  if (k === 'e') openLab();
  if (k === 'arrowleft' || k === 'arrowright') {
    e.preventDefault();
    document.activeElement.blur();
    pick(((state.id + (k === 'arrowleft' ? 30 : 32)) % 32) + 1);
  }
});
$('#sparks').innerHTML = range(28)
  .map(
    (i) =>
      `<i style="left:${Math.random() * 100}%;top:${30 + 70 * Math.random()}%;animation-delay:-${i * 0.79}s"></i>`,
  )
  .join('');
render();
