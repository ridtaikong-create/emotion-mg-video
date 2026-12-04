# V8 SceneGraph Renderer (Experimental)

This branch isolates the reusable object-level Remotion renderer and its rendered fixture. It does not replace the V7 production workflow. The V7.0.0 stable tag and default production entry remain unchanged upstream.

The current V8 production job uses the latest `audio.mp3` and `script.txt` from `main` at commit `d19b64bcd66a06739cb82cb2dc736af04937b6b3`. It uses the V8 character artwork generated from the user's new design reference and a fresh, hash-bound subtitle timeline. Its complete render is `output/emotion-v8-full.mp4`.

## Run the V8 production pipeline

Run these commands from the repository root after the local Remotion dependencies and existing Whisper environment are available:

```bash
npm run typecheck
npm run prepare:v8
npm run render:v8
```

`prepare:v8` always transcribes the current audio locally, aligns the complete current script, then builds a semantic 51-beat V8 SceneGraph. Its timestamps, graph and reports are bound to SHA256 hashes of both input files. `render:v8` renders the visual composition in 30-second frame ranges, joins those ranges with FFmpeg, and muxes the matching original audio without changing playback speed. The renderer rejects input hash or duration mismatches.

Deliverables for this job:

- `output/emotion-v8-full.mp4`
- `output/storyboard-v8.json`
- `output/semantic-analysis-v8.json`
- `output/input-verification-v8.json`
- `output/quality-report-v8.json`
- `production/current/scenegraph-v8.json`

The two V8 character sheets expose eight authored illustrated poses each. This is pose swapping between generated PNGs, not skeletal animation; V8 validation rejects the unavailable hug pose and does not claim a hand attachment anchor for these characters. The video uses independent, readable and clearly dramatized phone scenes where the script calls for dialogue.

## Renderer fixture

```bash
npm ci
npm run typecheck
npm run render:v8-test
npm run verify:v8
```

`render:v8-test` creates a synthetic seven-second renderer fixture. It is not a story video. `verify:v8` checks the rendered H.264 format, extracts representative frames, computes perceptual differences, and writes the contact sheet and report under `reports/v8/`.

The graph contract, capability map and rendered limits are documented in [`docs/V8_RENDERER.md`](docs/V8_RENDERER.md).
