'use strict';
const extras = [
  '单链表插入',
  '单链表删除',
  '原地反转',
  '检测环入口',
  '有序链合并',
  '搜索树插入',
  '搜索树删除',
  '树的镜像',
  '两树互为镜像',
  '四种遍历',
  '树高与平衡',
  '整数镜像',
  '回文数',
  '顺序表插入',
];
const courses = atlas.map((a) => a.name).concat(extras);
let labRequest = 0,
  returnToPuzzle = false;
const draftKey = (m) => 'yunjin-source-v1-' + m;
function stash() {
  if (!lab || lab.referenceMode || !$('#code')) return;
  lab.draft = $('#code').value;
  try {
    localStorage.setItem(draftKey(lab.module), lab.draft);
    $('#saved').textContent = '草稿已存于此浏览器';
  } catch {
    $('#saved').textContent = '存储失败，请立即导出';
  }
}
function leaveLab() {
  labRequest++;
  stash();
  lab = null;
}
function labKey(e) {
  if (e.ctrlKey || e.metaKey) {
    if (e.key === 'Enter') {
      e.preventDefault();
      actions.run();
    }
    if (e.key.toLowerCase() === 's') {
      e.preventDefault();
      stash();
    }
  }
}
async function openLab(id = state.id) {
  if (mode === 'lab') leaveLab();
  else returnToPuzzle = mode === 'puzzle';
  const ticket = ++labRequest;
  modal('lab', '<p>正在读取 C 文件…</p>');
  if (location.protocol === 'file:') {
    modal(
      'settings',
      '<h2>C 编程工坊</h2><p>当前是离线浏览模式。双击项目中的「运行游戏.command」以启用 46 道练习的编辑、参考代码和编译测试。也可以直接浏览各模块的 .c 文件。</p><button data-act="studio">打开可视化实验台</button>',
    );
    return;
  }
  try {
    const response = await fetch('/source/' + id);
    if (!response.ok) throw Error();
    const data = await response.json();
    if (ticket !== labRequest) return;
    let draft;
    try {
      draft = localStorage.getItem(draftKey(data.module));
    } catch {}
    lab = { ...data, id, draft: draft ?? data.template, referenceMode: false };
    drawLab();
  } catch {
    if (ticket === labRequest)
      modal(
        'settings',
        '<h2>无法读取练习</h2><p>请从「运行游戏.command」启动后，在新打开的网页中操作。</p>',
      );
  }
}
function drawLab() {
  let a = lab,
    id = a.id,
    ref = a.referenceMode;
  modal(
    'lab',
    `<div class="kicker">C 工坊　/　${a.module}.c</div>
 <div class="toolbar"><select aria-label="切换练习" id="lessons">${courses.map((s, i) => `<option value="${i + 1}" ${i + 1 === id ? 'selected' : ''}>${state.code[i + 1] ? '✓ ' : ''}${pad(i + 1)}　${s}</option>`).join('')}</select>
 <button data-act="source">${ref ? '回到草稿' : '参考实现'}</button><button data-act="download">导出 .c</button><button class="gold" data-act="run">▶　${ref ? '验证参考' : '编译测试'}</button></div>
 <div class="work"><aside><h3>${a.name}</h3><p>${id < 33 ? atlas[id - 1].hint + '　' + atlas[id - 1].cost : '按头文件的声明实现函数，注意空指针与边界。'}</p>
 <p>同模块共用一份代码，按题独立测试。⌘ Enter 运行，⌘ S 保存。只运行你信任的 C 代码。</p>
 ${[4, 8].includes(id) ? '<p>本题为手写练习，禁止粘贴或拖入。' + (id === 8 ? '本题编辑区禁止复制。' : '') + '</p>' : ''}
 <details open><summary>接口与题目要求</summary><pre id="header"></pre></details></aside>
 <div class="edit"><div class="buffer"><pre id="nums"></pre><textarea aria-label="C 源代码" spellcheck="false" autocorrect="off" autocapitalize="off" wrap="off" id="code" ${ref ? 'readonly' : ''}></textarea></div>
 <div class="status"><span id="saved">${ref ? '参考实现 · 只读 · 不计入自测' : '练习草稿 · 自动保存'}</span><button data-act="restore" ${ref ? 'disabled' : ''}>恢复本模块模板</button></div>
 <pre id="log" aria-live="polite">测试输出将显示在这里。</pre></div></div>`,
  );
  const input = $('#code');
  input.value = ref ? a.reference : a.draft;
  const header = $('#header');
  header.textContent = a.header;
  const marker = new RegExp('\\b' + a.name + '\\s*\\(');
  const line = (str) => str.split('\n').findIndex((x) => marker.test(x));
  const number = () => {
    $('#nums').textContent = range(input.value.split('\n').length)
      .map((i) => i + 1)
      .join('\n');
    $('#nums').scrollTop = input.scrollTop;
  };
  number();
  input.onscroll = () => ($('#nums').scrollTop = input.scrollTop);
  input.oninput = () => {
    number();
    stash();
    $('#log').textContent = '代码已修改，请重新测试。';
  };
  if (id === 4 || id === 8)
    input.onpaste = input.ondrop = (e) => {
      e.preventDefault();
      $('#saved').textContent = '请手动输入本题代码';
    };
  if (id === 8) input.oncopy = input.oncut = (e) => e.preventDefault();
  input.onkeydown = (e) => {
    if (ref || e.isComposing || e.ctrlKey || e.metaKey || e.altKey) return;
    let s = input.selectionStart,
      t = input.selectionEnd;
    if ((e.key === 'Tab' && !e.shiftKey) || e.key === 'Enter') {
      e.preventDefault();
      let last = input.value.slice(0, s).split('\n').pop();
      const prefix = last.match(/^\s*/)[0];
      const insert = e.key === 'Tab' ? '    ' : '\n' + prefix + (/\{\s*$/.test(last) ? '    ' : '');
      input.setRangeText(insert, s, t, 'end');
      input.oninput();
    }
  };
  $('#lessons').onchange = (e) => openLab(Number(e.target.value));
  requestAnimationFrame(() => {
    if (lab !== a || !input.isConnected) return;
    input.scrollTop = Math.max(0, line(input.value) - 3) * 23;
    const num = a.header.indexOf(a.name + '('),
      start = a.header.lastIndexOf('/*', num);
    if (start >= 0) {
      const before = a.header.slice(0, start);
      header.innerHTML =
        esc(before) +
        '<mark>' +
        esc(a.header.slice(start, a.header.indexOf(';', num) + 1)) +
        '</mark>' +
        esc(a.header.slice(a.header.indexOf(';', num) + 1));
      const mark = header.querySelector('mark'),
        side = $('.work aside');
      side.scrollTop = 0;
      if (mark.offsetTop > side.clientHeight - 65) side.scrollTop = mark.offsetTop - 80;
    }
  });
}
Object.assign(actions, {
  source() {
    if (!lab || lab.busy) return;
    stash();
    lab.referenceMode = !lab.referenceMode;
    drawLab();
  },
  download() {
    download(lab.module + '.c', $('#code').value);
  },
  restore() {
    if (lab.referenceMode || !confirm('恢复本模块所有题目的初始草稿？如需保留，请先导出。')) return;
    $('#code').value = lab.template;
    $('#code').oninput();
    drawLab();
  },
  async run() {
    const a = lab;
    if (!a || a.busy) return;
    stash();
    a.busy = true;
    const code = $('#code').value,
      log = $('#log'),
      btn = $('[data-act="run"]');
    btn.disabled = true;
    log.textContent = '正在编译第 ' + pad(a.id) + ' 题…';
    try {
      const response = await fetch('/check', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Yunjin': a.token },
        body: JSON.stringify({ id: a.id, code }),
      });
      const result = await response.json();
      if (a !== lab) return;
      if (code !== $('#code').value) {
        log.textContent = '代码在测试时发生变化，请重新运行。';
        return;
      }
      log.textContent =
        (result.ok ? '✓ 通过' : '未通过') + '　' + (result.log || '本地服务已更新，请重新打开工坊。');
      log.style.color = result.ok ? '#a9e6bc' : '#ffbca0';
      if (result.ok && !a.referenceMode) {
        state.code[a.id] = true;
        save();
        $('#saved').textContent = '✓ 本题自测通过';
      }
    } catch {
      log.textContent = '连接中断。请导出草稿，检查本地服务是否运行。';
    } finally {
      a.busy = false;
      btn.disabled = false;
    }
  },
});
