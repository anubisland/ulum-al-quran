// يجلب النص العثماني الموثّق من Quran.com API v4 ويحفظه محلياً،
// حتى لا يُكتب أي حرف من القرآن يدوياً في ملفات البيانات.
import { writeFile } from 'node:fs/promises';

const API = 'https://api.quran.com/api/v4/quran/verses/uthmani';
const SURAHS = [1, 49, 93, 96, 103, 108, 109, 110, 111, 112, 113, 114];
// آيات من سور أخرى تُستعمل في طبقة المتشابهات اللفظية
const REFS = ['56:74', '53:42', '2:239', '4:94', '9:97', '2:96', '37:182', '95:6', '15:98', '3:7', '2:281', '8:66', '29:43', '2:17', '74:1', '73:4', '12:3', '12:111', '15:92'];

async function get(query) {
  const res = await fetch(`${API}?${query}`);
  if (!res.ok) throw new Error(`${query}: HTTP ${res.status}`);
  return (await res.json()).verses;
}

const surahs = {};
for (const n of SURAHS) surahs[n] = (await get(`chapter_number=${n}`)).map(v => v.text_uthmani.trim());

const refs = {};
for (const key of REFS) refs[key] = (await get(`verse_key=${key}`))[0].text_uthmani.trim();

await writeFile(new URL('../src/data/quran-text.json', import.meta.url),
  JSON.stringify({ surahs, refs }, null, 1));
console.log('surahs:', Object.keys(surahs).join(','), '| refs:', Object.keys(refs).length);
