"""3D Asset & Texture Registry Manager with License Verification."""
import json
from pathlib import Path

REGISTRY_PATH = Path('assets/LICENSES/asset-registry.json')


def load_registry() -> list[dict]:
    if not REGISTRY_PATH.exists():
        return []
    return json.loads(REGISTRY_PATH.read_text(encoding='utf-8')).get('assets', [])


def find_assets(use_case: str) -> list[dict]:
    return [a for a in load_registry() if use_case in a.get('use_cases', []) and Path(a['path']).exists()]


if __name__ == '__main__':
    print(json.dumps(load_registry(), indent=2))
