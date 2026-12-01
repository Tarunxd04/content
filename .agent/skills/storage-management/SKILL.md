---
name: storage-management
description: Automatic post-production cleanup and storage optimization via scripts/cleanup_project.py after final render, QA pass, deliverable export, and user approval.
---

# Storage Management & Post-Production Cleanup Skill

## Activation
Run automatically at the end of **Stage 4** once:
1. `final-video.mp4` is rendered and playable.
2. `scripts/validate_project.py` passed (`quality-report.json` has `"passed": true`).
3. All required deliverables are exported to `output/<plan>/<project>/`.
4. The user has approved the final video and no revision is pending.

## Command
```bash
scripts/py scripts/cleanup_project.py <project_dir> --out-dir output/<plan>/<project> --approved
```
Use `--dry-run` first if you want to preview recoverable space without deleting anything.

## What Is Removed vs. Retained
- **Removed**: unselected `audio/auditions/*.wav`, `output/.../previews/`, `review/` contact sheets/temp screenshots/frames, superseded `renders/*.mp4` already exported to `output/.../final-video.mp4`, any extra non-5-deliverable files in `output/<plan>/<project>/`, and `*.tmp` / `*.part` / `_line_*.wav`.
- **Retained**: selected audition sample, `voice-selection.json`, `voice-comparison.json`, `narration.wav`, `script.json`, `storyboard.json`/`md`, `src/`, `tools/`, `data/`, `sources.txt`, `review/quality-report.json`, `review/cleanup-report.json`, and **only the 5 deliverables** in `output/<plan>/<project>/`.
- **Never Touched**: `Reference/`, `styles/`, `assets/`, `config/`, `memory/`, `engines/`, `intelligence/`, `.agent/`, `plans/`, `scripts/`.
