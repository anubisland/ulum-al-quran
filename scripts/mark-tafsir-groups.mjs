// الميسّر قد يشرح آيات متتالية بنص واحد دون أن يصرّح المصدر بالمجموعة، وقد يكرره
// المصدر بفرق حرف (مثل «وإنهم/إنهم»)؛ فنعدّ الآيات المتتالية المتطابقة نصاً أو
// المتشابهة بنسبة 97% فأكثر مجموعةً واحدة ونثبت مداها (g)، دون تغيير نص أي آية،
// حتى يرى القارئ أن التفسير يشملها معاً.
// الاستعمال: npm run mark:tafsir-groups (بعد fetch:full-quran)
import { readFileSync, writeFileSync } from 'node:fs';

const SAME_PASSAGE = 0.97;
// نسبة التشابه بمسافة التحرير (Levenshtein)
function similarity(a, b) {
  if (a === b) return 1;
  if (Math.abs(a.length - b.length) > 40) return 0;
  let prev = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    for (let j = 1; j <= b.length; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    prev = cur;
  }
  return 1 - prev[b.length] / Math.max(a.length, b.length);
}

let groups = 0;
for (let n = 1; n <= 114; n++) {
  const path = new URL(`../public/data/quran/${n}.json`, import.meta.url);
  const d = JSON.parse(readFileSync(path, 'utf8'));
  let changed = false;
  for (let i = 0; i < d.ayahs.length;) {
    let j = i;
    while (j + 1 < d.ayahs.length && similarity(d.ayahs[j + 1].m, d.ayahs[j].m) >= SAME_PASSAGE) j++;
    if (j > i) {
      const g = [i + 1, j + 1];
      for (let k = i; k <= j; k++) {
        if (JSON.stringify(d.ayahs[k].g) !== JSON.stringify(g)) { d.ayahs[k].g = g; changed = true; }
      }
      groups++;
    }
    i = j + 1;
  }
  if (changed) writeFileSync(path, JSON.stringify(d));
}
console.log(`tafsir groups: ${groups}`);
