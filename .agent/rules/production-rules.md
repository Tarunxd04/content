# Production Rules (Antigravity Workspace)

1. Load `memory/MEMORY.md`, `memory/user-preferences.json`, and `config/global.json` at the start of every production session.
2. **Three Independent Plans**: Keep Plan A (`plans/plan-a-tech/`), Plan B (`plans/plan-b-stories/`), and Plan C (`plans/plan-c-telugu-history/`) visually and editorially separate. Never mix identities without explicit user approval.
3. **Mandatory User-Controlled Voiceover Selection**:
   - NEVER automatically finalize a voice for any new video, even if the user approved that voice in a previous project.
   - Always generate 3–5 playable 10–15 s audition samples in `<project>/audio/auditions/` and wait for explicit user approval.
   - For Plan B multi-character stories, audition each speaking character separately.
   - For Plan C Telugu history, use a Telugu-capable TTS provider (`engines/audio/telugu_tts.py`) and verify pronunciation.
4. **Progressive Word-by-Word Captions**: Driven by actual word-level timestamps (`data/words.json`), 3–6 words per group, max 2 lines, pre-measured stable layout, never reveal future words early, clear during pauses.
5. **Pre-Render Preview Gate**: Always present a 6–10 s preview + representative frames for approval before full rendering.
6. **Automatic Post-Production Cleanup**: After final video rendering, QA pass (`validate_project.py`), deliverable export, and user approval (with no active revision pending), automatically run `scripts/py scripts/cleanup_project.py <project_dir> --out-dir <output_dir> --approved`. Never delete protected directories (`Reference/`, `styles/`, `assets/`, `config/`, `memory/`, `engines/`, `.agent/`).
7. **No Dashboards / No Auto-Publish**: Operate strictly via Antigravity chat, skills, workflows, and CLI scripts.
