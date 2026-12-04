# V8 SceneGraph Renderer (Experimental)

This branch isolates the reusable object-level Remotion renderer and its rendered fixture. It does not replace the V7 production workflow. The V7.0.0 stable tag and default production entry remain unchanged upstream.

## Renderer fixture

```bash
npm ci
npm run typecheck
npm run render:v8-test
npm run verify:v8
```

`render:v8-test` creates a synthetic seven-second renderer fixture. It is not a story video. `verify:v8` checks the rendered H.264 format, extracts representative frames, computes perceptual differences, and writes the contact sheet and report under `reports/v8/`.

The graph contract, capability map, real execution limits, new approved character-art direction, and missing full-video validation inputs are documented in [`docs/V8_RENDERER.md`](docs/V8_RENDERER.md).
