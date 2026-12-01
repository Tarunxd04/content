# Workflow: Create Video (4-Stage Approval Pipeline)

1. **Stage 1 — Content Planning**:
   - Select Plan A, B, or C and load its `PLAN.md` + `memory/MEMORY.md`.
   - Run topic/story discovery (`intelligence/topic_discovery.py` / `story_analyzer.py`), check `duplicate_detector.py`, and present options. **Wait for selection.**
   - Research/verify facts (`source_verifier.py`) or build story + emotion map (`emotion_mapper.py`), present script options. **Wait for approval.**
2. **Stage 2 — Creative Direction**:
   - Select reference profile (`Reference/analysis/reference-index.json`), build storyboard (`scripts/create_storyboard.py`), and prepare visual/character direction.
   - Generate 3–5 playable 10–15 s voice auditions (`audio/auditions/voice-01.wav` .. `voice-comparison.json`). **Wait for voice selection.**
   - Generate full `audio/narration.wav`, present for approval, then run word alignment (`scripts/words.py`).
3. **Stage 3 — Preview & Production**:
   - Render 6–10 s preview (`scripts/render_preview.py`), inspect frames, and present to user. **Wait for preview approval.**
   - Render complete 1080×1920 30 FPS MP4 (`node tools/capture.mjs video ...`).
4. **Stage 4 — Quality Assurance & Delivery**:
   - Run `scripts/validate_project.py` (writes `quality-report.json`), inspect `contact-sheet.png` via `read_file`.
   - Generate up to 3 thumbnail concepts if requested, platform metadata (`youtube-metadata.txt`, `instagram-metadata.txt`, `metadata.txt`), and export to `output/<plan>/<project>/`.
   - Obtain final video approval, then run `scripts/py scripts/cleanup_project.py <project_dir> --out-dir output/<plan>/<project> --approved` so `output/<plan>/<project>/` contains **only the 5 deliverables** (`final-video.mp4`, `thumbnail.png`, `voiceover.wav`, `youtube-metadata.txt`, `instagram-metadata.txt`), and present only those 5 links.
