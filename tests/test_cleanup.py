"""Controlled validation test for scripts/cleanup_project.py."""
import json, shutil, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / 'scripts'))
import cleanup_project as C  # noqa: E402


def make_fixture(base: Path):
    if base.exists():
        shutil.rmtree(base)
    proj = base / 'proj'
    out = base / 'out'
    (proj / 'audio' / 'auditions').mkdir(parents=True)
    (proj / 'src').mkdir(parents=True)
    (proj / 'review' / 'prev').mkdir(parents=True)
    (proj / 'renders').mkdir(parents=True)
    (proj / 'data').mkdir(parents=True)
    (out / 'previews').mkdir(parents=True)

    # Auditions (voice-02 selected)
    for i in (1, 2, 3):
        (proj / 'audio' / 'auditions' / f'voice-0{i}.wav').write_bytes(b'WAV' * 2000)
    (proj / 'audio' / 'auditions' / 'voice-comparison.json').write_text(json.dumps({
        'auditions': [
            {'voice_id': 'am_michael', 'file': 'audio/auditions/voice-01.wav'},
            {'voice_id': 'af_heart', 'file': 'audio/auditions/voice-02.wav'},
            {'voice_id': 'am_onyx', 'file': 'audio/auditions/voice-03.wav'},
        ]
    }), encoding='utf-8')
    (proj / 'audio' / 'voice-selection.json').write_text(json.dumps({'approved': True, 'voice_id': 'af_heart'}), encoding='utf-8')
    (proj / 'audio' / 'narration.wav').write_bytes(b'NAR' * 3000)
    (proj / 'script.json').write_text('{}', encoding='utf-8')
    (proj / 'src' / 'shots.js').write_text('// shots', encoding='utf-8')
    (proj / 'review' / 'prev' / 'frame1.jpg').write_bytes(b'JPG' * 1000)
    (proj / 'renders' / 'draft.mp4').write_bytes(b'MP4' * 5000)
    (proj / 'data' / '_line_0.wav').write_bytes(b'TMP' * 500)

    # Deliverables (5 required) + extra files that cleanup must remove from output/
    for req in C.REQUIRED_DELIVERABLES:
        if req == 'final-video.mp4':
            (out / req).write_bytes(b'FINALMP4' * 10000)
        else:
            (out / req).write_bytes(b'DELIV' * 500)
    (out / 'contact-sheet.png').write_bytes(b'SHEET' * 500)
    (out / 'script.txt').write_text('hello', encoding='utf-8')
    (proj / 'review' / 'quality-report.json').write_text(json.dumps({'passed': True}), encoding='utf-8')
    (out / 'previews' / 'preview-6s.mp4').write_bytes(b'PREV' * 4000)
    return proj, out


def run_tests():
    base = ROOT / 'cache' / '_test_cleanup_fixture'
    proj, out = make_fixture(base)

    # 1. Must block when not approved or revision pending
    assert len(C.check_eligibility(proj, out, approved=False, revision_pending=False)) > 0
    assert len(C.check_eligibility(proj, out, approved=True, revision_pending=True)) > 0

    # 2. Must block protected directories
    assert not C.is_safe_target(ROOT / 'Reference', ROOT)
    assert not C.is_safe_target(ROOT / 'styles', ROOT)
    assert not C.is_safe_target(ROOT / 'memory', ROOT)

    # 3. Dry-run must delete nothing
    dry = C.cleanup(proj, out, dry_run=True, approved=True)
    assert dry['rejected_voice_samples_removed'] == 2
    assert dry['preview_files_removed'] == 2
    assert dry['temp_files_removed'] == 4
    assert (proj / 'audio' / 'auditions' / 'voice-01.wav').exists()

    # 4. Real cleanup
    rep = C.cleanup(proj, out, dry_run=False, approved=True)
    assert rep['rejected_voice_samples_removed'] == 2
    assert rep['preview_files_removed'] == 2
    assert rep['temp_files_removed'] == 4
    assert rep['bytes_recovered'] > 0
    assert sorted(f.name for f in out.iterdir()) == sorted(C.REQUIRED_DELIVERABLES)
    assert not (proj / 'audio' / 'auditions' / 'voice-01.wav').exists()
    assert not (proj / 'audio' / 'auditions' / 'voice-03.wav').exists()
    assert (proj / 'audio' / 'auditions' / 'voice-02.wav').exists()
    assert (proj / 'audio' / 'voice-selection.json').exists()
    assert (proj / 'script.json').exists()
    assert (proj / 'src' / 'shots.js').exists()
    assert (out / 'final-video.mp4').exists()
    assert (out / 'thumbnail.png').exists()
    assert not (out / 'previews').exists()

    # 5. Idempotent repeated run
    rep2 = C.cleanup(proj, out, dry_run=False, approved=True)
    assert rep2['rejected_voice_samples_removed'] == 0
    assert rep2['bytes_recovered'] == 0

    shutil.rmtree(base)
    print('TEST_CLEANUP PASSED (all 5 safety & cleanup assertions verified)')


if __name__ == '__main__':
    run_tests()
