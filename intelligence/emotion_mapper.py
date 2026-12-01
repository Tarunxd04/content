"""Scene-Level Emotion Mapper for Plan B Cinematic Storytelling."""
import argparse, json
from pathlib import Path

EMOTION_PRESETS = {
    'mystery':   {'expression': 'wide_alert', 'posture': 'tense_lean', 'camera': 'slow_push_in', 'lighting': 'low_key_cool', 'music': 'tension'},
    'fear':      {'expression': 'shock', 'posture': 'recoil', 'camera': 'dutch_tight', 'lighting': 'red_alarm_rim', 'music': 'tension'},
    'sadness':   {'expression': 'downcast', 'posture': 'slumped', 'camera': 'wide_isolated', 'lighting': 'rain_blue_desat', 'music': 'melancholy'},
    'betrayal':  {'expression': 'angry_grit', 'posture': 'rigid_stand', 'camera': 'ots_closeup', 'lighting': 'harsh_contrast', 'music': 'tension'},
    'hope':      {'expression': 'soft_smile', 'posture': 'open_relaxed', 'camera': 'warm_orbit', 'lighting': 'golden_hour', 'music': 'bed'},
    'triumph':   {'expression': 'smug_calm', 'posture': 'upright', 'camera': 'low_angle_push', 'lighting': 'bright_key', 'music': 'bed'},
}


def build_emotion_map(scenes: list[dict]) -> list[dict]:
    mapped = []
    for idx, sc in enumerate(scenes):
        emo = sc.get('emotion', 'mystery').lower()
        preset = EMOTION_PRESETS.get(emo, EMOTION_PRESETS['mystery'])
        mapped.append({
            'scene_id': sc.get('id', f'S{idx+1:02d}'),
            'character_emotion': emo,
            'intensity': sc.get('intensity', 0.6),
            'audience_emotion': sc.get('audience_emotion', emo),
            'facial_expression': sc.get('expression', preset['expression']),
            'body_posture': sc.get('posture', preset['posture']),
            'character_movement': sc.get('movement', 'idle_breathe'),
            'camera_framing': sc.get('framing', 'medium'),
            'camera_movement': sc.get('camera', preset['camera']),
            'lighting': sc.get('lighting', preset['lighting']),
            'environment': sc.get('environment', 'interior'),
            'music': sc.get('music', preset['music']),
            'sfx': sc.get('sfx', []),
            'transition_next': sc.get('transition', 'cross_dissolve'),
        })
    return mapped


if __name__ == '__main__':
    ap = argparse.ArgumentParser()
    ap.add_argument('scenes_json')
    a = ap.parse_args()
    data = json.loads(Path(a.scenes_json).read_text(encoding='utf-8'))
    print(json.dumps(build_emotion_map(data), indent=2))
