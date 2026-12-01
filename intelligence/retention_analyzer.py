"""Editorial Retention & Pacing Analyzer for script.json."""
import argparse, json, re
from pathlib import Path

FILLER_PATTERNS = [
    r'\bwelcome back\b', r'\bhey guys\b', r'\bin today\'s video\b',
    r'\bdon\'t forget to like\b', r'\bsubscribe\b', r'\blet\'s dive right in\b',
]


def analyze_script(script_path: Path) -> dict:
    data = json.loads(script_path.read_text(encoding='utf-8'))
    lines = data.get('lines', [])
    words = [w for ln in lines for w in ln.get('text', '').split() if w.strip()]
    est_dur = round(len(words) / (2.75 * float(data.get('speed', 1.0))) + len(lines) * 0.25, 2)
    hook = lines[0]['text'] if lines else ''
    fillers = [pat for pat in FILLER_PATTERNS if any(re.search(pat, ln.get('text', ''), re.I) for ln in lines)]
    long_lines = [{'i': i, 'words': len(ln.get('text', '').split())} for i, ln in enumerate(lines) if len(ln.get('text', '').split()) > 16]
    return {
        'title': data.get('title', ''),
        'line_count': len(lines),
        'word_count': len(words),
        'estimated_duration_s': est_dur,
        'hook_has_question_or_contrast': bool(re.search(r'[?!]|never|why|how|secret|mistake|truth', hook, re.I)),
        'filler_hits': fillers,
        'long_lines_over_16_words': long_lines,
        'has_sources': bool(data.get('sources')),
    }


if __name__ == '__main__':
    ap = argparse.ArgumentParser()
    ap.add_argument('script_json')
    a = ap.parse_args()
    print(json.dumps(analyze_script(Path(a.script_json)), indent=2, ensure_ascii=False))
