# Workspace Memory — Faceless Shorts Studio

Load this file and `memory/user-preferences.json` at the start of every production session.

## Active Content Plans
- **Plan A (`plans/plan-a-tech/`)**: English Technology, AI, Hardware & Gaming (`tech-cinematic-3d` + hybrid B-roll; gaming visual style pending additional user references).
- **Plan B (`plans/plan-b-stories/`)**: English Cinematic Fictional & Emotional Storytelling (`roblox-dark-mystery`, `roblox-karma-twist`, `roblox-fictional-world`, `voxel-emotional-stories`).
- **Plan C (`plans/plan-c-telugu-history/`)**: Telugu Historical Storytelling (`telugu-history-illustrated`, natural conversational Telugu, Roman Telugu or Telugu-script captions).

## Non-Negotiable Rules
1. **No dashboards/websites/DBs** — operate via Antigravity chat, skills, workflows, and scripts.
2. **Mandatory User-Controlled Voiceover Selection** — never auto-finalize a voice even if approved previously; always run 3–5 auditions (10–15 s) per project/character and wait for explicit approval.
3. **Progressive Word-by-Word Captions** — driven by Faster Whisper word timestamps (`data/words.json`), 3–6 words per group, max 2 lines, pre-measured stable layout, never reveal future words early, clear during pauses.
4. **Preview Gate Before Full Render** — always present 6–10 s preview + frames for approval before full render.
5. **Factual & Licensing Integrity** — label any illustrative benchmarks clearly; log all sources (`sources.txt`) and licenses (`LICENSES.txt`).
6. **Never overwrite existing outputs or reference videos.**
7. **Automatic Post-Production Cleanup & 5-File Output**: After every final video is rendered, QA-checked, exported, and user-approved (with no revision pending), automatically run `scripts/cleanup_project.py` so `output/<plan>/<project>/` contains **only** `final-video.mp4`, `thumbnail.png`, `voiceover.wav`, `youtube-metadata.txt`, and `instagram-metadata.txt`. Present only those 5 deliverable links in the final response.
