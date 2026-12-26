// Plays games in a headless browser through real keys and clicks, on a throwaway save.
// node test/play.mjs OUT_DIR PORT PART...   PART is a skill, game ids joined by commas, or "paths" (pause, settings, reset).
// Set LOOK=light for the light colors.
// Set SIZE=390x844 for a phone.
// Set TAP=1 to answer by touch, with no keyboard except for typing words and numbers.
// Set SITE=folder to play the website version from a folder made by site.mjs, instead of the Windows program.
// Set SPEED=1 to play at the real pace instead of six times faster.
// Set LEVEL=n to start every game at that level, with its rules not seen yet. 20 has the fullest screens.
// Parts are independent: each gets its own server, save, and page, and they run side by side in one browser.
import { spawn } from 'node:child_process';
import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert';
import { serve } from './lib/serve.mjs';
const [, , out, firstPort, ...parts] = process.argv, speed = +process.env.SPEED || 6;
const { GAMES, rulesAt } = await import('../web/games.js');
const level = +process.env.LEVEL || 0, [W, H] = (process.env.SIZE || '1240x640').split('x').map(Number), site = process.env.SITE, tapping = !!process.env.TAP;
const browser = await chromium.launch({ channel: 'chrome' });
const problems = [];
async function run(part, port) {
const data = path.join(out, 'data-' + port);
fs.rmSync(data, { recursive: true, force: true }); fs.mkdirSync(data, { recursive: true });
const seeded = Object.keys(GAMES).flatMap((g, k) => [40, 33, 20, 12, 5, 1, 0].filter((_, i) => (i + k) % 3).map((d, i) => ({ g, t: Date.now() - d * 864e5 - 6e4, from: 1 + i, to: 2 + i * 1.3 + k % 4, right: 8, n: 10, ms: 900 + k * 130 }))).sort((a, b) => a.t - b.t);
const hard = level && Object.keys(GAMES).map(g => ({ g, t: Date.now() - 1e9, from: 1, to: level, right: 1, n: 1, ms: 1 }));
if (hard) fs.writeFileSync(path.join(data, 'progress.json'), JSON.stringify({ sessions: hard, items: {}, settings: { workout: 5, sound: true, relaxed: false } }));
else if (part === 'paths') fs.writeFileSync(path.join(data, 'progress.json'), JSON.stringify({ sessions: seeded, items: {}, settings: { workout: 5, sound: true, relaxed: false } }));
const base = `http://127.0.0.1:${port}/` + (site ? 'rewrinkle/play/' : ''), server = site ? await serve(site, +port, '/rewrinkle/') : spawn(new URL('../app/target/release/rewrinkle.exe', import.meta.url).pathname.slice(1), ['--serve', port, data], { windowsHide: true, stdio: 'inherit' });
try {
  for (let i = 0; !site && !(await fetch(`http://127.0.0.1:${port}/api/state`).then(r => r.ok, () => false)); i++) { if (i > 100) throw new Error('the server never started'); await new Promise(r => setTimeout(r, 200)); }
  const page = await browser.newPage({ viewport: { width: W, height: H }, colorScheme: process.env.LOOK || 'dark', hasTouch: tapping, isMobile: tapping });
  const press = async k => tapping ? page.tap(`[data-press="${k}"]`) : page.keyboard.press(k);
  page.on('pageerror', e => problems.push('page: ' + e.message)); page.on('console', m => m.type() === 'error' && problems.push('console: ' + m.text()));
  const shot = n => page.screenshot({ path: path.join(out, n + '.png') });
  const fits = async n => { const o = await page.evaluate(() => { const b = document.querySelector('.stagebox'); return { x: document.documentElement.scrollWidth - innerWidth, y: b ? Math.max(b.scrollHeight - b.clientHeight, document.documentElement.scrollHeight - innerHeight) : 0 }; }); if (o.x > 0 || o.y > 0) problems.push(`${n} overflows ${JSON.stringify(o)}`); };
  await page.goto(`${base}?test&speed=${speed}`); await page.waitForSelector('.home');
  if (site && (hard || part === 'paths')) { await page.evaluate(s => window.__call('patch', { session: s }), hard || seeded); await page.reload(); await page.waitForSelector('.home'); }
  if (part === 'memory') { await page.waitForSelector('.nine .sub'); await shot('home-new'); await fits('home'); }
  await page.click('[data-go=games]:visible'); await page.waitForSelector('.tile');
  const ids = part === 'paths' ? [] : Object.keys(GAMES).filter(g => GAMES[g].skill === part || part.split(',').includes(g));
  for (const id of ids) {
    await page.click(`.tile[data-game=${id}]`); await page.waitForSelector('.card'); await shot('intro-' + id); if (W > 800 && await page.evaluate(() => document.documentElement.scrollHeight - innerHeight) > 0) problems.push(id + ' intro scrolls');
    assert.equal(!!(await page.$('.news')), level > 0 && rulesAt(id, level).length > 0, id + ' new rule notice');
    if (tapping) await page.tap('#start'); else await page.keyboard.press('Enter');
    let last = 0, n = 0; const t0 = Date.now();
    while (!(await page.$('.results'))) {
      if (Date.now() - t0 > (speed < 6 ? 420000 : 170000)) { problems.push(id + ' never finished'); break; }
      const e = await page.evaluate(() => window.__expect);
      if (!e || e.id === last) { await page.waitForTimeout(15); continue; }
      last = e.id; n++;
      if (!rulesAt(id, level || 1).length && await page.$('.cue.alt')) problems.push(id + ' changed its rule partway through');
      if (n <= 3 || (e.clicks?.[0] === '#next')) { await shot(`${id}-${e.clicks?.[0] === '#next' ? 'wrong' : n}`); await fits(id); }
      const miss = n % 5 === 0 && !e.sure;
      if (e.key) await press(miss ? e.wrong : e.key);
      else if (e.type !== undefined) { await page.keyboard.type(miss ? '1' : e.type); await page.keyboard.press('Enter'); }
      else if (e.each) { for (const w of e.each) { await page.keyboard.type(w); await page.keyboard.press('Enter'); } }
      else if (e.presses) for (const k of e.presses) await press(k);
      else if (e.moves) for (const [a, o, b] of e.moves) { if (!(await page.$(`.num.on[data-v="${a}"]`))) { if (await page.$('.num.on')) await page.click('.num.on'); await page.click(`.num[data-v="${a}"]`); } await page.click(`[data-o="${o}"]`); await page.click(`.num:not(.on)[data-v="${b}"]`); }
      else if (e.clicks) for (const s of e.clicks) await page.click(s);
      else if (e.match) await press(' ');
      if (n === 1 && GAMES[id].practice) { if (!(await page.$('.coach'))) problems.push(id + ' skipped its practice'); }
    }
    await shot(`${id}-results`);
    const s = (await page.evaluate(() => window.__call('state'))).sessions.at(-1);
    console.log(id.padEnd(8), JSON.stringify(s), `${Math.round((Date.now() - t0) / 1000)}s`);
    if (s?.g !== id || s.right / s.n < 0.6) problems.push(`${id} scored correct answers wrong`);
    await page.click('#done');
  }
  if (part === 'paths') {
    // The awkward paths: pause, resume, leave, wrong keys while paused, settings, reset.
    await page.click('.tile[data-game=ink]'); await page.click('#start'); await page.waitForFunction(() => window.__expect?.key);
    await page.keyboard.press('Escape'); await shot('paused'); const before = await page.textContent('#lv');
    await page.keyboard.press('1'); await page.waitForTimeout(1200); assert.equal(await page.textContent('#lv'), before); assert.equal(await page.$$eval('.ticks .wrong,.ticks .right', x => x.length), 0);
    await page.click('[data-do=resume]'); await page.waitForTimeout(100); await page.keyboard.press('Escape'); await page.click('[data-do=restart]'); await page.waitForFunction(() => window.__expect?.key);
    await page.keyboard.press('Escape'); await page.click('[data-do=leave]'); await page.waitForSelector('.gpage'); await page.waitForTimeout(500);
    const get = () => page.evaluate(() => window.__call('state')); assert.equal((await get()).sessions.length, seeded.length, 'leaving must not save');
    await shot('home-done'); await page.click('.tile[data-game=signs]'); await page.waitForSelector('.card'); await shot('intro-chart'); await page.click('#back');
    await page.click('.tile[data-game=errands]'); await page.click('#fb'); await page.click('[data-do=save]'); assert.match(await page.textContent('.told'), /first/); await page.click('[data-i="0"]'); assert.equal(await page.textContent('.told'), ''); await page.fill('textarea', 'the <b>counting</b> part'); await shot('feedback'); await page.click('[data-do=save]'); await page.click('[data-do=ok]'); await page.waitForSelector('.notes'); await shot('feedback-saved');
    const [f] = (await get()).feedback; assert.deepEqual([f.g, f.reasons, f.note], ['errands', ['I didn\'t get it'], 'the <b>counting</b> part']); assert((await page.textContent('.notes')).includes('<b>counting'));
    await page.click('#start'); await page.waitForFunction(() => window.__expect?.clicks); await page.keyboard.press('Escape'); await shot('paused-how'); await page.click('[data-do=feedback]'); await page.keyboard.press('Escape'); await page.click('[data-do=leave]'); await page.waitForSelector('.gpage');
    await page.click('.tile[data-game=errands]'); await page.click('[data-drop]'); await page.waitForFunction(() => !document.querySelector('.notes')); assert.equal((await get()).feedback.length, 0);
    for (const g of Object.keys(GAMES)) { await page.click('[data-go=games]'); await page.click(`.tile[data-game=${g}]`); const over = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight); if (over > 0) problems.push(`${g} intro scrolls ${over}px`); }
    await page.click('[data-go=home]'); await page.click('[data-go=settings]'); await shot('settings'); await page.click('[data-key=workout][data-value="3"]'); await page.waitForFunction(() => document.querySelectorAll('.stage').length === 3); assert.equal((await get()).settings.workout, 3);
    await page.click('[data-key=workout][data-value="5"]'); await page.waitForFunction(() => document.querySelectorAll('.stage').length === 5); await page.keyboard.press('Escape');
    await page.click('[data-go=progress]'); await shot('progress'); await fits('progress'); await page.click('[data-sort=level]'); await page.hover('[data-sort=change]'); await shot('progress-sorted');
    await page.click('[data-week="1"]'); assert.match(await page.textContent('.recap h2'), /Last week/); await page.click('[data-go=awards]'); await page.waitForSelector('.shelf li'); assert.equal((await page.$$('.shelf li')).length, 20); await shot('awards');
    await page.click('[data-go=progress]'); await page.waitForSelector('.recap'); await page.click('.recap [data-game]'); await page.waitForSelector('#start'); await page.click('[data-go=progress]');
    await page.setViewportSize({ width: 2560, height: 1440 }); await shot('progress-big'); await page.click('[data-go=awards]'); await shot('awards-big'); await page.click('[data-go=home]'); await shot('home-big');
    await page.click('[data-go=settings]'); await page.click('[data-do=reset]'); await shot('reset'); await page.click('[data-do=yes]'); await page.waitForFunction(() => document.querySelector('.five h2')?.textContent.includes('Today')); await page.click('#start'); await page.waitForSelector('.how'); await shot('workout-first'); assert.equal((await get()).sessions.length, 0);
    if (!site) assert(fs.readdirSync(path.join(data, 'copies')).some(f => f.includes('before-reset')));
  }
} catch (e) { problems.push(part + ': ' + e.stack); } finally { server.kill(); fs.rmSync(data, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); }
}
await Promise.all(parts.map((p, i) => run(p, String(+firstPort + i))));
await browser.close();
console.log(problems.length ? 'PROBLEMS\n' + problems.join('\n') : parts.join(', ') + ': all good');
process.exit(problems.length ? 1 : 0);
