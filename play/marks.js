// Finds where a highlight belongs. It's saved as [paragraph, from, to] with its words, and an article can be cleaned up later, so the
// words decide. If they aren't where they were, this looks for them, nearest paragraph first, with spaces ignored because those get mended.
// When the words are gone it gives paragraph -1: nothing is painted, and the note stays in the margin and the backpack.
export function settle(paras, { at, text }) {
  if (!text || paras[at[0]]?.slice(at[1], at[2]) === text) return at;
  const want = text.replace(/\s/g, ''), found = [];
  if (want) paras.forEach((t, p) => {
    const spots = Array.from({ length: t.length }, (_, i) => i).filter(i => !/\s/.test(t[i]));
    const bare = t.replace(/\s/g, '');
    for (let i = bare.indexOf(want); i >= 0; i = bare.indexOf(want, i + 1)) found.push([p, spots[i], spots[i + want.length - 1] + 1]);
  });
  const far = ([p, from]) => Math.abs(p - at[0]) * 1e6 + Math.abs(from - at[1]);
  return found.sort((a, b) => far(a) - far(b))[0] || [-1, 0, 0];
}
