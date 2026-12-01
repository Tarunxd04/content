"""Export the 5 publishing-ready deliverables into output/<plan>/<project>/:
  1. final-video.mp4
  2. thumbnail.png
  3. voiceover.wav
  4. youtube-metadata.txt
  5. instagram-metadata.txt

Internal files (captions.srt, sources.txt, script.txt, LICENSES.txt) are kept inside the project directory.

Usage:
  scripts/py scripts/export_deliverables.py <project_dir> <video-name> [--out-root output/plan-a] [--video renders/out.mp4] [--thumb review/thumb/t.jpg] [--force]
"""
import argparse, json, shutil
from pathlib import Path


def fmt_srt_time(sec: float) -> str:
    ms = max(0, int(round(sec * 1000)))
    h, ms = divmod(ms, 3600_000)
    m, ms = divmod(ms, 60_000)
    s, ms = divmod(ms, 1000)
    return f"{h:02d}:{m:02d}:{s:02d},{ms:03d}"


def build_srt(words_path: Path, lines_path: Path) -> str:
    if lines_path.exists():
        lines = json.loads(lines_path.read_text(encoding='utf-8')).get('lines', [])
        return "\n".join(
            f"{idx}\n{fmt_srt_time(ln['start'])} --> {fmt_srt_time(ln['end'])}\n{ln['text'].strip()}\n"
            for idx, ln in enumerate(lines, 1)
        )
    if words_path.exists():
        words = json.loads(words_path.read_text(encoding='utf-8'))
        return "\n".join(
            f"{idx}\n{fmt_srt_time(w['s'])} --> {fmt_srt_time(w['e'])}\n{w['w']}\n"
            for idx, w in enumerate(words, 1)
        )
    return ""


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('project')
    ap.add_argument('name')
    ap.add_argument('--video', default='')
    ap.add_argument('--thumb', default='')
    ap.add_argument('--out-root', default='output')
    ap.add_argument('--force', action='store_true')
    a = ap.parse_args()

    P = Path(a.project).resolve()
    out = Path(a.out_root).resolve() / a.name
    if out.exists() and not a.force:
        raise SystemExit(f"Output folder already exists: {out} (pass --force to overwrite)")
    out.mkdir(parents=True, exist_ok=True)

    script = json.loads((P / 'script.json').read_text(encoding='utf-8'))
    lines = script.get('lines', [])
    title = script.get('title', a.name)
    sources = script.get('sources', [])
    src_list = sources if isinstance(sources, list) else [str(sources)]
    src_block = '\n'.join(f"- {s}" for s in src_list) if src_list else "- None"

    # Internal project records
    (P / 'data').mkdir(parents=True, exist_ok=True)
    (P / 'data' / 'captions.srt').write_text(build_srt(P / 'data/words.json', P / 'data/lines.json'), encoding='utf-8')
    (P / 'sources.txt').write_text('\n'.join(str(s) for s in src_list) + '\n', encoding='utf-8')
    (P / 'script.txt').write_text('\n'.join(ln['text'] for ln in lines) + '\n', encoding='utf-8')

    # 1. final-video.mp4
    vp = (P / a.video) if a.video else next(iter(sorted((P / 'renders').glob('*.mp4'), key=lambda p: p.stat().st_mtime, reverse=True)), None)
    if vp and vp.exists():
        shutil.copy2(vp, out / 'final-video.mp4')

    # 2. thumbnail.png (copy if already .png; otherwise caller converts via ffmpeg)
    if a.thumb and (P / a.thumb).exists() and a.thumb.lower().endswith('.png'):
        shutil.copy2(P / a.thumb, out / 'thumbnail.png')

    # 3. voiceover.wav
    vo = P / 'audio/narration.wav'
    if not vo.exists():
        vo = P / 'data/narration.wav'
    if vo.exists():
        shutil.copy2(vo, out / 'voiceover.wav')

    # 4. youtube-metadata.txt
    yt = out / 'youtube-metadata.txt'
    if not yt.exists() or a.force:
        yt.write_text(
            f"Video Title: {title}\n\n"
            f"Description:\n{title}\n\n"
            f"Hashtags:\n#shorts #tech\n\n"
            f"YouTube Tags:\nshorts, technology, explainer\n\n"
            f"Source Credits:\n{src_block}\n",
            encoding='utf-8',
        )

    # 5. instagram-metadata.txt
    ig = out / 'instagram-metadata.txt'
    if not ig.exists() or a.force:
        ig.write_text(
            f"Reel Caption:\n{title}\n\n"
            f"Hashtags:\n#reels #tech\n\n"
            f"Source Credits:\n{src_block}\n",
            encoding='utf-8',
        )

    print(f"Exported 5 deliverables to {out}")


if __name__ == '__main__':
    main()
