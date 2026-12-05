// يستورد عناقيد المتشابهات من تطبيق «معراج الإتقان» (mutashabihat-app)
// لسور هذا التطبيق فقط، ويحوّل HTML التلوين إلى مقاطع نصية صِرفة،
// فلا يُعرض أي HTML مستورد داخل التطبيق.
//
// الاستعمال: npm run import:mutashabihat [-- <path/to/mutashabihat-app/data/surahs.json>]
import { mkdir, readFile, writeFile } from 'node:fs/promises';

const SRC = process.argv[2] || new URL('../../mutashabihat-app/data/surahs.json', import.meta.url);
// ملف صغير لكل سورة يُحمَّل عند فتحها، فلا يدخل في حزمة التطبيق
const OUT_DIR = new URL('../public/data/mutashabihat/', import.meta.url);
const OURS = Array.from({ length: 114 }, (_, i) => i + 1); // المصحف كاملاً

const TYPE_LABELS = {
  ziyada: 'زيادة ونقص', fasila: 'اختلاف الفاصلة', kalima: 'إبدال كلمة', harf: 'إبدال حرف أو أداة',
  taqdim: 'تقديم وتأخير', tamathul: 'التكرار والتماثل التام', tafarrud: 'لفظ لا نظير له',
};

const decode = s => s.replace(/&nbsp;/g, ' ').replace(/&quot;/g, '"').replace(/&#39;/g, "'")
  .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
const stripTags = s => decode(s.replace(/<[^>]*>/g, ''));

// يحوّل '<span class="diff-token ...">نص</span> نص' إلى [{t, diff}]
function toSegments(html) {
  const segs = [];
  const re = /<span class="diff-token[^"]*">([\s\S]*?)<\/span>/g;
  let last = 0, m;
  while ((m = re.exec(html))) {
    if (m.index > last) segs.push({ t: stripTags(html.slice(last, m.index)), diff: false });
    segs.push({ t: stripTags(m[1]), diff: true });
    last = re.lastIndex;
  }
  if (last < html.length) segs.push({ t: stripTags(html.slice(last)), diff: false });
  return segs.filter(s => s.t);
}

// يحذف كلمات البسملة الأربع من أول المقاطع، مقارنةً بالحروف دون التشكيل
const BASMALA = ['بسم', 'الله', 'الرحمن', 'الرحيم'];
const letters = w => norm(w).replace(/[^ء-ي]/g, '');
// يُقصّ عدد الأحرف الذي تشغله البسملة فقط، ويبقى نص الآية بعدها كما هو حرفاً بحرف
const unmatchedBasmala = [];
function dropBasmala(segments, where) {
  const full = segments.map(s => s.t).join('');
  const m = full.match(/^\s*(\S+)\s+(\S+)\s+(\S+)\s+(\S+)\s*/);
  if (!m || !BASMALA.every((b, i) => letters(m[i + 1]) === b)) { unmatchedBasmala.push(where); return segments; }
  let cut = m[0].length;
  const out = [];
  for (const s of segments) {
    if (cut >= s.t.length) { cut -= s.t.length; continue; }
    out.push({ ...s, t: s.t.slice(cut) });
    cut = 0;
  }
  return out;
}

const data = JSON.parse(await readFile(SRC, 'utf8'));
const keys = Object.keys(data);
if (keys.length !== 114) throw new Error(`Expected 114 surahs in source, found ${keys.length}`);
// ترتيب المفاتيح هو ترتيب المصحف، والاسم يُستخرج من «سورة …»
// الأسماء في الآيات تختلف إملائياً أحياناً («يسٓ»، «سبإ»، مدّة مفكوكة) فتُطبَّع قبل المطابقة
const norm = s => s.normalize('NFC').replace(/^سورة\s+/, '').replace(/[ً-ٰٟۖ-ۭ]/g, '')
  .replace(/[آأإٱ]/g, 'ا').replace(/[ؤئ]/g, 'ء').replace(/ء$/, '');
const numberOf = {};
keys.forEach((k, i) => {
  const n = norm(data[k].name);
  if (numberOf[n]) throw new Error(`Surah names collide after normalising: "${data[k].name}" vs surah ${numberOf[n]}`);
  numberOf[n] = i + 1;
});

const clusters = {};
const byAyah = {};
for (const k of keys) {
  for (const c of data[k].clusters) {
    const verses = c.verses.map(v => {
      const surah = numberOf[norm(v.surah)];
      if (!surah) throw new Error(`Unknown surah name "${v.surah}" in cluster ${c.id}`);
      let segments = toSegments(v.html);
      // التطبيق المصدر يُلصق البسملة بأول آية من كل سورة؛ نحذفها لأنها ليست من الآية (عدا الفاتحة)
      if (Number(v.ayah) === 1 && surah !== 1 && surah !== 9) segments = dropBasmala(segments, `${c.id} ${surah}:1`);
      return { key: `${surah}:${v.ayah}`, surahName: v.surah, ayah: v.ayah, segments };
    });
    const mine = verses.filter(v => OURS.includes(Number(v.key.split(':')[0])));
    if (!mine.length || clusters[c.id]) continue;
    clusters[c.id] = {
      id: c.id,
      types: c.types.map(t => TYPE_LABELS[t] || t),
      verses,
      sources: (c.sources || []).map(s => ({
        book: s.bookName, author: s.author, vol: s.vol, page: s.page, excerpt: s.excerpt, verbatim: !!s.verbatim,
      })),
    };
    for (const v of mine) (byAyah[v.key] ||= []).push(c.id);
  }
}

await mkdir(OUT_DIR, { recursive: true });
for (const surah of OURS) {
  const ayahKeys = Object.keys(byAyah).filter(k => k.startsWith(`${surah}:`));
  const ids = [...new Set(ayahKeys.flatMap(k => byAyah[k]))];
  const own = { byAyah: Object.fromEntries(ayahKeys.map(k => [k, byAyah[k]])), clusters: Object.fromEntries(ids.map(id => [id, clusters[id]])) };
  await writeFile(new URL(`${surah}.json`, OUT_DIR), JSON.stringify(own));
}
console.log(`clusters: ${Object.keys(clusters).length}, ayahs linked: ${Object.keys(byAyah).length}`);
if (unmatchedBasmala.length) console.warn(`basmala not found at start of ${unmatchedBasmala.length} first ayahs (left unchanged):`, unmatchedBasmala.slice(0, 10));
