// طبقة الوصول إلى البيانات: تجمع النص الموثّق مع الطبقات العلمية.
// لاحقاً يمكن استبدالها بـ Firestore أو Quran.com API دون تغيير الواجهات.
import text from './quran-text.json';
import surahs from './surahs.json';
import lessonsData from './lessons.json';
import quizzes from './quizzes.json';
import timeline from './timeline.json';
import chapters from './chapters.json';

export { surahs, quizzes, timeline, chapters };
export const { pillars, lessons } = lessonsData;

export const getSurah = n => surahs.find(s => s.number === Number(n));

export const getChapter = n => chapters.find(c => c.number === Number(n));

// السور ذات الطبقات المراجَعة متاحة فوراً (للرئيسية والبحث). نص الآية مضمَّن هنا لبعض السور فقط؛
// فإن لم يوجد أُعيدت الآيات ذات الطبقات بلا نص (text = '') بدل التوقف، والنص الكامل يُحمَّل مع loadSurah
export function ayahsOf(surah) {
  const own = text.surahs[surah.number];
  if (own) return own.map((t, i) => ({ n: i + 1, key: `${surah.number}:${i + 1}`, text: t, layers: surah.layers[i + 1] || {} }));
  return Object.entries(surah.layers).map(([n, layers]) => ({ n: Number(n), key: `${surah.number}:${n}`, text: '', layers }));
}

async function fetchJson(path) {
  const res = await fetch(path);
  if (!res.ok) throw new Error(`${path}: HTTP ${res.status}`);
  return res.json();
}

const surahCache = new Map();

// تحميل سورة كاملة من المصحف: النص الموثّق + التفسير الميسّر + المتشابهات
// المستوردة، ثم تُدمج الطبقات المراجَعة (الغريب، السبب، اللطيفة) إن وُجدت
export function loadSurah(n) {
  n = Number(n);
  if (!surahCache.has(n)) {
    const promise = Promise.all([
      fetchJson(`./data/quran/${n}.json`),
      fetchJson(`./data/mutashabihat/${n}.json`),
    ]).then(([quran, mut]) => {
      const meta = getChapter(n);
      const curated = getSurah(n);
      const ayahs = quran.ayahs.map((a, i) => {
        const key = `${n}:${i + 1}`;
        const clusters = (mut.byAyah[key] || []).map(id => mut.clusters[id]);
        const tafsir = a.m ? { text: a.m, range: a.g } : null;
        return { n: i + 1, key, text: a.t, layers: { ...(curated?.layers[i + 1] || {}), tafsir, ...(clusters.length ? { clusters } : {}) } };
      });
      return { ...meta, ...(curated || {}), curated: Boolean(curated), ayahs };
    });
    // عند الفشل لا نُبقي الوعد المرفوض في الذاكرة حتى تنجح المحاولة التالية
    promise.catch(() => surahCache.delete(n));
    surahCache.set(n, promise);
  }
  return surahCache.get(n);
}

// للوصول إلى العنقود كاملاً في تطبيق المتشابهات
export const MIRAJ_URL = 'https://anubisland.github.io/mutashabihat-app/v2/';

const SURAH_NAMES = { 2: 'البقرة', 3: 'آل عمران', 4: 'النساء', 8: 'الأنفال', 9: 'التوبة', 12: 'يوسف', 15: 'الحجر', 29: 'العنكبوت', 37: 'الصافات', 53: 'النجم', 56: 'الواقعة', 73: 'المزمل', 74: 'المدثر', 95: 'التين' };

export function verse(key) {
  const [s, a] = key.split(':').map(Number);
  const own = text.surahs[s]?.[a - 1];
  return { key, text: own ?? text.refs[key], surahName: getChapter(s)?.name ?? SURAH_NAMES[s] ?? `سورة ${s}`, ayah: a };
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
