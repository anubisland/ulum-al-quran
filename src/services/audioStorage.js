// إدارة ملفات الصوت: روابط محلية/GitHub Pages + التخزين المحلي عبر Cache API للاستماع بدون إنترنت
export const AUDIO_CACHE_NAME = 'ulum-audio-v1';

export const isOfflineStorageSupported =
  typeof window !== 'undefined' && 'caches' in window;

export function getAudioUrl(lessonId) {
  const base =
    typeof window !== 'undefined'
      ? new URL('./', window.location.origin + window.location.pathname).href
      : './';
  return new URL(`audio/${lessonId}.mp3`, base).href;
}

function extractLessonIdFromUrl(urlStr) {
  try {
    const pathname = new URL(urlStr).pathname;
    const match = pathname.match(/\/audio\/([^/]+)\.mp3$/);
    return match ? match[1] : null;
  } catch {
    return null;
  }
}

export async function listDownloadedLessonIds() {
  if (!isOfflineStorageSupported) return new Set();
  try {
    const cache = await caches.open(AUDIO_CACHE_NAME);
    const keys = await cache.keys();
    const ids = new Set();
    for (const req of keys) {
      const id = extractLessonIdFromUrl(req.url);
      if (id) ids.add(id);
    }
    return ids;
  } catch {
    return new Set();
  }
}

export async function getDownloadedSizeBytes() {
  if (!isOfflineStorageSupported) return 0;
  try {
    const cache = await caches.open(AUDIO_CACHE_NAME);
    const keys = await cache.keys();
    let total = 0;
    for (const req of keys) {
      const res = await cache.match(req);
      if (!res) continue;
      const len = Number(res.headers.get('content-length'));
      if (Number.isFinite(len) && len > 0) {
        total += len;
      } else {
        const blob = await res.clone().blob();
        total += blob.size;
      }
    }
    return total;
  } catch {
    return 0;
  }
}

export async function getPlayableAudioSrc(lessonId) {
  const url = getAudioUrl(lessonId);
  if (isOfflineStorageSupported) {
    try {
      const cache = await caches.open(AUDIO_CACHE_NAME);
      const cached = await cache.match(url);
      if (cached) {
        const blob = await cached.blob();
        if (blob.size > 1000) {
          return { src: URL.createObjectURL(blob), isObjectUrl: true, isLocal: true };
        }
      }
    } catch {
      // fall back to network URL
    }
  }
  return { src: url, isObjectUrl: false, isLocal: false };
}

export async function downloadLessonAudio(lessonId) {
  if (!isOfflineStorageSupported) return false;
  const url = getAudioUrl(lessonId);
  try {
    const cache = await caches.open(AUDIO_CACHE_NAME);
    const existing = await cache.match(url);
    if (existing) return true;
    const res = await fetch(url);
    if (!res.ok) return false;
    const ct = res.headers.get('content-type') || '';
    if (ct.includes('text/html')) return false;
    await cache.put(url, res);
    return true;
  } catch {
    return false;
  }
}

export async function deleteAllDownloadedAudio() {
  if (!isOfflineStorageSupported) return;
  try {
    await caches.delete(AUDIO_CACHE_NAME);
  } catch {
    // ignore
  }
}

export function formatBytes(bytes) {
  if (!bytes || bytes <= 0) return '0 م.ب';
  const mb = bytes / (1024 * 1024);
  if (mb < 1) return `${Math.max(1, Math.round(bytes / 1024))} ك.ب`;
  return `${mb.toFixed(1)} م.ب`;
}
