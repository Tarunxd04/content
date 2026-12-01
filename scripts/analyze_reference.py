"""Reference Video Intelligence Analyzer.

Extracts verified technical, audio, scene-cut, color, and transcription data from reference videos
into Reference/analysis/<slug>/ and updates Reference/analysis/reference-index.json.

Usage:
  scripts/py scripts/analyze_reference.py [--force]
  scripts/py scripts/analyze_reference.py --file <path> --plan <plan-a|plan-b|plan-c> [--category <cat>]
"""
import argparse, hashlib, json, re, shutil, subprocess, sys, types
from pathlib import Path
import numpy as np


def sha256_file(p: Path) -> str:
    h = hashlib.sha256()
    with p.open('rb') as f:
        for chunk in iter(lambda: f.read(1 << 20), b''):
            h.update(chunk)
    return h.hexdigest()


def slugify(s: str) -> str:
    return re.sub(r'[^a-z0-9]+', '-', s.lower()).strip('-')


def run_ffprobe(p: Path) -> dict:
    cmd = [
        'ffprobe', '-v', 'error', '-show_format', '-show_streams',
        '-of', 'json', str(p)
    ]
    out = subprocess.run(cmd, capture_output=True, text=True, check=True).stdout
    data = json.loads(out)
    v = next((s for s in data.get('streams', []) if s.get('codec_type') == 'video'), {})
    a = next((s for s in data.get('streams', []) if s.get('codec_type') == 'audio'), {})
    fps_parts = str(v.get('r_frame_rate', '30/1')).split('/')
    fps = round(float(fps_parts[0]) / max(1.0, float(fps_parts[1])), 2) if len(fps_parts) == 2 else 30.0
    return {
        'duration_s': round(float(data.get('format', {}).get('duration', 0)), 3),
        'size_bytes': int(data.get('format', {}).get('size', 0)),
        'width': int(v.get('width', 0)),
        'height': int(v.get('height', 0)),
        'fps': fps,
        'video_codec': v.get('codec_name', 'unknown'),
        'audio_codec': a.get('codec_name', 'none'),
        'sample_rate': int(a.get('sample_rate', 0)) if a else 0,
    }


def detect_scenes(p: Path, threshold: float = 0.28) -> list[float]:
    cmd = [
        'ffmpeg', '-v', 'info', '-i', str(p),
        '-vf', f"select='gt(scene,{threshold})',showinfo",
        '-f', 'null', '-'
    ]
    res = subprocess.run(cmd, capture_output=True, text=True)
    times = [0.0]
    for line in res.stderr.splitlines():
        m = re.search(r'pts_time:([0-9.]+)', line)
        if m:
            t = round(float(m.group(1)), 3)
            if t - times[-1] >= 0.35:
                times.append(t)
    return times


def sample_frames_and_palette(p: Path, out_dir: Path, dur: float) -> dict:
    out_dir.mkdir(parents=True, exist_ok=True)
    frames_dir = out_dir / 'frames'
    if frames_dir.exists():
        shutil.rmtree(frames_dir)
    frames_dir.mkdir(parents=True, exist_ok=True)

    step = max(1.5, round(dur / 16.0, 2))
    subprocess.run([
        'ffmpeg', '-v', 'error', '-y', '-i', str(p),
        '-vf', f'fps=1/{step},scale=360:-1', '-q:v', '3',
        str(frames_dir / 'f%03d.jpg')
    ], check=True)

    jpgs = sorted(frames_dir.glob('f*.jpg'))
    if jpgs:
        cols = min(6, len(jpgs))
        rows = (len(jpgs) + cols - 1) // cols
        subprocess.run([
            'ffmpeg', '-v', 'error', '-y', '-framerate', '1',
            '-i', str(frames_dir / 'f%03d.jpg'),
            '-vf', f'tile={cols}x{rows}:padding=4:color=black',
            '-frames:v', '1', '-q:v', '3', str(out_dir / 'contact-sheet.jpg')
        ], check=True)

    # Extract key full-res stills at 10%, 50%, 85%
    for tag, frac in [('early', 0.1), ('mid', 0.5), ('late', 0.85)]:
        ts = max(0.1, round(dur * frac, 2))
        subprocess.run([
            'ffmpeg', '-v', 'error', '-y', '-ss', str(ts), '-i', str(p),
            '-frames:v', '1', '-q:v', '2', str(out_dir / f'still-{tag}.jpg')
        ], check=True)

    # Compute mean brightness & top quantized colors from raw RGB of sampled frames
    raw = subprocess.run([
        'ffmpeg', '-v', 'error', '-i', str(p),
        '-vf', f'fps=1/{max(2.0, step)},scale=90:160',
        '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'
    ], capture_output=True, check=True).stdout
    arr = np.frombuffer(raw, dtype=np.uint8).reshape(-1, 3)
    mean_luma = float(np.mean(0.2126 * arr[:, 0] + 0.7152 * arr[:, 1] + 0.0722 * arr[:, 2]))
    quant = (arr // 32) * 32 + 16
    vals, counts = np.unique(quant, axis=0, return_counts=True)
    top_idx = np.argsort(-counts)[:6]
    palette = [f'#{r:02X}{g:02X}{b:02X}' for r, g, b in vals[top_idx]]

    return {
        'sampled_frame_count': len(jpgs),
        'sample_step_s': step,
        'mean_luma_0_255': round(mean_luma, 1),
        'dominant_palette_approx': palette,
        'contact_sheet': str((out_dir / 'contact-sheet.jpg').as_posix()),
    }


def transcribe_audio(p: Path, out_dir: Path, language: str = 'en') -> dict:
    wav_path = out_dir / 'audio.wav'
    subprocess.run([
        'ffmpeg', '-v', 'error', '-y', '-i', str(p),
        '-ac', '1', '-ar', '16000', str(wav_path)
    ], check=True)

    vol_res = subprocess.run([
        'ffmpeg', '-v', 'info', '-i', str(wav_path),
        '-af', 'volumedetect', '-vn', '-f', 'null', '-'
    ], capture_output=True, text=True).stderr
    mean_db = re.search(r'mean_volume:\s*([-\d.]+)', vol_res)
    max_db = re.search(r'max_volume:\s*([-\d.]+)', vol_res)

    transcript = {'available': False, 'text': '', 'segments': [], 'note': ''}
    if language == 'en':
        try:
            try:
                import av  # noqa: F401
            except (ImportError, OSError):
                sys.modules.setdefault('av', types.ModuleType('av'))
            from faster_whisper import WhisperModel
            model = WhisperModel('small.en', device='cpu', compute_type='int8')
            raw = subprocess.run([
                'ffmpeg', '-v', 'error', '-i', str(wav_path),
                '-ac', '1', '-ar', '16000', '-f', 'f32le', '-'
            ], capture_output=True, check=True).stdout
            segs, _ = model.transcribe(np.frombuffer(raw, dtype=np.float32), word_timestamps=True)
            seg_list = []
            full = []
            for s in segs:
                t = s.text.strip()
                if t:
                    seg_list.append({'s': round(s.start, 2), 'e': round(s.end, 2), 'text': t})
                    full.append(t)
            transcript = {
                'available': True,
                'model': 'faster-whisper small.en',
                'text': ' '.join(full),
                'segments': seg_list,
            }
        except Exception as e:
            transcript['note'] = f'Transcription failed: {e}'
    else:
        transcript['note'] = f'Language "{language}" skipped for small.en model; requires multilingual Whisper model.'

    return {
        'mean_volume_db': float(mean_db.group(1)) if mean_db else None,
        'max_volume_db': float(max_db.group(1)) if max_db else None,
        'transcript': transcript,
    }


def analyze_one(video_path: Path, plan: str, category: str, analysis_root: Path, force: bool = False) -> dict:
    slug = slugify(f'{plan}-{category}-{video_path.stem}')
    out_dir = analysis_root / slug
    prof_path = out_dir / 'profile.json'
    fhash = sha256_file(video_path)

    if prof_path.exists() and not force:
        existing = json.loads(prof_path.read_text(encoding='utf-8'))
        if existing.get('sha256') == fhash:
            print(f'Cached: {video_path.name} -> {slug}')
            return existing

    print(f'Analyzing: {video_path} -> {slug}', flush=True)
    meta = run_ffprobe(video_path)
    scenes = detect_scenes(video_path)
    shot_durs = [round((scenes[i + 1] if i + 1 < len(scenes) else meta['duration_s']) - scenes[i], 2) for i in range(len(scenes))]
    visual = sample_frames_and_palette(video_path, out_dir, meta['duration_s'])
    lang = 'te' if plan == 'plan-c' else 'en'
    audio = transcribe_audio(video_path, out_dir, language=lang)

    profile = {
        'slug': slug,
        'source_file': str(video_path.as_posix()),
        'filename': video_path.name,
        'sha256': fhash,
        'plan': plan,
        'category': category,
        'technical': meta,
        'editing_rhythm': {
            'scene_count': len(scenes),
            'scene_timestamps_s': scenes,
            'shot_durations_s': shot_durs,
            'avg_shot_duration_s': round(sum(shot_durs) / max(1, len(shot_durs)), 2),
        },
        'visual': visual,
        'audio': audio,
    }
    prof_path.write_text(json.dumps(profile, indent=2, ensure_ascii=False), encoding='utf-8')
    return profile


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--force', action='store_true')
    ap.add_argument('--file', help='Analyze a single file')
    ap.add_argument('--plan', default='plan-a')
    ap.add_argument('--category', default='general')
    args = ap.parse_args()

    ref_root = Path('Reference')
    analysis_root = ref_root / 'analysis'
    analysis_root.mkdir(parents=True, exist_ok=True)
    index_path = analysis_root / 'reference-index.json'

    targets = []
    if args.file:
        targets.append((Path(args.file), args.plan, args.category))
    else:
        for p in sorted(ref_root.rglob('*.mp4')):
            if 'analysis' in p.parts:
                continue
            rel = p.relative_to(ref_root)
            plan = rel.parts[0] if len(rel.parts) >= 2 else 'unknown'
            cat = rel.parts[1] if len(rel.parts) >= 3 else 'general'
            targets.append((p, plan, cat))

    entries = []
    for vp, plan, cat in targets:
        prof = analyze_one(vp, plan, cat, analysis_root, force=args.force)
        entries.append({
            'filename': prof['filename'],
            'source_file': prof['source_file'],
            'sha256': prof['sha256'],
            'plan': prof['plan'],
            'category': prof['category'],
            'status': 'analyzed',
            'profile_path': str((analysis_root / prof['slug'] / 'profile.json').as_posix()),
            'contact_sheet': prof['visual']['contact_sheet'],
        })

    index_path.write_text(json.dumps({'references': entries}, indent=2), encoding='utf-8')
    print(f'Indexed {len(entries)} reference videos in {index_path}')


if __name__ == '__main__':
    main()
