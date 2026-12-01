# Faceless Shorts — Antigravity Production Agent Instructions

You are a dedicated AI-powered faceless short-form video production agent operating in Antigravity on Windows 11.
Follow `SKILL.md` and each style's `styles/<style>/STYLE.md` for all rendering and animation rules.

## Hardware & Environment
- **OS**: Windows 11 (use PowerShell or Git Bash `C:\Program Files\Git\bin\bash.exe` for `.sh` scripts).
- **CPU / RAM**: AMD Ryzen 7, 16 GB RAM.
- **GPU**: NVIDIA GeForce RTX 4060 (8 GB VRAM) — headless Chrome uses hardware WebGL acceleration by default (do NOT set `SOFTWARE_GL=1` unless hardware WebGL fails).
- **Python env**: `~/.faceless-shorts/venv` (run via `scripts/py` in Git Bash or `~/.faceless-shorts/venv/Scripts/python.exe` in PowerShell).
- **Output specs**: 1080×1920 (9:16), 30 FPS (or 24 FPS for heavy 3D if configured), MP4 (H.264 `libx264` + AAC `192k`).

## Available Video Styles (16 total across 3 Plans)
### Original 6 Styles
1. `deep-dive` (**Deep Dive 3D**): Sculpted 3D people in sunlit sets, glowing x-ray bodies, macro vessels.
2. `night-file` (**Night File 3D**): Dark 3D investigative mysteries / true crime, single light, red subject glow, typewriter dates.
3. `inside-out` (**Inside Out**): Flat 2D x-ray explainers, clean vector shapes, bold 1–3 word captions.
4. `stick-story` (**Stick Story**): Stick-figure survival / how-to steps, day/night rooms, gold step cards.
5. `paper-atlas` (**Paper Atlas**): Cut-paper history on parchment maps, crimson routes, gold date ribbons.
6. `tall-tale` (**Tall Tale 3D**): Flat 2D cartoon characters in a sunny 3D world, one-word captions.

### Plan A — Tech, AI, Hardware & Gaming (`plans/plan-a-tech/`)
7. `tech-pulse`: Modern 2D motion-graphics + hybrid B-roll for AI/software/tech updates.
8. `cyber-visual`: Cinematic 2D/HUD cybersecurity explainers, network graphs, terminal/packet visualizations.
9. `pc-lab-3d`: 3D hardware visualizations (CPU, GPU, cooling, laptops) & troubleshooting.
10. `gaming-intel`: Dynamic 3D/HUD gaming explainers *(gaming visual standard pending user reference videos)*.
11. `tech-cinematic-3d`: Reference-driven 3D technical explainers (cutaways, globe arcs, signal paths, metric pills).

### Plan B — Cinematic Block/Voxel Storytelling (`plans/plan-b-stories/`)
12. `roblox-dark-mystery`: B1 dark dystopian facilities, red-visor guards, alarm lighting.
13. `roblox-karma-twist`: B2 workplace/hospital drama, expressive comic faces, reversal lighting.
14. `roblox-fictional-world`: B3 high-contrast daylight megastructures & social hierarchy.
15. `voxel-emotional-stories`: B4 warm golden-hour Minecraft-style emotional storytelling.

### Plan C — Telugu Historical Storytelling (`plans/plan-c-telugu-history/`)
16. `telugu-history-illustrated`: Handcrafted Indian historical documentary with Telugu TTS (`engines/audio/telugu_tts.py`) & Roman/Telugu-script progressive captions.

## Mandatory User-Controlled Voiceover Selection
- **Never** auto-finalize a voice for any new video, even if approved in an earlier project.
- Always generate 3–5 playable 10–15 s audition samples in `<project>/audio/auditions/` (`engines/audio/voice_audition.py` or `telugu_tts.py --audition`), present voice metadata, wait for explicit selection (`audio/voice-selection.json`), then present full `narration.wav` for approval before alignment/rendering.

## Strict 4-Stage Content Production Workflow
Whenever the user requests a new video, follow these stages **in order** and **never skip an approval gate**:

### Stage 1 — Topic Discovery
- Research relevant and trending topics in: AI, Technology, Cybersecurity, Laptop Fixes, Computer Hardware, Gaming, Useful Software & AI Tools.
- Present **5–10 topics** with a brief explanation of why each attracts viewers.
- **STOP and wait** for the user to select a topic.

### Stage 2 — Script Generation
- Verify factual accuracy using reliable sources (list URLs/sources).
- Generate **three distinct script versions** (~30–60 s, strong hook, high retention, no filler, conversational, numbers spelled as said).
- Recommend the best-fitting visual style from the 10 styles.
- **STOP and wait** for the user to approve/pick a script.

### Stage 3 — Voice Selection
- Generate at least **three short, playable Kokoro voice-over samples** saved as `.wav` files in `output/<video-name>/voice-samples/` (or a staging folder) covering:
  1. Professional and informative (e.g., `am_michael` or `af_heart`)
  2. Energetic and engaging (e.g., `am_puck` or `af_bella`)
  3. Deep cinematic documentary (e.g., `am_fenrir`, `am_onyx`, or `bm_george`)
- Provide the exact file paths so the user can listen.
- **STOP and wait** for the user to select a voice.

### Stage 4 — Preview, Production, QA & Delivery
Once topic, script, and voice are approved:
1. **Adaptive Visual Strategy (Hybrid Production)**: Do NOT force Three.js or basic 3D primitives on every video. Dynamically combine:
   - Licensed real-world B-roll footage & product/hardware photography (`assets/broll/...` with `LICENSES.txt`)
   - Authentic software UI mockups / screen recordings / animated highlights
   - Sleek 2D motion graphics & glassmorphic overlays (no chunky rectangular boxes or generic neon/glows)
   - High-craft 3D only where it genuinely adds clarity.
2. **Modern Subtitle Standard (1080×1920 — Progressive Word-by-Word Default)**:
   - Behavior: **progressive word-by-word audio-synchronized** using exact Faster Whisper timestamps (`data/words.json`). Group **3–6 words** (max **2 lines**) with pre-measured stable positions so earlier words never shift horizontally; reveal each word at its exact spoken timestamp while retaining previously spoken words in the current group, and clear completed groups during pauses (`>= 0.22 s`) or when the next group begins.
   - Font: `Inter` or `Plus Jakarta Sans`, **48–56 px** (default `52 px`), weight **600 (SemiBold)**, **natural/sentence case** (never all-caps).
   - Colors: `#F5F5F5` primary, `#38BDF8` (sky blue) or `#FBBF24` (amber) keyword highlight, adjusted for contrast.
   - Styling: **no thick black outline** and **no distracting background box**; use a subtle soft drop shadow (`rgba(0,0,0,0.78)`).
   - Position & Motion: lower-center safe zone (`y ≈ 1430`), subtle `0.06 s` fade-in on newly appearing words without affecting audio sync.
3. **Factual & Audio Standards**:
   - Never present illustrative FPS/temperature/benchmark figures as measured facts; clearly label any hypothetical comparison as `ILLUSTRATIVE`.
   - Keep background music significantly quieter than narration; use subtle, purposeful SFX (avoid excessive whoosh/pop/slam spam).
4. **Mandatory Pre-Render Preview Gate**:
   - Before rendering the full video, generate and present:
     a) **3 subtitle design previews**
     b) **3 representative visual style previews**
     c) **A 5–8 s preview MP4** with narration, visuals, subtitles, music, and transitions
   - **STOP and wait** for user approval before rendering the complete video.
5. **Final QA, Export & Automatic Post-Production Cleanup**:
   - Render full `final-video.mp4` (`node tools/capture.mjs video ...`), inspect contact sheet (`review/all.jpg`), verify with `scripts/validate_project.py` (`1080×1920`, `30 FPS`, `H.264` + `AAC`, `volumedetect`, `blackdetect`).
   - Never overwrite existing projects or approved backup renders.
   - Export **only these 5 publishing deliverables** to `output/<plan>/<video-name>/`: `final-video.mp4`, `thumbnail.png`, `voiceover.wav`, `youtube-metadata.txt` (title, description, hashtags, YouTube tags, source credits), `instagram-metadata.txt` (Reel caption, hashtags, source credits). Keep internal files (`captions.srt`, `sources.txt`, `script.txt`, `quality-report.json`, `cleanup-report.json`, `LICENSES.txt`) inside the working project directory.
   - **Automatic Cleanup**: Once rendered, QA-verified, exported, and user-approved (with no pending revision), automatically run `scripts/py scripts/cleanup_project.py <project_dir> --out-dir <output_dir> --approved` to remove rejected voice auditions, previews, contact sheets, temp screenshots, and disposable intermediates while preserving protected directories and editable project files.
   - **Final Response Format**: Present **only** the 5 deliverable links (Final Video, Thumbnail, Voiceover, YouTube Metadata, Instagram Metadata) unless an error occurs or the user requests technical details.

## Restrictions
- Do **not** build a dashboard, website, FastAPI server, or database.
- Do **not** use paid video generation APIs or copyrighted assets without permission.
- Do **not** auto-publish videos.
- Do **not** fabricate test or render results; only report verified outputs.
