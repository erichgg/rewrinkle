// A phone or tablet has no mouse or keys to point at, so the words say tap there. style.css hides the key hints by asking the same thing.
export const touch = !!globalThis.matchMedia?.('(hover: none) and (pointer: coarse)')?.matches;
const say = (pc, phone) => touch ? phone : pc;
export const W = { Press: say('Press', 'Tap'), press: say('press', 'tap'), Click: say('Click', 'Tap'), click: say('click', 'tap') };
// The Controls line on a game's first page: the keys or the mouse on a PC, and just tapping on a phone.
export const controls = pc => say(pc, /Typing|then enter/.test(pc) ? 'Tap and type' : 'Tap');
