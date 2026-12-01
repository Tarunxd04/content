# Production Lessons Learned

1. **Windows UTF-8 I/O**: Always pass `encoding='utf-8'` to `Path.read_text()` and `Path.write_text()` in Python scripts to avoid `cp1252` crashes.
2. **Windows PyAV Application Control**: Windows Application Control blocks `av._core`; decode audio via `ffmpeg` and stub `sys.modules['av']` before importing `faster_whisper`.
3. **FFmpeg Exit Codes**: Always check `close` exit code in `capture.mjs` so FFmpeg failures never report false success.
4. **Progressive Subtitle Stability**: Pre-measure the full 3–6 word group width/line-breaks before drawing revealed words so earlier words never jump horizontally.
5. **Factual Accuracy**: Never display illustrative FPS/temp figures as measured facts; label hypothetical comparisons `ILLUSTRATIVE`.
