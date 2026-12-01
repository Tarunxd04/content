"""Automatic Post-Production Cleanup & Storage Optimization Utility (Plans A, B, C).

Ensures output/<plan>/<project>/ contains ONLY the 5 publishing deliverables:
  final-video.mp4, thumbnail.png, voiceover.wav, youtube-metadata.txt, instagram-metadata.txt

Removes rejected voice auditions, previews, contact sheets, temp screenshots, and
disposable intermediate production files while retaining essential editable project files.

Usage:
  scripts/py scripts/cleanup_project.py <project_dir> --out-dir <output_dir> --approved [--dry-run] [--revision-pending]
"""
import argparse, json, shutil
from pathlib import Path

PROTECTED_ROOT_NAMES = {
    'Reference', 'styles', 'assets', 'config', 'memory',
    'engines', 'intelligence', '.agent', 'plans', 'scripts', 'brand',
}
REQUIRED_DELIVERABLES = {
    'final-video.mp4',
    'thumbnail.png',
    'voiceover.wav',
    'youtube-metadata.txt',
    'instagram-metadata.txt',
}


def dir_size(p: Path) -> int:
    if not p.exists():
        return 0
    if p.is_file():
        return p.stat().st_size
    return sum(f.stat().st_size for f in p.rglob('*') if f.is_file())


def is_safe_target(target: Path, workspace_root: Path) -> bool:
    rt = target.resolve()
    wr = workspace_root.resolve()
    if rt == wr:
        return False
    for name in PROTECTED_ROOT_NAMES:
        prot = (wr / name).resolve()
        if rt == prot or prot in rt.parents:
            return False
    return True


def check_eligibility(proj: Path, out: Path, approved: bool, revision_pending: bool) -> list[str]:
    errors = []
    if not approved:
        errors.append('Final video has not been explicitly approved (--approved required).')
    if revision_pending:
        errors.append('Active revision is pending (--revision-pending).')

    mp4 = out / 'final-video.mp4'
    if not mp4.exists() or mp4.stat().st_size < 50_000:
        errors.append(f'Missing or invalid final deliverable: {mp4}')

    qr = proj / 'review' / 'quality-report.json'
    if not qr.exists():
        qr = out / 'quality-report.json'
    if not qr.exists():
        errors.append(f'Missing quality-report.json in {proj / "review"}')
    else:
        try:
            qdata = json.loads(qr.read_text(encoding='utf-8'))
            if not qdata.get('passed'):
                errors.append('quality-report.json indicates QA did not pass.')
        except Exception as e:
            errors.append(f'Invalid quality-report.json: {e}')

    for req in sorted(REQUIRED_DELIVERABLES):
        if not (out / req).exists():
            errors.append(f'Missing required deliverable: {out / req}')

    vs = proj / 'audio' / 'voice-selection.json'
    if vs.exists():
        try:
            if not json.loads(vs.read_text(encoding='utf-8')).get('approved'):
                errors.append('audio/voice-selection.json is not approved.')
        except Exception as e:
            errors.append(f'Invalid voice-selection.json: {e}')

    return errors


def selected_audition_filename(proj: Path) -> str | None:
    vs = proj / 'audio' / 'voice-selection.json'
    vc = proj / 'audio' / 'auditions' / 'voice-comparison.json'
    if not vs.exists():
        return None
    vid = json.loads(vs.read_text(encoding='utf-8')).get('voice_id')
    if vc.exists() and vid:
        for item in json.loads(vc.read_text(encoding='utf-8')).get('auditions', []):
            if item.get('voice_id') == vid:
                return Path(item.get('file', '')).name
    return None


def cleanup(proj: Path, out: Path, dry_run: bool = False, approved: bool = False, revision_pending: bool = False) -> dict:
    workspace_root = Path(__file__).resolve().parents[1]
    proj = proj.resolve()
    out = out.resolve()

    if not is_safe_target(proj, workspace_root) or not is_safe_target(out, workspace_root):
        raise SystemExit(f'Refusing cleanup on protected or unsafe path: proj={proj}, out={out}')

    errs = check_eligibility(proj, out, approved, revision_pending)
    if errs:
        raise SystemExit('Cleanup blocked by safety checks:\n- ' + '\n- '.join(errs))

    bytes_before = dir_size(proj) + dir_size(out)
    rejected_voices, preview_files, temp_files, failures = [], [], [], []

    def rm_file(f: Path, bucket: list):
        if not f.exists() or not f.is_file():
            return
        sz = f.stat().st_size
        try:
            if not dry_run:
                f.unlink()
            bucket.append({'path': str(f), 'bytes': sz})
        except Exception as e:
            failures.append({'path': str(f), 'error': str(e)})

    def rm_dir(d: Path, bucket: list):
        if not d.exists() or not d.is_dir():
            return
        for f in sorted(d.rglob('*')):
            if f.is_file():
                rm_file(f, bucket)
        if not dry_run:
            shutil.rmtree(d, ignore_errors=True)

    # 1. Voice auditions cleanup (retain selected sample + metadata internally)
    keep_aud = selected_audition_filename(proj)
    aud_dir = proj / 'audio' / 'auditions'
    if aud_dir.exists():
        for f in sorted(aud_dir.glob('*.wav')):
            if keep_aud and f.name == keep_aud:
                continue
            rm_file(f, rejected_voices)

    # 2. Enforce exact 5 deliverables in output/<plan>/<project>/
    for item in list(out.iterdir()):
        if item.is_dir():
            rm_dir(item, preview_files if item.name in ('previews', 'voice-samples') else temp_files)
        elif item.is_file() and item.name not in REQUIRED_DELIVERABLES:
            rm_file(item, temp_files)

    # 3. Project-side previews, contact sheets, temp screenshots, and intermediate renders
    rev_dir = proj / 'review'
    if rev_dir.exists():
        for sub in list(rev_dir.iterdir()):
            if sub.is_dir():
                rm_dir(sub, preview_files)
            elif sub.is_file() and sub.name not in ('quality-report.json', 'cleanup-report.json'):
                rm_file(sub, preview_files if sub.suffix.lower() in ('.jpg', '.png') else temp_files)

    for pat in ('*.tmp', '*.part', '_line_*.wav'):
        for f in proj.rglob(pat):
            rm_file(f, temp_files)
    renders_dir = proj / 'renders'
    if renders_dir.exists() and (out / 'final-video.mp4').exists():
        for f in sorted(renders_dir.glob('*.mp4')):
            rm_file(f, temp_files)

    bytes_after = bytes_before - sum(x['bytes'] for x in rejected_voices + preview_files + temp_files) if dry_run else (dir_size(proj) + dir_size(out))
    report = {
        'dry_run': dry_run,
        'project_dir': str(proj),
        'output_dir': str(out),
        'selected_audition_retained': keep_aud,
        'rejected_voice_samples_removed': len(rejected_voices),
        'preview_files_removed': len(preview_files),
        'temp_files_removed': len(temp_files),
        'bytes_before': bytes_before,
        'bytes_after': bytes_after,
        'bytes_recovered': max(0, bytes_before - bytes_after),
        'retained_deliverables': sorted(f.name for f in out.iterdir() if f.is_file()) if out.exists() else [],
        'failures': failures,
    }
    if not dry_run:
        (proj / 'review').mkdir(parents=True, exist_ok=True)
        (proj / 'review' / 'cleanup-report.json').write_text(json.dumps(report, indent=2), encoding='utf-8')
    return report


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('project_dir')
    ap.add_argument('--out-dir', required=True)
    ap.add_argument('--dry-run', action='store_true')
    ap.add_argument('--approved', action='store_true')
    ap.add_argument('--revision-pending', action='store_true')
    a = ap.parse_args()
    rep = cleanup(Path(a.project_dir), Path(a.out_dir), a.dry_run, a.approved, a.revision_pending)
    print(json.dumps(rep, indent=2))


if __name__ == '__main__':
    main()
