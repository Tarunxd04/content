---
name: content-director
description: Orchestrates the 4-stage Plan A/B/C video production pipeline, loading workspace memory, enforcing approval gates, and preventing duplicate topics or stories.
---

# Content Director Skill

1. Load `memory/MEMORY.md`, `memory/user-preferences.json`, and `config/global.json`.
2. Route to Plan A (`plans/plan-a-tech/PLAN.md`), Plan B (`plans/plan-b-stories/PLAN.md`), or Plan C (`plans/plan-c-telugu-history/PLAN.md`).
3. Run `intelligence/duplicate_detector.py` against `topic-bank.json` / `story-bank.json` / `published-content.json`.
4. Enforce all 4 approval gates: Topic/Story → Script → Voice Audition + Narration → 6–10 s Preview → Final Render, QA, Cleanup & 5-Deliverable Export (`final-video.mp4`, `thumbnail.png`, `voiceover.wav`, `youtube-metadata.txt`, `instagram-metadata.txt`).
5. Update `memory/feedback-history.jsonl` and `memory/voice-preferences.json` whenever the user approves or rejects a creative choice.
