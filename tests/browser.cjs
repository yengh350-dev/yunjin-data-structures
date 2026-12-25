const { chromium } = require('playwright'),
  assert = require('node:assert');
(async () => {
  const browser = await chromium.launch({ channel: 'chrome' });
  try {
    const p = await browser.newPage({ viewport: { width: 1360, height: 800 } }),
      errors = [];
    p.setDefaultTimeout(4500);
    const url = 'http://127.0.0.1:25241/';
    const output = require('node:fs').mkdtempSync(
      require('node:path').join(require('node:os').tmpdir(), 'yunjin-ui-'),
    );
    console.log(output);
    const snap = async (name) => p.screenshot({ path: output + '/' + name + '.jpg', quality: 89 });
    p.on('pageerror', (e) => {
      console.log('PAGE ERROR', e);
      errors.push(e.message);
    });
    const click = (act, n) =>
      p
        .locator('[data-act="' + act + '"]' + (n == null ? '' : '[data-v="' + n + '"]'))
        .first()
        .click();
    const close = () => p.keyboard.press('Escape');
    await p.goto(url);
    await snap('map');
    await click('play');
    await snap('play');
    await click('hint');
    await click('answer', 3);
    await p.locator('dialog [data-act=lab]').click();
    await p.waitForSelector('#code');
    await close();
    assert.equal(await p.evaluate(() => session.i), 1);
    await close();
    await click('studio');
    await click('operate', 1);
    await click('revert');
    await click('studioTab', 1);
    await click('operate', 2);
    await snap('tree');
    await click('operate', 8);
    await click('operate', 3);
    assert((await p.locator('.out').innerText()).startsWith('对称'));
    await click('studioTab', 2);
    await p.fill('#num', '-120');
    await click('operate', 0);
    assert((await p.locator('.out').innerText()).includes('-21'));
    await click('studioTab', 4);
    await click('operate', 1);
    assert.deepStrictEqual(await p.evaluate(() => bench.a), [2, 3, 3, 5, 7, 9]);
    await close();
    await click('lab');
    await p.waitForSelector('#code');
    await p.selectOption('#lessons', '40');
    await p.waitForFunction(() => lab?.id === 40);
    await click('source');
    await click('run');
    await p.waitForFunction(() => document.querySelector('#log').textContent.includes('✓'));
    await snap('lab');
    await click('source');
    await p.fill('#code', 'bad C');
    await click('run');
    await p.waitForFunction(() => document.querySelector('#log').textContent.includes('编译失败'));
    await close();
    await click('lab');
    await p.selectOption('#lessons', '40');
    await p.waitForFunction(() => lab?.id === 40);
    assert.equal(await p.inputValue('#code'), 'bad C');
    await p.fill('#code', await p.evaluate(() => lab.reference));
    await click('run');
    await p.waitForFunction(() => state.code[40] === true);
    await close();
    console.log('编程工坊与实验台 OK');
    await click('play');
    for (let id = 1; id <= 32; id++) {
      if (id === 20) await snap('graph');
      await p.evaluate((n) => {
        if (session.id !== n) throw Error('关号不符');
        let count = 0;
        while (mode === 'puzzle' && count++ < 30) {
          const s = session.steps[session.i];
          const i = s.choices.indexOf(s.ok ? s.ok.at(-1) : s.answer);
          document.querySelectorAll('.options button')[i].click();
        }
        if (mode !== 'result' || state.stars[n] !== 3) throw Error('卡关 ' + n);
      }, id);
      if (id === 1) {
        await click('review');
        await snap('review');
      }
      if (id !== 32) await click('next');
    }
    await close();
    await p.reload();
    await click('book');
    await snap('book');
    await close();
    assert.equal(await p.evaluate(() => Object.keys(state.stars).length), 32);
    for (let c = 0; c < 4; c++) {
      await click('chapter', c);
      await click('battle');
      await p.evaluate(() => {
        for (let i = 0; i < 10 && battle.enemy; i++) {
          const choice = battle.mp >= 7 ? 'fire' : 'guard';
          document.querySelector('[data-act=' + choice + ']').click();
        }
        if (battle.enemy) throw Error('守灯失败');
      });
      await close();
    }
    console.log('32 关与 4 场守灯 OK');
    const m = await browser.newPage({ viewport: { width: 390, height: 844 } });
    await m.goto(url);
    await m.screenshot({ path: output + '/mobile.jpg', quality: 90 });
    assert.equal(await m.evaluate(() => document.body.scrollWidth), 390);
    assert(!errors.length);
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
