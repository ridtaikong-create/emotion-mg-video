# V8 Object-Level Renderer

V8 is an opt-in renderer on `codex/emotion-v8-scenegraph-engine`. The `v7.0.0` tag and normal `produce:v7` workflow remain unchanged. Keep V7 as the production default until V8 has passed two real, separately verified audio/script jobs and their complete videos have been visually reviewed.

## Renderer contract

- `src/V8SceneGraph.ts` defines the versioned object graph. Objects have stable IDs, asset IDs, kind, transform, z-order, parent/anchor, initial visual state, and frame lifetime. Events and shots use absolute frame times so seeking, parallel rendering, and segmented rendering resolve identically.
- `src/V8Capabilities.ts` lists assets, events, properties, and anchors that have real executors. `validateV8SceneGraph()` rejects unknown assets/events, missing parents, invalid anchors, broken shot coverage, incompatible camera crops, and invalid shared-element links. It does not fall back to V7's default scene layout.
- `src/V8SceneGraphRuntime.ts` derives an object's complete state from its base state plus all timeline events at the requested frame. The same phone node keeps its messages while being attached to a character hand, detached, placed on furniture, and shown in later shots.
- `src/V8SceneGraphRenderer.tsx` independently draws background, furniture, characters, props, text, and psychology graphics. SVG `viewBox` crops implement actual wide/medium/close framing. Camera crops must preserve 9:16; pan/zoom events animate the crop. Shared-element transitions require one object ID in both shots and draw that object once while the surrounding scene changes. Push transitions physically slide the two scene layers.
- `CharacterV4` accepts optional V8 expression, gaze, and attached-object data. The default props preserve its existing V7 rendering behavior. V8 phone props are rendered once at the animated wrist anchor, not as a second decorative phone.

## Implemented capabilities and limits

Implemented assets include warm paper, scene-specific living room/bedroom/study/cafe/desk/kitchen/entry/outdoor backgrounds, sofa, chair, table, door, bed, bookshelf, bench, suitcase, backpack, folder/calendar/photo/note, readable phone conversations, energy bars, basic shapes, and text. Implemented timeline events include object tween, actor pose/motion/expression/gaze, attach/detach for registered anchors, message/message state, object data/status, and camera tween.

Two actor families are registered. The original `character.man.v4` and `character.woman.v4` use the older cutout components and their fixture hand anchors. The current V8 story uses `character.man.v8` and `character.woman.v8`, generated in the new warm anime illustration style from the user's supplied character reference. Each new actor has eight transparent authored illustrations: neutral, seated-thinking, thinking, surprised, sad, arms-crossed, turning, and gesture. V8 maps semantic poses to those images and animates world position/camera events. It is not a skeletal rig: limbs do not articulate between pose sheets, no dedicated hug image exists, and the V8 actors do not register hand anchors. The graph validator rejects `hug` for the V8 actors and rejects unsupported profile/back views. Camera crop is not described as a perspective-angle change.

### Current character art direction

The user requested young adult proportions, expressive faces and textured clothing: male in a dark navy overshirt, cream shirt and tan trousers; female in a cream sweater and long brown skirt. Preserve the warm psychology notebook style, but do not copy the character sheet layout. Attribution and origin are recorded in `public/assets/v8/characters/ARTWORK.md`.

## Director-to-renderer capability map

| Director field/event | Runtime execution | Rendered effect | Fail-closed check |
|---|---|---|---|
| `assetId`, `kind` | Registry lookup | Selects an SVG/character/prop renderer | Unknown or incompatible IDs reject the graph |
| transform (`x/y/width/height/scale/rotation/opacity`) | Absolute-frame tween resolution; actor dimensions contribute to effective rig scale | Moves/resizes/rotates/fades the object | Finite/positive dimensions and opacity bounds |
| `parentId`, `anchor`; attach/detach | Anchor resolution for furniture and actor hands; detach interpolates to world point | Seats actors, puts props on furniture, carries the same phone object at the rendered wrist | Missing anchors and incompatible parent kinds reject |
| pose, motion, expression, gaze | Resolves typed actor states; motion progress is computed from absolute frames | Changes authored limbs, posture, face, and gaze | Unknown states and non-actor targets reject |
| phone message/status/data events | Rebuilds phone data at requested frame | Message bubbles, status and content update on the same phone | Message events require phone targets |
| camera crop/focus/tween | `viewBox` crop; focus follows node center or its hand attachment point; camera tween offsets remain relative to focus | Wide/close framing and a moving crop | Aspect ratio and focus membership validation |
| shared-element/push transition | Uses shared object IDs or shifts scene layers in camera-space units | The phone continues across shots; push direction is visible | Shared-element requires same ID in adjacent shots |

No perspective camera, rear-view character asset, or full profile actor drawing is registered. These are explicit capability gaps rather than silent fallbacks.

## Repeatable renderer checks

```bash
npm run typecheck
npm run render:v8-test
npm run verify:v8
```

`src/V8RendererFixture.tsx` is a seven-second engine fixture, not a production video. It tests furniture seat anchors, a single phone object moving from table to hand and back, message state, camera crops, shared-object transition, walk-off, and changing content. Importing the fixture also runs graph validation and frame-state assertions. `verify:v8` checks the actual H.264 render, extracts eight frames, compares their perceptual hashes, and writes a contact sheet and machine report under `reports/v8/`.

The contact sheet was visually reviewed for framing, phone attachment, walk/stand changes, and transitions. It cannot establish that a real story was directed well. The required cross-video review against 1.1/1.2 remains blocked until their original, matching audio and script files are available. Existing MP4s are comparison outputs and are not used as replacement production inputs.
