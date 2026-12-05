import { plain } from '../data/index.js';

// مقارنة كلمة بكلمة (LCS) بعد تجريد التشكيل، لإبراز موضع الاختلاف
// بين آيتين متشابهتين. تُرجع لكل آية قائمة {word, same}.
export function wordDiff(a, b) {
  const A = a.split(/\s+/).filter(w => !/^[ۖۚۗۛ۞]$/.test(w));
  const B = b.split(/\s+/).filter(w => !/^[ۖۚۗۛ۞]$/.test(w));
  const pa = A.map(plain), pb = B.map(plain);
  const L = Array.from({ length: A.length + 1 }, () => new Array(B.length + 1).fill(0));
  for (let i = A.length - 1; i >= 0; i--)
    for (let j = B.length - 1; j >= 0; j--)
      L[i][j] = pa[i] === pb[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
  const sameA = new Set(), sameB = new Set();
  for (let i = 0, j = 0; i < A.length && j < B.length;) {
    if (pa[i] === pb[j]) { sameA.add(i++); sameB.add(j++); }
    else if (L[i + 1][j] >= L[i][j + 1]) i++;
    else j++;
  }
  return {
    a: A.map((word, i) => ({ word, same: sameA.has(i) })),
    b: B.map((word, j) => ({ word, same: sameB.has(j) })),
  };
}
