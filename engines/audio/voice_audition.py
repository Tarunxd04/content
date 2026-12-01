"""Mandatory User-Controlled Voice Audition Generator (English Kokoro-82M).

Generates 3-5 playable 10-15s samples into <project>/audio/auditions/ + voice-comparison.json.
Never auto-finalizes a voice.

Usage:
  scripts/py engines/audio/voice_audition.py <project_dir> [--plan plan-a|plan-b]
  scripts/py engines/audio/voice_audition.py <project_dir> --approve <voice_id> [--speed 1.02]
"""
import argparse, json, sys
from pathlib import Path
import numpy as np
from scipy.io import wavfile

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / 'scripts'))
import voice as V  # noqa: E402

VOICE_CATALOG = {
    'am_michael': {'gender': 'Male', 'accent': 'US', 'style': 'Steady, authoritative explainer', 'tone': 'Clear & neutral', 'speed': 1.02},
    'am_puck':    {'gender': 'Male', 'accent': 'US', 'style': 'Energetic, engaging storyteller', 'tone': 'Upbeat & dynamic', 'speed': 1.05},
    'af_heart':   {'gender': 'Female', 'accent': 'US', 'style': 'Warm, conversational narrator', 'tone': 'Friendly & clear', 'speed': 1.02},
    'am_onyx':    {'gender': 'Male', 'accent': 'US', 'style': 'Deep, measured documentary', 'tone': 'Low & suspenseful', 'speed': 0.98},
    'bm_george':  {'gender': 'Male', 'accent': 'UK', 'style': 'Classic documentary narrator', 'tone': 'Calm & formal', 'speed': 0.98},
    'af_bella':   {'gender': 'Female', 'accent': 'US', 'style': 'Bright, expressive storyteller', 'tone': 'Lively & emotional', 'speed': 1.04},
}


def generate_auditions(project_dir: Path, plan: str = 'plan-a', voices: list[str] | None = None):
    from kokoro_onnx import Kokoro
    V.ensure_models()
    k = Kokoro(str(V.KDIR / 'kokoro-v1.0.onnx'), str(V.KDIR / 'voices-v1.0.bin'))

    script = json.loads((project_dir / 'script.json').read_text(encoding='utf-8'))
    lines = [ln['text'] for ln in script.get('lines', [])[:3]]
    sample_text = ' '.join(lines).strip() or 'Welcome to this demonstration of our narration pipeline.'

    if not voices:
        voices = ['am_michael', 'am_puck', 'af_heart', 'am_onyx'] if plan == 'plan-a' else ['am_onyx', 'af_heart', 'af_bella', 'bm_george']

    aud_dir = project_dir / 'audio' / 'auditions'
    aud_dir.mkdir(parents=True, exist_ok=True)
    comparisons = []

    for idx, vid in enumerate(voices, 1):
        meta = VOICE_CATALOG.get(vid, {'gender': 'Unknown', 'accent': 'US', 'style': 'Standard', 'tone': 'Neutral', 'speed': 1.0})
        lang = 'en-gb' if vid.startswith('b') else 'en-us'
        audio = V.trim(np.asarray(k.create(sample_text, voice=vid, speed=meta['speed'], lang=lang)[0], dtype=np.float64))
        audio = audio / (np.abs(audio).max() + 1e-9) * 0.9
        fname = f'voice-{idx:02d}.wav'
        wavfile.write(aud_dir / fname, V.SR, (audio * 32767).astype(np.int16))
        comparisons.append({
            'slot': idx,
            'file': str((aud_dir / fname).as_posix()),
            'voice_id': vid,
            'model': 'kokoro-v1.0.onnx',
            'provider': 'kokoro-onnx (local)',
            'duration_s': round(len(audio) / V.SR, 2),
            **meta,
        })
        print(f'[{idx}] {fname} -> {vid} ({meta["style"]}, {round(len(audio)/V.SR, 2)} s)')

    (aud_dir / 'voice-comparison.json').write_text(
        json.dumps({'sample_text': sample_text, 'auditions': comparisons}, indent=2),
        encoding='utf-8',
    )


def approve_voice(project_dir: Path, voice_id: str, speed: float | None = None):
    audio_dir = project_dir / 'audio'
    audio_dir.mkdir(parents=True, exist_ok=True)
    sel = {
        'approved': True,
        'voice_id': voice_id,
        'speed': speed or VOICE_CATALOG.get(voice_id, {}).get('speed', 1.0),
        'provider': 'kokoro-onnx',
    }
    (audio_dir / 'voice-selection.json').write_text(json.dumps(sel, indent=2), encoding='utf-8')
    print(f'Approved voice written to {audio_dir / "voice-selection.json"}')


if __name__ == '__main__':
    ap = argparse.ArgumentParser()
    ap.add_argument('project_dir')
    ap.add_argument('--plan', default='plan-a')
    ap.add_argument('--approve', help='Approve a specific voice_id')
    ap.add_argument('--speed', type=float)
    a = ap.parse_args()
    P = Path(a.project_dir)
    if a.approve:
        approve_voice(P, a.approve, a.speed)
    else:
        generate_auditions(P, a.plan)
