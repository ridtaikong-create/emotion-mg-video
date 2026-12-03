# V8 Object-Level Renderer

V8 is an opt-in renderer on `codex/emotion-v8-scenegraph-engine`. The `v7.0.0` tag and normal `produce:v7` workflow remain unchanged. Keep V7 as the production default until V8 has passed two real, separately verified audio/script jobs and their complete videos have been visually reviewed.

## Renderer contract

- `src/V8SceneGraph.ts` defines the versioned object graph. Objects have stable IDs, asset IDs, kind, transform, z-order, parent/anchor, initial visual state, and frame lifetime. Events and shots use absolute frame times so seeking, parallel rendering, and segmented rendering resolve identically.
- `src/V8Capabilities.ts` lists assets, events, properties, and anchors that have real executors. `validateV8SceneGraph()` rejects unknown assets/events, missing parents, invalid anchors, broken shot coverage, incompatible camera crops, and invalid shared-element links. It does not fall back to V7's default scene layout.
- `src/V8SceneGraphRuntime.ts` derives an object's complete state from its base state plus all timeline events at the requested frame. The same phone node keeps its messages while being attached to a character hand, detached, placed on furniture, and shown in later shots.
- `src/V8SceneGraphRenderer.tsx` independently draws background, furniture, characters, props, text, and psychology graphics. SVG `viewBox` crops implement actual wide/medium/close framing. Camera crops must preserve 9:16; pan/zoom events animate the crop. Shared-element transitions require one object ID in both shots and draw that object once while the surrounding scene changes. Push transitions physically slide the two scene layers.
- `CharacterV4` accepts optional V8 expression, gaze, and attached-object data. The default props preserve its existing V7 rendering behavior. V8 phone props are rendered once at the animated wrist anchor, not as a second decorative phone.

## Implemented capabilities and limits

Implemented assets include warm paper/room, sofa, chair, table, door, the existing woman/man cutout rigs, readable phone conversations, notes/photos, energy bars, basic shapes, and text. Implemented timeline events include object tween, actor pose/motion/expression/gaze, attach/detach, message/message state, object data/status, and camera tween.

The current character source remains a 2D cutout rig. It supports the authored walk, reach, sit/stand, turn, gaze, phone, wait, and expression motions; it does not provide true 3D, rear views, side-profile character drawings, or perspective rotation. Those requests must be rejected until compatible art is registered. Camera crop is not described as a perspective-angle change.

### Accepted character art direction

The user has set a new character reference for future work: warm hand-painted romance illustration, more natural young-adult proportions, detailed expressive faces and textured clothing; male wardrobe in olive/cream/slate and female wardrobe in terracotta/cream/slate. The notebook paper, warm muted palette, captions, and overall psychology-notebook identity remain. Do not copy the reference sheet's layout or treat it as a fixed shot template.

This art direction is not yet integrated into the V8 renderer. The V8 fixture still renders the legacy V4 cutout rig. Simply inserting a high-detail static character sheet would break limb animation, hand anchors, furniture contact, and phone attachment; an atlas/rig must expose compatible per-pose anchors and be visually verified before becoming a registered actor asset. Therefore V8's current passing render is evidence for object-level execution only, not approval of the new character look.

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
