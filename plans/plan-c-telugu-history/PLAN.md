# Plan C — Telugu Historical Storytelling

- **Language**: Natural conversational Telugu (never stiff textbook translation)
- **Primary Reference**: `Reference/plan-c/telugu-history/Story Telling ref1.mp4` (analyzed in `Reference/analysis/plan-c-telugu-history-story-telling-ref1/profile.json`)
- **Visual Style**: `telugu-history-illustrated` — handcrafted 2D illustrated documentary (reusing `paper-atlas` layered parchment/map primitives): warm cream/sepia/forest-green/gold palette, Indian architecture & temples, period-accurate attire, stamps/seals/manuscripts, layered parallax, day-to-night transitions.
- **Historical Accuracy**: Verify every date, person, and monument against archaeological/museum/reputable sources; clearly distinguish established fact vs. legend/mythological account.
- **Telugu TTS & Subtitles**:
  - Dedicated Telugu TTS provider (`engines/audio/telugu_tts.py`, separate from English Kokoro) — test pronunciation before finalizing; use `plans/plan-c-telugu-history/pronunciation.json`.
  - Support both **Roman Telugu** (reference default) and **Telugu-script** progressive word-by-word captions.
