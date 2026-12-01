---
name: reference-analysis
description: Analyzes reference MP4 videos in Reference/ using FFmpeg scene detection, frame sampling, palette extraction, and Faster Whisper transcription.
---
# Reference Analysis Skill
- Run `scripts/py scripts/analyze_reference.py` (or `--file <path> --plan <plan-a|plan-b|plan-c> --category <cat>`).
- Inspect `Reference/analysis/<slug>/contact-sheet.jpg` with `read_file` and review `profile.json`.
- Never overwrite existing reference files or claim unverified observations.
