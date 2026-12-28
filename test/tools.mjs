// Checks the calculator, the way a typed line is set, in the calculator and on the sketch pad.   node test/tools.mjs
import assert from 'node:assert';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
// The page parts need a page, so they get the smallest one that will do.
const el = { addEventListener() {}, dataset: {}, hasAttribute: () => false };
Object.assign(globalThis, { document: { addEventListener() {}, getElementById: () => el, documentElement: el }, location: { search: '' }, matchMedia: () => ({ matches: false, addEventListener() {} }), addEventListener() {} });
const { work, show, set } = await import('../web/calc.js');
const near = (a, b) => assert(Math.abs(a - b) < 1e-9, `${a} is not ${b}`);

for (const [line, want] of [['1+2×3', 7], ['2^3^2', 512], ['-3^2', -9], ['(-3)^2', 9], ['100×0.81^(9÷6)', 72.9], ['2(3+4)', 14], ['3/4/2', .375], ['√9+1', 4], ['√(16)', 4], ['2√9', 6], ['20%×50', 10], ['sin(30°)', .5], ['cos(π)', -1], ['1,250,000/2', 625000], ['5!', 120], ['4^-1', .25], ['6÷2(1+2)', 9], ['10−4−3', 3], ['ln(e)', 1], ['log 1000', 3], ['abs(-4)', 4], ['2π', 2 * Math.PI], ['.5+.5', 1]]) near(work(line), want);
near(work('3x+2y', { x: 2, y: 5 }), 16); near(work('xy', { x: 2, y: 5 }), 10);
for (const half of ['', '3+', '(', '3x', '4..', '2)', 'hello', '3 = 3']) assert.throws(() => work(half), undefined, `"${half}" should wait, not answer`);
assert.equal(show(1 / 3), '0.3333333333'); assert.equal(show(-2), '−2'); assert.equal(show(1 / 0), 'No answer'); assert.equal(show(.1 + .2), '0.3');

const has = (line, ...parts) => { const m = set(line); parts.forEach(p => assert(m.includes(p), `${line}: no ${p} in ${m}`)); const open = (m.match(/<[a-z]+/g) || []).length, shut = (m.match(/<\/|\/>/g) || []).length; assert.equal(open, shut, `${line} isn't closed: ${m}`); return m; };
has('3/4', '<mfrac><mrow><mn>3</mn></mrow><mrow><mn>4</mn></mrow></mfrac>'); has('(x+1)/(2x)', '<mfrac>'); assert(!has('(x+1)/2', '<mfrac>').includes('<mo>(</mo>'), 'a fraction drops the brackets it no longer needs');
has('x^2', '<msup>'); has('x^-2', '<msup>', '−'); has('sqrt(x^2+1)', '<msqrt>', '<msup>'); has('x <= 5', '≤'); has('so x is small', '<mtext>so</mtext>', '<mi>x</mi>', '<mtext>is</mtext>'); has('2xy', '<mi>x</mi><mi>y</mi>'); has('sqrt', '<msqrt>'); has('3/', '<mfrac>'); has('((', '<mo>(</mo>'); has('<script>alert(1)</script>'); assert(!set('<img src=x>').includes('<img')); has('and/or', '<mtext>and</mtext><mo>/</mo>');
console.log('all good');

// Start from an old save, with no new page records. Use the throwaway server
// owned by screens.mjs, never the desktop database.
export async function checkPack(p, out) {
  p.setDefaultTimeout(6000);
  const a = JSON.parse(fs.readFileSync(new URL('../web/learn/articles/europa.json',import.meta.url)));
  const q = a.questions[0], text = a.body[0].text[0], t = Date.now();
  const old = { sessions:[], learn:[], tests:[], items:{}, kept:{
    'article-europa':{ type:'article',in:a.id,t },
    'mark-old':{ type:'mark',in:a.id,text,at:[0,0,text.length],note:'Check the ice thickness.',t },
    ['question-'+q.id]:{ type:'question',ask:q.ask,answer:q.options[q.answer],why:q.why,t },
    'pad-old':{ type:'pad',name:'Practice',from:'old',t:t-1,page:[{k:'oval',c:[6,5],r:[3,2]}, {k:'text',x:1,y:1,v:'3/4'}] }
  }};
  const click = s => p.locator(s).first().click(), tool = k => click('[data-tool='+k+']');
  const use = k => click('[data-use='+k+']');
  const open = async () => { await click('[data-pack]'); await p.waitForSelector('.pack-book'); };
  const saved = async () => {
    await p.waitForFunction(() => !localStorage.getItem('rewrinkle.backpack.pending'));
    return p.evaluate(async () => (await window.__call('state')).kept);
  };
  const restore = value => p.evaluate(v => window.__restore(JSON.stringify(v)),value);
  const field = p.locator('.pack-sheet .editing :is(input,textarea)');
  const enter = async v => { await field.fill(v); await field.press('Escape'); };
  const name = p.locator('.pack-head input');
  const drag = async (x,y,dx,dy) => {
    await p.mouse.move(x,y); await p.mouse.down(); await p.mouse.move(x+dx,y+dy,{steps:8}); await p.mouse.up();
  };
  const count = k => p.locator('.pack-sheet .pack-'+k).count();
  const undo = () => tool('undo'), redo = () => tool('redo');
  await open(); assert(await p.isVisible('.pack-empty')); assert(await p.isVisible('.pack-tray')); assert.deepStrictEqual(await saved(),{});
  await restore(old); await open(); assert.deepStrictEqual(await saved(),old.kept);
  assert.equal(await p.locator('[data-page]').count(),2);
  assert((await p.innerText('.pack-mark')).includes(old.kept['mark-old'].note));
  assert((await p.innerText('.pack-question')).includes(q.ask));
  await click('.pack-question'); assert((await p.innerText('.pack-why')).includes(q.why)); await click('.pack-question');
  await click('.pack-mark'); await enter('A revised note'); await undo(); await redo();
  assert.equal((await saved())['mark-old'].note,'A revised note');
  await click('[data-read]'); await p.waitForSelector('.reader mark'); await open();
  await click('[data-quiz]'); await p.waitForSelector('.player .quiz');
  assert((await p.innerText('.player')).includes(q.ask));
  await p.reload(); await open();
  await click('[data-page=pad-old]'); await p.waitForSelector('.paper-area ellipse');
  assert(await p.isVisible('.pack-text mfrac')); assert(!await p.isVisible('[data-quiz]'));
  await click('[data-new]'); await name.fill('Geometry');
  const id = await p.getAttribute('[data-page][aria-current]','data-page');
  const area = await p.locator('.paper-area').boundingBox();
  for (const [k,v,other] of [['text','sqrt(9)','3/4'],['sum','4+5','12/2'],['graph','y = x^2','y = x+1'],['tick','Find a photo','Label it'],['pic','Surface','Ice']]) {
    if (k === 'text') await p.mouse.click(area.x+100,area.y+70);
    else if (k === 'tick') await click('[data-tick]');
    else if (k === 'pic') { await tool(k); await click('[data-photo]'); }
    else await tool(k);
    await enter(v); assert.equal(await count(k),1);
    await undo(); assert.equal(await count(k),0); await redo();
    const piece = p.locator('.pack-sheet .pack-'+k);
    await piece.click({position:{x:Math.min(40,(await piece.boundingBox()).width-2),y:8}}); await enter(other);
    await undo(); assert((await piece.textContent()).includes(v) || k === 'text' || k === 'graph' && await piece.locator('msup').count());
    await redo();
    if (k === 'sum') assert.equal(await piece.locator('output').innerText(),'= 6');
    if (k === 'graph') assert((await piece.locator('.fn').getAttribute('d')).includes('L'));
    if (k === 'tick') { await click('[data-check]'); assert.equal(await p.getAttribute('[data-check]','aria-pressed'),'true'); await undo(); await redo(); }
    const b = await piece.boundingBox();
    await drag(b.x+8,b.y+8,40,28);
    assert(Math.abs((await piece.boundingBox()).x-b.x-40)<2,k+' did not move');
    await undo(); assert(Math.abs((await piece.boundingBox()).x-b.x)<2); await redo();
    await use('erase'); await piece.click(); assert.equal(await count(k),0);
    await undo(); assert.equal(await count(k),1); await redo(); assert.equal(await count(k),0); await undo();
    await use('type');
  }
  for (const [i,k] of ['pen','line'].entries()) {
    const x=area.x+280,y=area.y+80+75*i;
    await use(k); await click('[data-ink="'+i+'"]'); await drag(x,y,90,30);
    const strokes = p.locator('.pack-strokes g');
    assert.equal(await strokes.count(),i+1); await undo(); assert.equal(await strokes.count(),i); await redo();
    await use('type'); await drag(x+45,y+15,20,15);
    assert(Math.abs((await strokes.last().boundingBox()).x-x-20)<2);
    await undo(); await redo();
    await p.mouse.click(x+65,y+30); await click('[data-ink="3"]');
    assert((await strokes.last().getAttribute('stroke')).includes('pack-3')); await undo(); await redo();
    await use('erase'); await p.mouse.click(x+65,y+30); assert.equal(await strokes.count(),i);
    await undo(); await redo(); await undo();
  }
  await tool('pic');
  await p.locator('.dialog input[type=file]').setInputFiles(path.resolve('web/learn/img/art-europa.jpg'));
  await enter('Device picture');
  const stored = await saved();
  assert.equal(stored[id].page.length,8); assert(stored[id].page.at(-1).src.startsWith('data:image/webp;'));
  await p.reload(); await open(); assert.deepStrictEqual(await saved(),stored);
  assert.equal(await count('pic'),2);
  const download = p.waitForEvent('download'); await p.evaluate(() => window.__backup());
  const file = await download, backup = JSON.parse(fs.readFileSync(await file.path())); await file.delete();
  assert.deepStrictEqual(backup.kept,stored);
  await click('[data-remove]'); await click('[data-do=yes]'); await p.waitForSelector('[data-page="'+id+'"]',{state:'detached'});
  await restore(backup); await open(); assert.deepStrictEqual(await saved(),stored);
  await click('[data-page="'+id+'"]');
  await p.route('**/api/patch',r=>r.fulfill({status:200,body:'invalid response'}));
  await name.fill('Recover this'); await p.waitForSelector('.pack-status:text("Not saved")');
  await click('[data-go=home]:visible'); assert(await p.isVisible('.pack-sheet'));
  await p.unroute('**/api/patch'); await p.reload(); await open();
  assert.equal((await saved())[id].name,'Recover this');
  await name.fill('Last change'); await click('[data-go=home]:visible'); await p.waitForSelector('.nine .sub');
  assert.equal((await saved())[id].name,'Last change');
  console.log('Old saves, article and quiz, page tools, recovery and backup passed');

  await open(); await click('[data-page=book-article-europa]');
  await tool('sum'); await enter('3122 ÷ 2');
  await tool('graph'); await enter('y = x^2 / 6');
  await click('[data-tick]'); await enter('Look up the radius');
  await click('[data-check]'); await click('[data-tick]'); await enter('How thick is the ice?');
  await use('pen'); await saved();
  const desktop = p;
  const phone = await desktop.context().browser().newPage({ viewport:{width:390,height:844}, hasTouch:true });
  phone.setDefaultTimeout(5000);
  await phone.goto(desktop.url()); await phone.tap('[data-pack]');
  await phone.tap('[data-page=book-article-europa]'); await phone.tap('[data-use=pen]');
  for (const [width,height] of [[390,844],[768,1024],[1240,640],[1600,900],[2560,1440]]) {
    p = width < 800 ? phone : desktop;
    await p.setViewportSize({width,height});
    const search = p.locator('.pack-index input');
    await search.fill('revised note'); assert.equal(await p.locator('[data-page]').count(),1);
    await search.fill('Device picture'); assert.equal(await p.locator('[data-page]').count(),1);
    await search.fill('');
    for (const theme of ['light','dark']) {
      await p.evaluate(t => document.documentElement.dataset.theme = t,theme);
      await p.mouse.move(1,1); await search.blur(); await p.waitForTimeout(180);
      await p.screenshot({path:path.join(out,'pack-'+width+'-'+theme+'.png')});
      for (const b of await p.locator('.pack-tray button').all()) {
        const box=await b.boundingBox();
        assert(box.x>=0 && box.x+box.width<=width+1 && box.y+box.height<=height && box.width>=28 && box.height>=28, width+' '+await b.getAttribute('aria-label')+' '+JSON.stringify(box));
      }
    }
  }
  await phone.close();
  console.log('Backpack screen checks passed');
}
