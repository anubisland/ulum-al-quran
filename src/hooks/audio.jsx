// مشغّل الصوت العالمي: يدعم التشغيل المتواصل (درس / ركن / المنهج)، Media Session، والتنزيل بدون إنترنت
import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { lessons, pillars } from '../data/index.js';
import {
  deleteAllDownloadedAudio,
  downloadLessonAudio,
  getDownloadedSizeBytes,
  getPlayableAudioSrc,
  isOfflineStorageSupported,
  listDownloadedLessonIds,
} from '../services/audioStorage.js';

const LAST_AUDIO_KEY = 'ulum_last_audio_v1';
const RATES = [0.75, 0.85, 1, 1.15, 1.25, 1.5];

const ALL_LESSON_IDS = lessons.map((l) => l.id);

function getLesson(id) {
  return lessons.find((l) => l.id === id) || null;
}

function getPillar(id) {
  return pillars.find((p) => p.id === id) || null;
}

function getLessonsOfPillar(pillarId) {
  return lessons.filter((l) => l.pillar === pillarId).map((l) => l.id);
}

const AudioContext = createContext(null);

export function AudioProvider({ children }) {
  const [queue, setQueue] = useState([]);
  const [queueIndex, setQueueIndex] = useState(-1);
  const [queueLabel, setQueueLabel] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [positionMs, setPositionMs] = useState(0);
  const [durationMs, setDurationMs] = useState(0);
  const [rate, setRate] = useState(1);
  const [autoAdvance, setAutoAdvance] = useState(true);
  const [error, setError] = useState(null);
  const [lastAudio, setLastAudio] = useState(() => {
    try {
      const raw = localStorage.getItem(LAST_AUDIO_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      return parsed?.lessonId && getLesson(parsed.lessonId) ? parsed : null;
    } catch {
      return null;
    }
  });
  const [downloadedIds, setDownloadedIds] = useState(() => new Set());
  const [downloadedBytes, setDownloadedBytes] = useState(0);
  const [downloading, setDownloading] = useState(null);

  const audioRef = useRef(null);
  const objectUrlRef = useRef(null);
  const loadSeqRef = useRef(0);
  const queueRef = useRef([]);
  const queueIndexRef = useRef(-1);
  const autoAdvanceRef = useRef(true);
  const rateRef = useRef(1);
  const lastSavedAtRef = useRef(0);
  const cancelDownloadRef = useRef(false);

  queueRef.current = queue;
  queueIndexRef.current = queueIndex;
  autoAdvanceRef.current = autoAdvance;
  rateRef.current = rate;

  const currentLessonId =
    queueIndex >= 0 && queueIndex < queue.length ? queue[queueIndex] : null;

  const persistLastAudio = useCallback((lessonId, posMs, force = false) => {
    const now = Date.now();
    if (!force && now - lastSavedAtRef.current < 5000) return;
    lastSavedAtRef.current = now;
    const state = { lessonId, positionMs: Math.max(0, Math.floor(posMs)) };
    setLastAudio(state);
    try {
      localStorage.setItem(LAST_AUDIO_KEY, JSON.stringify(state));
    } catch {
      // ignore storage errors
    }
  }, []);

  const refreshDownloads = useCallback(async () => {
    if (!isOfflineStorageSupported) return;
    const [ids, bytes] = await Promise.all([
      listDownloadedLessonIds(),
      getDownloadedSizeBytes(),
    ]);
    setDownloadedIds(ids);
    setDownloadedBytes(bytes);
  }, []);

  const revokeObjectUrl = useCallback(() => {
    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current);
      objectUrlRef.current = null;
    }
  }, []);

  const unloadCurrent = useCallback(() => {
    const el = audioRef.current;
    if (el) {
      el.pause();
      el.removeAttribute('src');
      el.load();
    }
    revokeObjectUrl();
  }, [revokeObjectUrl]);

  // إنشاء عنصر الصوت مرة واحدة
  useEffect(() => {
    const el = new Audio();
    el.preload = 'metadata';
    audioRef.current = el;
    refreshDownloads();
    return () => {
      el.pause();
      el.removeAttribute('src');
      revokeObjectUrl();
    };
  }, [refreshDownloads, revokeObjectUrl]);

  const loadAtIndexRef = useRef(null);

  const loadAtIndex = useCallback(
    async (idx, explicitQueue, startPositionMs = 0) => {
      const q = explicitQueue ?? queueRef.current;
      if (idx < 0 || idx >= q.length) return;
      const lessonId = q[idx];
      const seq = ++loadSeqRef.current;
      const el = audioRef.current;
      if (!el) return;

      setError(null);
      setIsLoading(true);
      setIsPlaying(false);
      setQueueIndex(idx);
      setPositionMs(startPositionMs);
      setDurationMs(0);

      unloadCurrent();

      try {
        const { src, isObjectUrl } = await getPlayableAudioSrc(lessonId);
        if (seq !== loadSeqRef.current) {
          if (isObjectUrl) URL.revokeObjectURL(src);
          return;
        }
        if (isObjectUrl) objectUrlRef.current = src;

        el.src = src;
        el.playbackRate = rateRef.current;

        const onLoadedMetadata = () => {
          if (seq !== loadSeqRef.current) return;
          const dur = Number.isFinite(el.duration) ? el.duration * 1000 : 0;
          setDurationMs(dur);
          if (startPositionMs > 0 && dur > 0) {
            el.currentTime = Math.min(startPositionMs / 1000, Math.max(0, el.duration - 1));
          }
        };

        const onTimeUpdate = () => {
          if (seq !== loadSeqRef.current) return;
          const pos = el.currentTime * 1000;
          const dur = Number.isFinite(el.duration) ? el.duration * 1000 : 0;
          setPositionMs(pos);
          if (dur > 0) setDurationMs(dur);
          persistLastAudio(lessonId, pos, false);
        };

        const onPlay = () => {
          if (seq !== loadSeqRef.current) return;
          setIsPlaying(true);
          setIsLoading(false);
        };

        const onPause = () => {
          if (seq !== loadSeqRef.current) return;
          setIsPlaying(false);
          persistLastAudio(lessonId, el.currentTime * 1000, true);
        };

        const onWaiting = () => {
          if (seq !== loadSeqRef.current) return;
          setIsLoading(true);
        };

        const onCanPlay = () => {
          if (seq !== loadSeqRef.current) return;
          setIsLoading(false);
        };

        const onEnded = () => {
          if (seq !== loadSeqRef.current) return;
          setIsPlaying(false);
          const nextIdx = queueIndexRef.current + 1;
          if (autoAdvanceRef.current && nextIdx < queueRef.current.length) {
            loadAtIndexRef.current?.(nextIdx);
          }
        };

        const onError = () => {
          if (seq !== loadSeqRef.current) return;
          setIsLoading(false);
          setIsPlaying(false);
          setError('تعذّر تحميل الصوت؛ تأكد من الاتصال بالإنترنت أو نزّل الدرس أولاً.');
        };

        el.onloadedmetadata = onLoadedMetadata;
        el.ontimeupdate = onTimeUpdate;
        el.onplay = onPlay;
        el.onpause = onPause;
        el.onwaiting = onWaiting;
        el.oncanplay = onCanPlay;
        el.onended = onEnded;
        el.onerror = onError;

        await el.play();
        if (seq !== loadSeqRef.current) return;
        persistLastAudio(lessonId, startPositionMs, true);
      } catch {
        if (seq !== loadSeqRef.current) return;
        setIsLoading(false);
        setIsPlaying(false);
        setError('تعذّر تشغيل الصوت؛ اضغط زر التشغيل للمحاولة مرة أخرى.');
      }
    },
    [persistLastAudio, unloadCurrent]
  );

  loadAtIndexRef.current = loadAtIndex;

  const playLesson = useCallback(
    async (lessonId, queueIds, label, startPositionMs = 0) => {
      const q = queueIds && queueIds.length > 0 ? queueIds : ALL_LESSON_IDS;
      const idx = Math.max(0, q.indexOf(lessonId));
      setQueue(q);
      setQueueLabel(label ?? null);
      queueRef.current = q;
      await loadAtIndex(idx, q, startPositionMs);
    },
    [loadAtIndex]
  );

  const playPillar = useCallback(
    async (pillarId, startLessonId) => {
      const pillar = getPillar(pillarId);
      const ids = getLessonsOfPillar(pillarId);
      if (ids.length === 0) return;
      const start = startLessonId && ids.includes(startLessonId) ? startLessonId : ids[0];
      await playLesson(start, ids, pillar?.title ?? null);
    },
    [playLesson]
  );

  const playAll = useCallback(
    async (startLessonId) => {
      const start = startLessonId && ALL_LESSON_IDS.includes(startLessonId)
        ? startLessonId
        : ALL_LESSON_IDS[0];
      await playLesson(start, ALL_LESSON_IDS, 'جميع دروس علوم القرآن');
    },
    [playLesson]
  );

  const resumeLastAudio = useCallback(async () => {
    if (!lastAudio) return;
    await playLesson(lastAudio.lessonId, ALL_LESSON_IDS, 'جميع دروس علوم القرآن', lastAudio.positionMs);
  }, [lastAudio, playLesson]);

  const togglePlayPause = useCallback(async () => {
    const el = audioRef.current;
    if (!el || !currentLessonId) return;
    if (el.paused) {
      try {
        setError(null);
        await el.play();
      } catch {
        setError('تعذّر استئناف التشغيل.');
      }
    } else {
      el.pause();
    }
  }, [currentLessonId]);

  const next = useCallback(async () => {
    const nextIdx = queueIndexRef.current + 1;
    if (nextIdx < queueRef.current.length) {
      await loadAtIndex(nextIdx);
    }
  }, [loadAtIndex]);

  const prev = useCallback(async () => {
    const el = audioRef.current;
    if (el && el.currentTime > 5) {
      el.currentTime = 0;
      setPositionMs(0);
      return;
    }
    const prevIdx = queueIndexRef.current - 1;
    if (prevIdx >= 0) {
      await loadAtIndex(prevIdx);
    }
  }, [loadAtIndex]);

  const seekTo = useCallback(
    (ms) => {
      const el = audioRef.current;
      if (!el || !Number.isFinite(el.duration)) return;
      const clampedSec = Math.max(0, Math.min(el.duration, ms / 1000));
      el.currentTime = clampedSec;
      setPositionMs(clampedSec * 1000);
      if (currentLessonId) persistLastAudio(currentLessonId, clampedSec * 1000, true);
    },
    [currentLessonId, persistLastAudio]
  );

  const seekBy = useCallback(
    (deltaMs) => {
      const el = audioRef.current;
      if (!el) return;
      seekTo(el.currentTime * 1000 + deltaMs);
    },
    [seekTo]
  );

  const applyRate = useCallback((nextRate) => {
    setRate(nextRate);
    rateRef.current = nextRate;
    if (audioRef.current) {
      audioRef.current.playbackRate = nextRate;
    }
  }, []);

  const rateIdx = RATES.indexOf(rate);
  const canIncreaseRate = rateIdx >= 0 && rateIdx < RATES.length - 1;
  const canDecreaseRate = rateIdx > 0;

  const increaseRate = useCallback(() => {
    const i = RATES.indexOf(rateRef.current);
    if (i >= 0 && i < RATES.length - 1) applyRate(RATES[i + 1]);
  }, [applyRate]);

  const decreaseRate = useCallback(() => {
    const i = RATES.indexOf(rateRef.current);
    if (i > 0) applyRate(RATES[i - 1]);
  }, [applyRate]);

  const resetRate = useCallback(() => {
    applyRate(1);
  }, [applyRate]);

  const toggleAutoAdvance = useCallback(() => {
    setAutoAdvance((v) => !v);
  }, []);

  const stop = useCallback(() => {
    loadSeqRef.current++;
    unloadCurrent();
    setQueue([]);
    setQueueIndex(-1);
    setQueueLabel(null);
    setIsPlaying(false);
    setIsLoading(false);
    setPositionMs(0);
    setDurationMs(0);
    setError(null);
  }, [unloadCurrent]);

  // تكامل Media Session API (شاشة القفل + سماعات البلوتوث + شاشة السيارة)
  useEffect(() => {
    if (typeof navigator === 'undefined' || !('mediaSession' in navigator)) return;
    const ms = navigator.mediaSession;
    const lesson = currentLessonId ? getLesson(currentLessonId) : null;
    if (!lesson) {
      ms.metadata = null;
      ms.playbackState = 'none';
      return;
    }
    const pillar = getPillar(lesson.pillar);
    try {
      const iconUrl = new URL('./icon-512.png', window.location.origin + window.location.pathname).href;
      ms.metadata = new MediaMetadata({
        title: lesson.title,
        artist: pillar?.title || 'علوم القرآن',
        album: 'علوم القرآن — بصوت شاكر وتلاوة الحصري',
        artwork: [{ src: iconUrl, sizes: '512x512', type: 'image/png' }],
      });
    } catch {
      // ignore
    }
    ms.playbackState = isPlaying ? 'playing' : 'paused';

    const setHandler = (action, fn) => {
      try {
        ms.setActionHandler(action, fn);
      } catch {
        // unsupported action
      }
    };
    setHandler('play', togglePlayPause);
    setHandler('pause', togglePlayPause);
    setHandler('nexttrack', queueIndex < queue.length - 1 ? next : null);
    setHandler('previoustrack', queueIndex > 0 || positionMs > 5000 ? prev : null);
    setHandler('seekforward', (d) => seekBy((d.seekOffset || 15) * 1000));
    setHandler('seekbackward', (d) => seekBy(-(d.seekOffset || 15) * 1000));
    setHandler('seekto', (d) => {
      if (typeof d.seekTime === 'number') seekTo(d.seekTime * 1000);
    });
  }, [currentLessonId, isPlaying, queueIndex, queue.length, positionMs, togglePlayPause, next, prev, seekBy, seekTo]);

  const downloadBatch = useCallback(
    async (lessonIds, label) => {
      if (!isOfflineStorageSupported || downloading) return;
      const targets = lessonIds.filter((id) => !downloadedIds.has(id));
      if (targets.length === 0) return;

      cancelDownloadRef.current = false;
      setDownloading({ label, done: 0, total: targets.length });
      let done = 0;
      for (const id of targets) {
        if (cancelDownloadRef.current) break;
        const ok = await downloadLessonAudio(id);
        if (ok) {
          done++;
          setDownloadedIds((prevSet) => {
            const nextSet = new Set(prevSet);
            nextSet.add(id);
            return nextSet;
          });
        }
        setDownloading({ label, done, total: targets.length });
      }
      setDownloading(null);
      await refreshDownloads();
    },
    [downloading, downloadedIds, refreshDownloads]
  );

  const cancelDownload = useCallback(() => {
    cancelDownloadRef.current = true;
  }, []);

  const clearDownloads = useCallback(async () => {
    await deleteAllDownloadedAudio();
    await refreshDownloads();
  }, [refreshDownloads]);

  return (
    <AudioContext.Provider
      value={{
        currentLessonId,
        queue,
        queueIndex,
        queueLabel,
        isPlaying,
        isLoading,
        positionMs,
        durationMs,
        rate,
        autoAdvance,
        error,
        lastAudio,
        offlineSupported: isOfflineStorageSupported,
        downloadedIds,
        downloadedBytes,
        downloading,
        playLesson,
        playPillar,
        playAll,
        resumeLastAudio,
        togglePlayPause,
        next,
        prev,
        seekBy,
        seekTo,
        increaseRate,
        decreaseRate,
        resetRate,
        canIncreaseRate,
        canDecreaseRate,
        toggleAutoAdvance,
        stop,
        downloadBatch,
        cancelDownload,
        clearDownloads,
      }}
    >
      {children}
    </AudioContext.Provider>
  );
}

export function useAudio() {
  const ctx = useContext(AudioContext);
  if (!ctx) throw new Error('useAudio must be used inside AudioProvider');
  return ctx;
}
