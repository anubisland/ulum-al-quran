// طبقة الوصول إلى البيانات: تجمع النص الموثّق مع الطبقات العلمية.
// لاحقاً يمكن استبدالها بـ Firestore أو Quran.com API دون تغيير الواجهات.
import text from './quran-text.json';
import surahs from './surahs.json';
import lessonsData from './lessons.json';
import quizzes from './quizzes.json';
import timeline from './timeline.json';

export { surahs, quizzes, timeline };
export const { pillars, lessons } = lessonsData;

export const getSurah = n => surahs.find(s => s.number === Number(n));

export function ayahsOf(surah) {
  return text.surahs[surah.number].map((t, i) => ({
    n: i + 1, key: `${surah.number}:${i + 1}`, text: t, layers: surah.layers[i + 1] || {},
  }));
}

const SURAH_NAMES = { 2: 'البقرة', 4: 'النساء', 9: 'التوبة', 53: 'النجم', 56: 'الواقعة' };

export function verse(key) {
  const [s, a] = key.split(':').map(Number);
  const own = text.surahs[s]?.[a - 1];
  return { key, text: own ?? text.refs[key], surahName: getSurah(s)?.name ?? SURAH_NAMES[s] ?? `سورة ${s}`, ayah: a };
}

const TASHKEEL = /[ؐ-ًؚ-ٰٟۖ-ۭـ]/g;
export const plain = s => s.replace(TASHKEEL, '').replace(/[ٱأإآ]/g, 'ا').replace(/ى/g, 'ي');

// بحث ذكي: يتجاهل التشكيل ويبحث في النص والغريب وأسباب النزول والدروس
export function search(q) {
  const needle = plain(q.trim());
  if (needle.length < 2) return [];
  const hits = [];
  for (const s of surahs) {
    for (const a of ayahsOf(s)) {
      const l = a.layers;
      const fields = [a.text, ...(l.gharib || []).map(g => g.word + ' ' + g.meaning), l.sabab?.text, l.balagha].filter(Boolean);
      if (fields.some(f => plain(f).includes(needle))) hits.push({ kind: 'ayah', surah: s, ayah: a });
    }
  }
  for (const l of lessons) {
    if (plain(l.title + JSON.stringify(l.cards)).includes(needle)) hits.push({ kind: 'lesson', lesson: l });
  }
  return hits.slice(0, 30);
}
