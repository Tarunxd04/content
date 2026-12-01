"""Dedicated Telugu TTS Provider (Plan C) via edge-tts + FFmpeg WAV conversion.

Discloses available Telugu voices (te-IN-MohanNeural, te-IN-ShrutiNeural) and generates
audition samples or full narration + exact line/word timing JSON from edge-tts WordBoundary events.

Usage:
  scripts/py engines/audio/telugu_tts.py <project_dir> --audition
  scripts/py engines/audio/telugu_tts.py <project_dir> --voice te-IN-MohanNeural [--rate +0%]
"""
import argparse, asyncio, json, subprocess
from pathlib import Path
import numpy as np
from scipy.io import wavfile

TELUGU_VOICES = [
    {'voice_id': 'te-IN-MohanNeural',  'gender': 'Male',   'accent': 'Telugu (India)', 'style': 'Clear historical narrator', 'tone': 'Warm & authoritative', 'rate': '+0%'},
    {'voice_id': 'te-IN-ShrutiNeural', 'gender': 'Female', 'accent': 'Telugu (India)', 'style': 'Storytelling documentary',  'tone': 'Expressive & clear',  'rate': '+0%'},
]


async def synth_to_wav(text: str, voice: str, rate: str, out_wav: Path) -> list[dict]:
    import edge_tts
    tmp_mp3 = out_wav.with_suffix('.tmp.mp3')
    comm = edge_tts.Communicate(text, voice, rate=rate)
    word_events = []
    with tmp_mp3.open('wb') as f:
        async for chunk in comm.stream():
            if chunk['type'] == 'audio':
                f.write(chunk['data'])
            elif chunk['type'] == 'WordBoundary':
                s = chunk['offset'] / 10_000_000.0
                d = chunk['duration'] / 10_000_000.0
                word_events.append({'w': chunk['text'], 's': round(s, 3), 'e': round(s + d, 3)})
    subprocess.run([
        'ffmpeg', '-v', 'error', '-y', '-i', str(tmp_mp3),
        '-ac', '1', '-ar', '24000', str(out_wav)
    ], check=True)
    tmp_mp3.unlink(missing_ok=True)
    return word_events


def run_auditions(project_dir: Path):
    script = json.loads((project_dir / 'script.json').read_text(encoding='utf-8'))
    sample_text = ' '.join(ln['text'] for ln in script.get('lines', [])[:2]).strip()
    aud_dir = project_dir / 'audio' / 'auditions'
    aud_dir.mkdir(parents=True, exist_ok=True)
    out = []
    for idx, v in enumerate(TELUGU_VOICES, 1):
        wav = aud_dir / f'voice-{idx:02d}.wav'
        asyncio.run(synth_to_wav(sample_text, v['voice_id'], v['rate'], wav))
        sr, data = wavfile.read(wav)
        out.append({
            'slot': idx,
            'file': str(wav.as_posix()),
            'provider': 'edge-tts (Microsoft Neural Telugu)',
            'duration_s': round(len(data) / sr, 2),
            **v,
        })
        print(f'[{idx}] {wav.name} -> {v["voice_id"]} ({round(len(data)/sr, 2)} s)')
    note = 'Note: edge-tts provides 2 distinct Telugu neural voices (MohanNeural, ShrutiNeural).'
    (aud_dir / 'voice-comparison.json').write_text(
        json.dumps({'note': note, 'sample_text': sample_text, 'auditions': out}, indent=2, ensure_ascii=False),
        encoding='utf-8',
    )


def run_full(project_dir: Path, voice: str, rate: str):
    script = json.loads((project_dir / 'script.json').read_text(encoding='utf-8'))
    sr = 24000
    lead = float(script.get('lead', 0.4))
    outro = float(script.get('outro', 0.9))
    default_gap = float(script.get('gap', 0.3))
    chunks = [np.zeros(int(lead * sr), dtype=np.int16)]
    t = lead
    lines_out, words_out = [], []
    data_dir = project_dir / 'data'
    data_dir.mkdir(parents=True, exist_ok=True)

    for i, ln in enumerate(script.get('lines', [])):
        tmp_wav = data_dir / f'_line_{i}.wav'
        spoken = ln.get('tts_text') or ln['text']
        wevs = asyncio.run(synth_to_wav(spoken, voice, rate, tmp_wav))
        _, arr = wavfile.read(tmp_wav)
        tmp_wav.unlink(missing_ok=True)
        dur_l = len(arr) / sr
        lines_out.append({'i': i, 'text': ln['text'], 'start': round(t, 3), 'end': round(t + dur_l, 3)})

        # Align display words (Roman Telugu or Telugu script) inside [t, t + dur_l]
        disp_toks = ln['text'].split()
        if len(wevs) == len(disp_toks):
            for dt, ev in zip(disp_toks, wevs):
                words_out.append({'w': dt, 'line': i, 's': round(t + ev['s'], 3), 'e': round(t + ev['e'], 3)})
        else:
            lens = [max(1, len(w)) for w in disp_toks]
            tot = sum(lens) or 1
            cur_t = t
            for dt, l in zip(disp_toks, lens):
                d = dur_l * l / tot
                words_out.append({'w': dt, 'line': i, 's': round(cur_t, 3), 'e': round(cur_t + d * 0.92, 3)})
                cur_t += d

        gap_s = float(ln.get('gap', default_gap))
        chunks.append(arr)
        chunks.append(np.zeros(int(gap_s * sr), dtype=np.int16))
        t += dur_l + gap_s

    chunks.append(np.zeros(int(outro * sr), dtype=np.int16))
    full = np.concatenate(chunks)
    wavfile.write(data_dir / 'narration.wav', sr, full)
    total_dur = round(len(full) / sr, 3)
    (data_dir / 'lines.json').write_text(json.dumps({'duration': total_dur, 'voice': voice, 'lines': lines_out}, indent=1, ensure_ascii=False), encoding='utf-8')
    (data_dir / 'words.json').write_text(json.dumps(words_out, indent=1, ensure_ascii=False), encoding='utf-8')
    print(f'Telugu narration ready: {data_dir / "narration.wav"} ({total_dur:.2f} s, {len(words_out)} words)')


if __name__ == '__main__':
    ap = argparse.ArgumentParser()
    ap.add_argument('project_dir')
    ap.add_argument('--audition', action='store_true')
    ap.add_argument('--voice', default='te-IN-MohanNeural')
    ap.add_argument('--rate', default='+0%')
    a = ap.parse_args()
    P = Path(a.project_dir)
    if a.audition:
        run_auditions(P)
    else:
        run_full(P, a.voice, a.rate)
