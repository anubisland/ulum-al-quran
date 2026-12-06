"""Generate MP3 audio + exact per-card timestamps for all 16 Ulum al-Quran lessons.
Same pipeline as Aqeedah: ar-EG-ShakirNeural, rate -8%, Husary_128kbps, 24kHz mono 48kbps MP3."""
import asyncio
import json
import os
import subprocess
import sys
import urllib.request
import wave

import edge_tts
import imageio_ffmpeg

sys.stdout.reconfigure(encoding="utf-8")

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
OUT_DIR = os.path.join(ROOT, "public", "audio")
TIMINGS_PATH = os.path.join(ROOT, "src", "data", "audio-timings.json")
LESSONS_PATH = os.path.join(ROOT, "src", "data", "lessons.json")
CACHE_DIR = os.path.join(HERE, ".cache")
FF = imageio_ffmpeg.get_ffmpeg_exe()

VOICE = "ar-EG-ShakirNeural"
RATE = "-8%"
SILENCE_MS = 600

os.makedirs(OUT_DIR, exist_ok=True)
os.makedirs(CACHE_DIR, exist_ok=True)

with open(os.path.join(HERE, "tashkeel.json"), encoding="utf-8") as f:
    SCRIPTS = json.load(f)

with open(os.path.join(HERE, "pronunciation_dict.json"), encoding="utf-8") as f:
    PRON_DICT = json.load(f)

with open(LESSONS_PATH, encoding="utf-8") as f:
    LESSONS_BY_ID = {l["id"]: l for l in json.load(f)["lessons"]}


def apply_pronunciation(text: str) -> str:
    for src, dst in PRON_DICT.items():
        text = text.replace(src, dst)
    return text


def run_ffmpeg(*args: str) -> None:
    subprocess.run([FF, "-y", "-loglevel", "error", *args], check=True)


def wav_duration_ms(path: str) -> float:
    with wave.open(path, "rb") as w:
        return (w.getnframes() / float(w.getframerate())) * 1000.0


def map_segments_to_cards(lesson_id: str, segments: list) -> list[int]:
    """Return card index (0..N-1) for every segment in `segments`."""
    lesson = LESSONS_BY_ID[lesson_id]
    cards = lesson["cards"]
    mapping = [0]  # segment 0 is the lesson title intro (belongs to card 0)
    seg_idx = 1
    for card_idx, card in enumerate(cards):
        mapping.append(card_idx)
        seg_idx += 1
        if card.get("ayah"):
            # "قال الله تعالى..." TTS + Husary ayah
            mapping.append(card_idx)
            mapping.append(card_idx)
            seg_idx += 2
    if seg_idx != len(segments):
        raise ValueError(
            f"Segment/card mismatch for {lesson_id}: expected {seg_idx} segments, found {len(segments)}"
        )
    return mapping


def get_husary(surah: int, ayah: int) -> str:
    out = os.path.join(CACHE_DIR, f"husary_{surah:03d}{ayah:03d}.mp3")
    if not os.path.exists(out) or os.path.getsize(out) < 500:
        url = f"https://everyayah.com/data/Husary_128kbps/{surah:03d}{ayah:03d}.mp3"
        urllib.request.urlretrieve(url, out)
    return out


async def tts_segment(text: str, out_path: str, sem: asyncio.Semaphore) -> None:
    if os.path.exists(out_path) and os.path.getsize(out_path) > 500:
        return
    async with sem:
        for attempt in range(15):
            try:
                tmp = out_path + ".tmp"
                await edge_tts.Communicate(text, VOICE, rate=RATE).save(tmp)
                if os.path.exists(tmp) and os.path.getsize(tmp) > 500:
                    os.replace(tmp, out_path)
                    return
            except Exception as exc:
                if attempt == 14:
                    raise RuntimeError(f"TTS failed for {out_path}: {exc}") from exc
            await asyncio.sleep(min(1.5 + attempt * 0.5, 5.0))
        raise RuntimeError(f"TTS failed after 15 tries for {out_path}")


async def build_lesson(
    lesson_id: str,
    segments: list,
    sem: asyncio.Semaphore,
    sil_path: str,
    sil_ms: float,
    force: bool = False,
) -> tuple[str, list[int]]:
    seg_cards = map_segments_to_cards(lesson_id, segments)
    num_cards = len(LESSONS_BY_ID[lesson_id]["cards"])
    out_mp3 = os.path.join(OUT_DIR, f"{lesson_id}.mp3")

    tasks = []
    seg_files = []
    for idx, seg in enumerate(segments):
        norm = os.path.join(CACHE_DIR, f"{lesson_id}_{idx}.wav")
        if seg["type"] == "tts":
            raw = os.path.join(CACHE_DIR, f"{lesson_id}_{idx}_raw.mp3")
            text = apply_pronunciation(seg["text"])
            tasks.append(tts_segment(text, raw, sem))
            seg_files.append((raw, norm, True))
        elif seg["type"] == "ayah":
            raw = get_husary(seg["surah"], seg["ayah"])
            seg_files.append((raw, norm, False))

    await asyncio.gather(*tasks)

    parts = []
    card_starts = [0] * num_cards
    seen_cards = {0}
    cursor_ms = 0.0

    for idx, (raw, norm, _) in enumerate(seg_files):
        run_ffmpeg("-i", raw, "-ar", "24000", "-ac", "1", norm)
        c_idx = seg_cards[idx]
        if c_idx not in seen_cards:
            card_starts[c_idx] = int(round(cursor_ms))
            seen_cards.add(c_idx)
        dur = wav_duration_ms(norm)
        cursor_ms += dur + sil_ms
        parts.append(norm)

    if force or not os.path.exists(out_mp3) or os.path.getsize(out_mp3) <= 1000:
        lst = os.path.join(CACHE_DIR, f"{lesson_id}.txt")
        with open(lst, "w", encoding="utf-8") as f:
            for p in parts:
                f.write(f"file '{p.replace(os.sep, '/')}'\nfile '{sil_path.replace(os.sep, '/')}'\n")
        run_ffmpeg("-f", "concat", "-safe", "0", "-i", lst, "-b:a", "48k", out_mp3)
        if os.path.exists(lst):
            os.remove(lst)

    # Clean up per-lesson temp files (keep Husary & silence cache)
    for raw, norm, is_tts in seg_files:
        if is_tts and os.path.exists(raw):
            os.remove(raw)
        if os.path.exists(norm):
            os.remove(norm)

    size_kb = round(os.path.getsize(out_mp3) / 1024, 1)
    print(f"OK {lesson_id}.mp3 ({size_kb} KB) cards={card_starts}", flush=True)
    return lesson_id, card_starts


async def main() -> None:
    sil_path = os.path.join(CACHE_DIR, "sil.wav")
    if not os.path.exists(sil_path):
        run_ffmpeg("-f", "lavfi", "-i", "anullsrc=r=24000:cl=mono", "-t", str(SILENCE_MS / 1000.0), sil_path)
    sil_ms = wav_duration_ms(sil_path)

    force = "--force" in sys.argv
    only = [a for a in sys.argv[1:] if not a.startswith("--")]
    targets = only if only else list(SCRIPTS.keys())

    # Validate all mappings upfront before doing any TTS work
    for lid in targets:
        map_segments_to_cards(lid, SCRIPTS[lid])

    existing_timings = {}
    if os.path.exists(TIMINGS_PATH):
        with open(TIMINGS_PATH, encoding="utf-8") as f:
            existing_timings = json.load(f)

    sem = asyncio.Semaphore(6)
    results = await asyncio.gather(
        *(build_lesson(lid, SCRIPTS[lid], sem, sil_path, sil_ms, force=force) for lid in targets)
    )
    for lid, starts in results:
        existing_timings[lid] = starts

    # Keep deterministic lesson order
    ordered = {lid: existing_timings[lid] for lid in SCRIPTS if lid in existing_timings}
    with open(TIMINGS_PATH, "w", encoding="utf-8") as f:
        json.dump(ordered, f, ensure_ascii=False, indent=2)
        f.write("\n")

    total_bytes = sum(
        os.path.getsize(os.path.join(OUT_DIR, f))
        for f in os.listdir(OUT_DIR)
        if f.endswith(".mp3")
    )
    print(f"DONE: {len(targets)} lessons, timings saved, total size = {round(total_bytes / 1e6, 2)} MB", flush=True)


if __name__ == "__main__":
    asyncio.run(main())
