"""Structured Storyboard Generator from script.json and data/lines.json."""
import argparse, json
from pathlib import Path


def generate_storyboard(project_dir: Path, plan: str = 'plan-a', visual_method: str = 'hybrid'):
    script = json.loads((project_dir / 'script.json').read_text(encoding='utf-8'))
    lines_file = project_dir / 'data/lines.json'
    timed = json.loads(lines_file.read_text(encoding='utf-8')).get('lines', []) if lines_file.exists() else []

    scenes = []
    for i, ln in enumerate(script.get('lines', [])):
        t0 = timed[i]['start'] if i < len(timed) else round(i * 3.0, 2)
        t1 = timed[i]['end'] if i < len(timed) else round((i + 1) * 3.0, 2)
        scenes.append({
            'scene_id': f'S{i+1:02d}',
            'start_s': t0,
            'end_s': t1,
            'narration': ln['text'],
            'visual_method': ln.get('visual_method', visual_method),
            'visual_description': ln.get('visual', 'Scene matched to narration'),
            'assets_required': ln.get('assets', []),
            'animation_requirements': ln.get('animation', 'Smooth push-in + reveal on keyword'),
            'camera_direction': ln.get('camera', 'Slow push-in'),
            'lighting': ln.get('lighting', 'Plan default'),
            'transition': ln.get('transition', 'cross_dissolve'),
            'subtitle_placement': 'lower_center_safe_zone (y=1430)',
            'audio_cues': ln.get('cues', []),
        })

    (project_dir / 'storyboard.json').write_text(json.dumps({'title': script.get('title', ''), 'plan': plan, 'scenes': scenes}, indent=2, ensure_ascii=False), encoding='utf-8')
    md_lines = [f"# Storyboard — {script.get('title', '')} ({plan})\n"]
    for s in scenes:
        md_lines.append(f"## {s['scene_id']} ({s['start_s']:.2f}s–{s['end_s']:.2f}s) [{s['visual_method']}]")
        md_lines.append(f"- **Narration:** {s['narration']}")
        md_lines.append(f"- **Visual:** {s['visual_description']} | **Camera:** {s['camera_direction']} | **Transition:** {s['transition']}\n")
    (project_dir / 'storyboard.md').write_text('\n'.join(md_lines), encoding='utf-8')
    print(f'Generated {project_dir / "storyboard.json"} and storyboard.md ({len(scenes)} scenes)')


if __name__ == '__main__':
    ap = argparse.ArgumentParser()
    ap.add_argument('project_dir')
    ap.add_argument('--plan', default='plan-a')
    ap.add_argument('--method', default='hybrid')
    a = ap.parse_args()
    generate_storyboard(Path(a.project_dir), a.plan, a.method)
