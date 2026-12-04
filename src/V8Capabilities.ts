import { V8Anchor, V8NodeKind } from './V8SceneGraph';

/** The renderer fails closed when a director selects an asset/action without an executor. */
export const V8_CAPABILITIES = {
  assets: {
    'paper.warm': 'background',
    'room.wall-window': 'background',
    'room.scene': 'background',
    'furniture.sofa': 'furniture',
    'furniture.chair': 'furniture',
    'furniture.table': 'furniture',
    'furniture.door': 'furniture',
    'furniture.bed': 'furniture',
    'furniture.bookshelf': 'furniture',
    'furniture.bench': 'furniture',
    'character.woman.v4': 'actor',
    'character.man.v4': 'actor',
    'character.woman.v8': 'actor',
    'character.man.v8': 'actor',
    'prop.phone': 'phone',
    'prop.suitcase': 'furniture',
    'prop.backpack': 'furniture',
    'prop.folder': 'card',
    'prop.calendar': 'card',
    'prop.note': 'card',
    'prop.photo': 'card',
    'psych.energy-bar': 'shape',
    'shape.rect': 'shape',
    'shape.ellipse': 'shape',
    'shape.path': 'shape',
    'text.label': 'text',
    'group.layer': 'group',
  } satisfies Record<string, V8NodeKind>,
  events: ['tween', 'pose', 'motion', 'expression', 'gaze', 'attach', 'detach', 'message', 'message-state', 'data', 'camera-tween', 'status'],
  properties: ['x', 'y', 'width', 'height', 'scale', 'rotation', 'opacity', 'text', 'visible'],
  anchors: {
    'character.woman.v4': ['left-hand', 'right-hand', 'gaze', 'center'],
    'character.man.v4': ['left-hand', 'right-hand', 'gaze', 'center'],
    'character.woman.v8': ['center', 'gaze'],
    'character.man.v8': ['center', 'gaze'],
    'furniture.sofa': ['seat', 'center'],
    'furniture.chair': ['seat', 'center'],
    'furniture.table': ['surface', 'center'],
    'furniture.door': ['handle', 'center'],
    'group.layer': ['center'],
  } satisfies Record<string, V8Anchor[]>,
  limitations: [
    'The current character art is a 2D cutout rig; it does not provide true perspective, full back views, or 3D rotation.',
    'Camera angle is represented by authored camera crop/composition; perspective angles require compatible artwork and are rejected as unsupported.',
  ],
} as const;

export type V8AssetId = keyof typeof V8_CAPABILITIES.assets;
