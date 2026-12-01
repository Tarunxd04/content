# Workflow: Revise Video (Incremental)

1. Identify only the affected shots/layers (`src/shots.js`, `src/core/captions.js`, or `audio/`).
2. Preserve all approved portions, `narration.wav`, `words.json`, and previous `output/` exports (save as `-v2`, `-v3`, etc.).
3. Re-render a 6–10 s preview of the changed segment if visual/subtitle behavior changed, obtain approval, then re-render full MP4 and re-run `scripts/validate_project.py`.
4. Do NOT run `cleanup_project.py` while a revision is pending; run cleanup only after the revised final video passes QA and receives user approval.
