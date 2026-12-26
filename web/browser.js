// The website's half of what the Windows program does. Scores stay in this browser, sources open in a new tab, and nothing's sent anywhere.
const LISTS = { session: 'sessions', learn: 'learn', test: 'tests', feedback: 'feedback' }, NAMED = ['items', 'settings', 'kept'];
const done = ask => new Promise((yes, no) => { ask.onsuccess = () => yes(ask.result); ask.onerror = () => no(ask.error); });
// If the browser's database won't open, the next save or read tries again, so one bad moment doesn't lock saving out until a reload.
let opened;
const open = () => opened ||= new Promise((yes, no) => {
  const ask = indexedDB.open('rewrinkle', 1);
  ask.onupgradeneeded = () => { ask.result.createObjectStore('happened', { autoIncrement: true }); ask.result.createObjectStore('named'); };
  ask.onsuccess = () => yes(ask.result); ask.onerror = () => no(ask.error);
}).catch(error => { opened = null; throw error; });

async function state() {
  const all = { sessions: [], learn: [], tests: [], feedback: [], items: {}, kept: {}, settings: { workout: 5, sound: true, relaxed: false } };
  const tx = (await open()).transaction(['happened', 'named']), named = tx.objectStore('named');
  const [rows, keys, values] = await Promise.all([done(tx.objectStore('happened').getAll()), done(named.getAllKeys()), done(named.getAll())]);
  for (const { list, body } of rows) all[list].push(body);
  keys.forEach(([list, name], i) => { all[list][name] = values[i]; });
  return all;
}

// One change is one transaction, so it's all saved or none of it is.
async function patch(change) {
  const tx = (await open()).transaction(['happened', 'named'], 'readwrite'), happened = tx.objectStore('happened'), named = tx.objectStore('named');
  const over = new Promise((yes, no) => { tx.oncomplete = yes; tx.onabort = () => no(tx.error || new Error('This browser wouldn\'t save it')); });
  over.catch(() => {});
  const drop = test => new Promise((yes, no) => { const ask = happened.openCursor(); ask.onerror = () => no(ask.error); ask.onsuccess = () => { const at = ask.result; if (!at) return yes(); if (test(at.value)) at.delete(); at.continue(); }; });
  try {
    if (change.reset) { await drop(r => r.list !== 'feedback'); named.delete(IDBKeyRange.bound(['items'], ['items', []])); }
    for (const [one, list] of Object.entries(LISTS)) for (const body of [change[one] ?? []].flat()) happened.add({ list, body });
    if (change.dropFeedback) await drop(r => r.list === 'feedback' && r.body.t === change.dropFeedback);
    for (const list of NAMED) for (const [name, body] of Object.entries(change[list] || {})) body === null ? named.delete([list, name]) : named.put(body, [list, name]);
  } catch (error) { try { tx.abort(); } catch { /* it already stopped */ } throw error; }
  await over;
  // Asks the browser not to clear scores when the disk fills up. Firefox would show a question, so it's left alone there.
  if (change.session && !/Firefox/.test(navigator.userAgent)) navigator.storage?.persist?.();
}

const learn = async () => (await fetch('learn.json')).json();
export const call = (name, body) => ({ state, patch, learn, open: ({ url }) => { window.open(url, '_blank', 'noopener,noreferrer'); } })[name](body);
if ('serviceWorker' in navigator) navigator.serviceWorker.register('offline.js').catch(() => {});
