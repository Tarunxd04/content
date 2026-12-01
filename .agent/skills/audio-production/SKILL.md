---
name: audio-production
description: Mandatory user-controlled voiceover audition, selection, pronunciation dictionary, narration generation, and audio mixing/ducking workflow for Plans A, B, and C.
---

# Audio & Voiceover Production Skill

## Activation
Always activate during **Stage 2 (Voice Audition & Selection)** and **Stage 3/4 (Audio Mixing & QA)** for every new video in Plan A, B, or C.

## Mandatory Rules
1. **Never auto-finalize a voice** even if the user approved it in an earlier project.
2. Generate **3–5 genuinely different 10–15 s audition samples** from the same representative script segment into `<project>/audio/auditions/voice-01.wav` .. `voice-05.wav` + `voice-comparison.json`.
3. Present playable file paths + metadata (voice name, model, gender, accent, narration style, emotional tone, speed, provider).
4. **Wait for explicit user selection** before generating full `audio/narration.wav` (`voice-selection.json`).
5. Present complete narration for approval before alignment (`scripts/words.py`) and rendering.

## Plan-Specific Providers
- **Plan A / B (English)**: `scripts/voice.py` (`kokoro-onnx` local Kokoro-82M). For Plan B multi-character stories, audition each speaking character separately (`audio/characters/`).
- **Plan C (Telugu)**: `engines/audio/telugu_tts.py` (separate from English Kokoro; uses `plans/plan-c-telugu-history/pronunciation.json`). Always disclose if fewer than 3 distinct Telugu voices are available.

## Mixing & QA
- Music bed ducked to `-31 dB` under normalized `-19 dB` narration; peak mastered to `-1.0 dBFS`.
- Validate with `scripts/validate_project.py` (`mean_volume_db` within `[-32, -10]`, `max_volume_db <= -0.3`, zero clipping).
