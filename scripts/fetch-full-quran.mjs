// يبني المصحف الكامل من مصادر موثّقة دون أي كتابة يدوية:
//  - النص العثماني (مصحف المدينة) من Quran.com API v4
//  - التفسير الميسّر (مجمع الملك فهد) لكل آية
//  - بيانات السور الرسمية: المكي والمدني، وترتيب النزول، وعدد الآيات
// يكتب: public/data/quran/{n}.json (ملف لكل سورة يُحمَّل عند فتحها)
//        src/data/chapters.json (فهرس السور الـ114)
//
// الاستعمال: npm run fetch:full-quran
import { mkdir, writeFile } from 'node:fs/promises';

const API = 'https://api.quran.com/api/v4';
const MUYASSAR = 16;
const OUT_DIR = new URL('../public/data/quran/', import.meta.url);
const INDEX = new URL('../src/data/chapters.json', import.meta.url);

async function getJson(path) {
  for (let attempt = 1; ; attempt++) {
    const res = await fetch(`${API}${path}`);
    if (res.ok) return res.json();
    if (attempt === 3) throw new Error(`${path}: HTTP ${res.status}`);
    await new Promise(r => setTimeout(r, 1000 * attempt));
  }
}

async function allPages(path, key) {
  const items = [];
  for (let page = 1; ; page++) {
    const j = await getJson(`${path}${path.includes('?') ? '&' : '?'}per_page=50&page=${page}`);
    items.push(...j[key]);
    if (!j.pagination?.next_page) return items;
  }
}

// نص التفسير قد يحوي وسوماً بسيطة؛ يُحفظ نصاً صرفاً
const cleanText = s => (s || '').replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim();

const { chapters } = await getJson('/chapters?language=ar');
if (chapters.length !== 114) throw new Error(`Expected 114 chapters, got ${chapters.length}`);
await mkdir(OUT_DIR, { recursive: true });

const index = [];
for (const c of chapters) {
  const { verses } = await getJson(`/quran/verses/uthmani?chapter_number=${c.id}`);
  const tafsir = await allPages(`/tafsirs/${MUYASSAR}/by_chapter/${c.id}`, 'tafsirs');
  const byKey = Object.fromEntries(tafsir.map(t => [t.verse_key, cleanText(t.text)]));

  if (verses.length !== c.verses_count) throw new Error(`Surah ${c.id}: ${verses.length} verses, expected ${c.verses_count}`);
  const ayahs = verses.map(v => ({ t: v.text_uthmani.trim(), m: byKey[v.verse_key] ?? '' }));

  // الميسّر يفسّر أحياناً عدة آيات معاً؛ نطلب تفسير الآية منفردة فيعود النص
  // ومعه الآيات التي يغطيها، فنثبت لكل آية مجموعتها (g = [من، إلى])
  for (let i = 0; i < ayahs.length; i++) {
    if (ayahs[i].g) continue;
    const { tafsir: one } = await getJson(`/tafsirs/${MUYASSAR}/by_ayah/${c.id}:${i + 1}`);
    const nums = Object.keys(one.verses || {}).map(k => Number(k.split(':')[1])).filter(n => n >= 1 && n <= ayahs.length);
    if (nums.length <= 1) { if (!ayahs[i].m) ayahs[i].m = cleanText(one.text); continue; }
    // المصدر لا يسرد أكثر من 10 آيات في المجموعة، فنضمّ الآية المطلوبة إليها دائماً
    const from = Math.min(...nums, i + 1), to = Math.max(...nums, i + 1);
    for (let n = from; n <= to; n++) {
      ayahs[n - 1].m = cleanText(one.text);
      ayahs[n - 1].g = [from, to];
    }
  }
  const missing = ayahs.filter(a => !a.m).length;

  await writeFile(new URL(`${c.id}.json`, OUT_DIR), JSON.stringify({ number: c.id, ayahs }));
  index.push({
    number: c.id, name: c.name_arabic,
    type: c.revelation_place === 'makkah' ? 'مكية' : 'مدنية',
    order: c.revelation_order, verses: c.verses_count,
  });
  process.stdout.write(`${c.id}${missing ? `(${missing} without tafsir)` : ''} `);
}

await writeFile(INDEX, JSON.stringify(index, null, 1) + '\n');
console.log(`\nwrote ${index.length} surahs`);
