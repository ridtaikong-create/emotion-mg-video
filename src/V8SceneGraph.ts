/** V8's renderer-facing, object-level scene graph contract. Times are absolute frames. */
export type V8NodeKind = 'background' | 'shape' | 'text' | 'furniture' | 'actor' | 'phone' | 'card' | 'group';
export type V8Anchor = 'left-hand' | 'right-hand' | 'gaze' | 'seat' | 'surface' | 'handle' | 'center';
export type V8Pose = 'date' | 'chat' | 'phone' | 'wait' | 'think' | 'sad' | 'defense' | 'repair' | 'walk' | 'hug' | 'argument';
export type V8Action = 'talk' | 'reach' | 'reject' | 'look-up' | 'look-down' | 'phone' | 'write' | 'turn' | 'walk' | 'sit-down' | 'stand-up' | 'cry' | 'hug' | 'argue' | 'wait';
export type V8Expression = 'neutral' | 'happy' | 'sad' | 'anxious' | 'angry' | 'relieved';
export type V8Ease = 'linear' | 'ease-in-out' | 'ease-out';

export type V8Transform = { x: number; y: number; width: number; height: number; scale: number; rotation: number; opacity: number };
export type V8Node = {
  id: string;
  assetId: string;
  kind: V8NodeKind;
  transform: V8Transform;
  zIndex: number;
  parentId?: string;
  anchor?: V8Anchor;
  role?: 'woman' | 'man';
  facing?: 'front' | 'mirrored-front' | 'profile' | 'back';
  pose?: V8Pose;
  expression?: V8Expression;
  gazeAt?: string;
  visible?: boolean;
  data?: Record<string, any>;
  fromFrame?: number;
  toFrame?: number;
};

export type V8Event =
  | { type: 'tween'; targetId: string; property: keyof V8Transform | 'text' | 'visible'; startFrame: number; endFrame: number; from: number | string | boolean; to: number | string | boolean; easing?: V8Ease }
  | { type: 'pose'; targetId: string; startFrame: number; endFrame: number; from: V8Pose; to: V8Pose; easing?: V8Ease }
  | { type: 'motion'; targetId: string; startFrame: number; endFrame: number; from: V8Action; to: V8Action; easing?: V8Ease }
  | { type: 'expression'; targetId: string; startFrame: number; endFrame: number; from: V8Expression; to: V8Expression; easing?: V8Ease }
  | { type: 'gaze'; targetId: string; startFrame: number; endFrame: number; from: string; to: string; easing?: V8Ease }
  | { type: 'attach'; targetId: string; parentId: string; anchor: V8Anchor; startFrame: number }
  | { type: 'detach'; targetId: string; startFrame: number; x: number; y: number; durationFrames?: number }
  | { type: 'message'; targetId: string; startFrame: number; message: { id: string; from: 'woman' | 'man'; text: string; status?: 'sending' | 'sent' | 'read' } }
  | { type: 'message-state'; targetId: string; startFrame: number; messageId: string; status: 'sending' | 'sent' | 'read' | 'recalled' }
  | { type: 'data'; targetId: string; startFrame: number; key: string; value: unknown }
  | { type: 'camera-tween'; targetId: string; property: 'x' | 'y' | 'width' | 'height'; startFrame: number; endFrame: number; from: number; to: number; easing?: V8Ease }
  | { type: 'status'; targetId: string; startFrame: number; value: string };

export type V8Camera = { x: number; y: number; width: number; height: number; focusObjectId?: string };
export type V8Transition =
  | { kind: 'cut' }
  | { kind: 'shared-element'; durationFrames: number; objectId: string }
  | { kind: 'push'; durationFrames: number; direction: 'left' | 'right' | 'up' | 'down' };
export type V8Shot = { id: string; startFrame: number; endFrame: number; objectIds: string[]; camera: V8Camera; transitionIn?: V8Transition };
export type V8SceneGraph = { version: '8.0'; fps: number; width: number; height: number; durationFrames: number; nodes: V8Node[]; events: V8Event[]; shots: V8Shot[] };

export type V8ResolvedNode = V8Node & { messages: NonNullable<V8Node['data']>['messages']; status?: string; transform: V8Transform };
export type V8ResolvedScene = { shot: V8Shot; nodes: V8ResolvedNode[]; camera: V8Camera; frame: number };
