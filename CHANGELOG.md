# Changelog

## 2.0.0 — 2026-12-01
- Upgraded workspace into a modular 3-plan production studio:
  - **Plan A**: Technology, AI, Hardware & Gaming (`plans/plan-a-tech/`, `tech-cinematic-3d`)
  - **Plan B**: Cinematic Fictional & Emotional Storytelling (`plans/plan-b-stories/`, 4 voxel/block styles)
  - **Plan C**: Telugu Historical Storytelling (`plans/plan-c-telugu-history/`, `telugu-history-illustrated`, Telugu TTS support)
- Added Reference Video Intelligence (`scripts/analyze_reference.py`) and analyzed all 6 supplied reference videos.
- Added centralized `config/`, persistent `memory/`, `.agent/rules/`, `.agent/skills/` (including mandatory voiceover audition skill), and `.agent/workflows/`.
- Added shared `intelligence/`, `engines/`, `tests/`, and automated QA validator (`scripts/validate_project.py`).
- Preserved all 10 existing styles and existing `output/` renders.
