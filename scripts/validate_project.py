"""Automated Quality Assurance Validator (FFprobe, audio volumedetect, blackdetect, deliverables).

Usage:
  scripts/py scripts/validate_project.py <project_dir> [--video renders/out.mp4] [--out-dir output/plan/name] [--require-voice-approval]
"""
import argparse, json, re, subprocess
from pathlib import Path


def validate_video(mp4: Path, thresholds: dict) -> dict:
    v_th = thresholds.get('video', {})
    a_th = thresholds.get('audio', {})
    issues = []

    if not mp4.exists() or mp4.stat().st_size < v_th.get('min_size_bytes', 100000):
        return {'passed': False, 'issues': [f'Missing or too small MP4: {mp4}']}

    probe = json.loads(subprocess.run(
        ['ffprobe', '-v', 'error', '-show_format', '-show_streams', '-of', 'json', str(mp4)],
        capture_output=True, text=True, check=True
    ).stdout)
    vs = next((s for s in probe.get('streams', []) if s.get('codec_type') == 'video'), {})
    aus = next((s for s in probe.get('streams', []) if s.get('codec_type') == 'audio'), {})
    dur = float(probe.get('format', {}).get('duration', 0))
    w, h = int(vs.get('width', 0)), int(vs.get('height', 0))
    fps_parts = str(vs.get('r_frame_rate', '0/1')).split('/')
    fps = round(float(fps_parts[0]) / max(1.0, float(fps_parts[1])), 2)

    if w != v_th.get('required_width', 1080) or h != v_th.get('required_height', 1920):
        issues.append(f'Invalid resolution {w}x{h}')
    if abs(fps - v_th.get('required_fps', 30)) > 0.5:
        issues.append(f'Unexpected FPS {fps}')
    if dur < v_th.get('min_duration_s', 5.0) or dur > v_th.get('max_duration_s', 62.0):
        issues.append(f'Duration {dur:.2f}s outside bounds')
    if not aus:
        issues.append('Missing audio stream')

    vol_err = subprocess.run(
        ['ffmpeg', '-v', 'info', '-i', str(mp4), '-af', 'volumedetect', '-vn', '-f', 'null', '-'],
        capture_output=True, text=True
    ).stderr
    m_mean = re.search(r'mean_volume:\s*([-\d.]+)', vol_err)
    m_max = re.search(r'max_volume:\s*([-\d.]+)', vol_err)
    mean_db = float(m_mean.group(1)) if m_mean else None
    max_db = float(m_max.group(1)) if m_max else None
    if mean_db is None or mean_db < a_th.get('min_mean_volume_db', -32.0):
        issues.append(f'Audio too quiet or silent ({mean_db} dB)')
    if max_db is not None and max_db > a_th.get('max_peak_volume_db', -0.3):
        issues.append(f'Audio peak clipping risk ({max_db} dB)')

    blk_err = subprocess.run(
        ['ffmpeg', '-v', 'info', '-i', str(mp4), '-vf', 'blackdetect=d=0.5:pix_th=0.10', '-an', '-f', 'null', '-'],
        capture_output=True, text=True
    ).stderr
    black_segments = re.findall(r'black_start:([0-9.]+)\s+black_end:([0-9.]+)', blk_err)
    if black_segments:
        issues.append(f'Detected sustained black segments (>=0.5s): {black_segments}')

    return {
        'passed': len(issues) == 0,
        'video': {'width': w, 'height': h, 'fps': fps, 'duration_s': round(dur, 3), 'size_bytes': mp4.stat().st_size},
        'audio': {'mean_volume_db': mean_db, 'max_volume_db': max_db},
        'black_segments_ge_0_5s': black_segments,
        'issues': issues,
    }


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('project_dir')
    ap.add_argument('--video', default='')
    ap.add_argument('--out-dir', default='')
    ap.add_argument('--require-voice-approval', action='store_true')
    a = ap.parse_args()

    P = Path(a.project_dir)
    th_path = Path('config/quality-thresholds.json')
    thresholds = json.loads(th_path.read_text(encoding='utf-8')) if th_path.exists() else {}

    if a.video:
        mp4 = P / a.video
    else:
        mp4s = sorted((P / 'renders').glob('*.mp4'), key=lambda p: p.stat().st_mtime, reverse=True)
        mp4 = mp4s[0] if mp4s else P / 'renders/missing.mp4'

    report = validate_video(mp4, thresholds)

    if a.require_voice_approval:
        vs = P / 'audio/voice-selection.json'
        if not vs.exists() or not json.loads(vs.read_text(encoding='utf-8')).get('approved'):
            report['passed'] = False
            report['issues'].append('Missing approved audio/voice-selection.json')

    out_target = Path(a.out_dir) if a.out_dir else P / 'review'
    if a.out_dir:
        out_path = Path(a.out_dir)
        for req in thresholds.get('required_deliverables', []):
            if not (out_path / req).exists():
                report['passed'] = False
                report['issues'].append(f'Missing deliverable: {out_path / req}')

    # Always store quality-report.json internally inside the project directory
    rev_dir = P / 'review'
    rev_dir.mkdir(parents=True, exist_ok=True)
    (rev_dir / 'quality-report.json').write_text(json.dumps(report, indent=2), encoding='utf-8')
    print(json.dumps(report, indent=2))
    if not report['passed']:
        raise SystemExit(1)


if __name__ == '__main__':
    main()
