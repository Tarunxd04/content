# Plan B — Cinematic Fictional & Emotional Storytelling

- **Language**: English
- **Primary References** (analyzed independently in `Reference/analysis/`):
  - **B1 Dark Mystery**: `Story Telling Roblox Method ref1.mp4` → `roblox-dark-mystery` (dark concrete facilities, red-visor guards, dramatic overhead & close-up cuts, red alarm lighting)
  - **B2 Karma & Plot Twists**: `Story telling roblox ref2.mp4` → `roblox-karma-twist` (hospital/office interiors, expressive comic faces, diegetic phone/email inserts, lighting shift at reversal)
  - **B3 Fictional Worlds**: `Story Telling Roblox nethod ref3.mp4` → `roblox-fictional-world` (high-contrast daylight, towering megastructures vs. slums, social hierarchy crowds)
  - **B4 Emotional Voxel**: `Story telling roblox method ref4.mp4` → `voxel-emotional-stories` (Minecraft-style voxel sets, rain/autumn/sunset/snow atmospheres, gentle expressive faces, warm nostalgia)
- **Requirements**:
  - Story Intelligence (`intelligence/story_analyzer.py` + `emotion_mapper.py`) before animation: hook, believable protagonist, world/conflict, logical motivation, scene-level emotion map, satisfying ending.
  - Reusable character definitions (`engines/characters/`) with consistent ID, face, hair, clothing, proportions, actions (walk, sit, talk, react), and per-character voice auditions.
  - Prevent duplicate stories via `plans/plan-b-stories/story-bank.json`.
