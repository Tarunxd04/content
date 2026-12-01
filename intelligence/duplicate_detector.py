"""Duplicate Topic & Story Detector across Plans A, B, C and memory/published-content.json."""
import argparse, json, re
from difflib import SequenceMatcher
from pathlib import Path

norm = lambda s: re.sub(r'[^a-z0-9\s]+', '', s.lower()).strip()


def load_existing(root: Path) -> list[dict]:
    items = []
    for p in [
        root / 'plans/plan-a-tech/topic-bank.json',
        root / 'plans/plan-c-telugu-history/topic-bank.json',
    ]:
        if p.exists():
            for t in json.loads(p.read_text(encoding='utf-8')).get('topics', []):
                items.append({'source': str(p.as_posix()), 'title': t.get('title', '')})
    sb = root / 'plans/plan-b-stories/story-bank.json'
    if sb.exists():
        for s in json.loads(sb.read_text(encoding='utf-8')).get('stories', []):
            items.append({'source': str(sb.as_posix()), 'title': s.get('title', '')})
    pub = root / 'memory/published-content.json'
    if pub.exists():
        data = json.loads(pub.read_text(encoding='utf-8'))
        for key in ('published', 'ready_for_manual_upload'):
            for e in data.get(key, []):
                items.append({'source': 'memory/published-content.json', 'title': e.get('title', '')})
    return items


def check_duplicate(candidate: str, root: Path = Path('.'), threshold: float = 0.72) -> dict:
    cn = norm(candidate)
    matches = []
    for item in load_existing(root):
        tn = norm(item['title'])
        if not tn:
            continue
        ratio = SequenceMatcher(None, cn, tn).ratio()
        if ratio >= threshold:
            matches.append({'title': item['title'], 'source': item['source'], 'similarity': round(ratio, 3)})
    return {'candidate': candidate, 'is_duplicate': len(matches) > 0, 'matches': matches}


if __name__ == '__main__':
    ap = argparse.ArgumentParser()
    ap.add_argument('title')
    ap.add_argument('--threshold', type=float, default=0.72)
    a = ap.parse_args()
    print(json.dumps(check_duplicate(a.title, Path('.'), a.threshold), indent=2))
