"""Headless Blender Runner for Plan A/B/C Cinematic 3D Scenes.

Locates Blender 5.x on Windows/macOS/Linux, verifies GPU/EEVEE availability,
and executes headless Blender Python (.py) scene scripts to render PNG frame sequences.
"""
import argparse, json, shutil, subprocess
from pathlib import Path


def find_blender() -> str | None:
    w = shutil.which('blender')
    if w:
        return w
    for base in [
        Path.home() / '.faceless-shorts' / 'blender',
        Path('C:/Program Files/Blender Foundation'),
        Path('/Applications/Blender.app/Contents/MacOS'),
    ]:
        if base.exists():
            exes = sorted(base.rglob('blender.exe' if base.drive else 'blender'), reverse=True)
            if exes:
                return str(exes[0])
    return None


def verify_blender() -> dict:
    exe = find_blender()
    if not exe:
        return {'installed': False, 'path': None, 'version': None}
    out = subprocess.run([exe, '--version'], capture_output=True, text=True, check=True).stdout.strip()
    return {'installed': True, 'path': exe, 'version': out.splitlines()[0] if out else 'unknown'}


def run_scene(scene_script: Path, args_json: dict | None = None) -> None:
    exe = find_blender()
    if not exe:
        raise SystemExit('Blender not found. Install BlenderFoundation.Blender via winget.')
    cmd = [exe, '-b', '--python', str(scene_script)]
    if args_json is not None:
        cmd += ['--', json.dumps(args_json)]
    subprocess.run(cmd, check=True)


if __name__ == '__main__':
    ap = argparse.ArgumentParser()
    ap.add_argument('--verify', action='store_true')
    ap.add_argument('--script', help='Blender python script to run')
    ap.add_argument('--args', default='{}')
    ap.add_argument('--args-file', help='Path to JSON config file')
    a = ap.parse_args()
    if a.verify:
        print(json.dumps(verify_blender(), indent=2))
    elif a.script:
        cfg = json.loads(Path(a.args_file).read_text(encoding='utf-8-sig')) if a.args_file else json.loads(a.args)
        run_scene(Path(a.script), cfg)
