import { V8_CAPABILITIES } from './V8Capabilities';
import { V8Camera, V8Event, V8Node, V8ResolvedNode, V8ResolvedScene, V8SceneGraph, V8Shot, V8Transform } from './V8SceneGraph';
import { characterV4AnchorPoint, characterV4Scale } from './CharacterV4';

const clamp = (x: number, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, x));
const ease = (x: number, kind: string = 'linear') => kind === 'ease-out' ? 1 - (1 - x) ** 3 : kind === 'ease-in-out' ? x * x * (3 - 2 * x) : x;
const nodeMap = (graph: V8SceneGraph) => new Map(graph.nodes.map(n => [n.id, n]));

export function validateV8SceneGraph(graph: V8SceneGraph): string[] {
  const errors: string[] = [];
  const poses = ['date', 'chat', 'phone', 'wait', 'think', 'sad', 'defense', 'repair', 'walk', 'hug', 'argument'];
  const actions = ['talk', 'reach', 'reject', 'look-up', 'look-down', 'phone', 'write', 'turn', 'walk', 'sit-down', 'stand-up', 'cry', 'hug', 'argue', 'wait'];
  const expressions = ['neutral', 'happy', 'sad', 'anxious', 'angry', 'relieved'];
  const gazes = ['forward', 'down', 'up', 'left', 'right', 'away'];
  const nodes = nodeMap(graph);
  if (graph.version !== '8.0') errors.push(`Unsupported graph version: ${graph.version}`);
  if (graph.fps !== 30) errors.push(`Expected 30 FPS, got ${graph.fps}`);
  if (graph.width !== 1080 || graph.height !== 1920) errors.push(`Expected 1080x1920, got ${graph.width}x${graph.height}`);
  if (!Number.isInteger(graph.durationFrames) || graph.durationFrames <= 0) errors.push('durationFrames must be a positive integer');
  if (nodes.size !== graph.nodes.length) errors.push('Node IDs must be unique');
  for (const n of graph.nodes) {
    if (!(n.assetId in V8_CAPABILITIES.assets)) errors.push(`${n.id}: no renderer registered for asset ${n.assetId}`);
    else if (V8_CAPABILITIES.assets[n.assetId as keyof typeof V8_CAPABILITIES.assets] !== n.kind) errors.push(`${n.id}: asset ${n.assetId} is not compatible with kind ${n.kind}`);
    if (![n.transform.x, n.transform.y, n.transform.width, n.transform.height, n.transform.scale, n.transform.rotation, n.transform.opacity].every(Number.isFinite)) errors.push(`${n.id}: transform contains a non-finite value`);
    if (n.transform.width <= 0 || n.transform.height <= 0 || n.transform.scale <= 0) errors.push(`${n.id}: width, height and scale must be positive`);
    if (n.transform.opacity < 0 || n.transform.opacity > 1) errors.push(`${n.id}: opacity must be between 0 and 1`);
    if (n.facing === 'profile' || n.facing === 'back') errors.push(`${n.id}: ${n.facing} view has no registered character artwork; use front/mirrored-front or register a compatible asset`);
    if (n.kind === 'actor' && n.pose && !poses.includes(n.pose)) errors.push(`${n.id}: unsupported pose ${n.pose}`);
    if (n.kind === 'actor' && n.assetId.endsWith('.v8') && n.pose === 'hug') errors.push(`${n.id}: V8 pose atlas has no authored hug artwork; register a compatible pose asset before using hug`);
    if (n.kind === 'actor' && n.expression && !expressions.includes(n.expression)) errors.push(`${n.id}: unsupported expression ${n.expression}`);
    if (n.gazeAt && !nodes.has(n.gazeAt)) errors.push(`${n.id}: gaze target ${n.gazeAt} does not exist`);
    if (n.parentId && !nodes.has(n.parentId)) errors.push(`${n.id}: missing parent ${n.parentId}`);
    if (n.parentId && n.anchor) {
      const parent = nodes.get(n.parentId);
      const supported = parent && (V8_CAPABILITIES.anchors as Record<string, readonly string[]>)[parent.assetId];
      if (!supported?.includes(n.anchor)) errors.push(`${n.id}: ${parent?.assetId ?? 'unknown parent'} has no ${n.anchor} anchor`);
    }
    if (n.fromFrame !== undefined && (!Number.isFinite(n.fromFrame) || n.fromFrame < 0 || n.fromFrame >= graph.durationFrames)) errors.push(`${n.id}: fromFrame outside graph`);
    if (n.toFrame !== undefined && (!Number.isFinite(n.toFrame) || n.toFrame <= (n.fromFrame ?? 0) || n.toFrame > graph.durationFrames)) errors.push(`${n.id}: invalid visibility interval`);
  }
  for (const n of graph.nodes) {
    const seen = new Set([n.id]); let p = n.parentId;
    while (p) { if (seen.has(p)) { errors.push(`${n.id}: parent cycle`); break; } seen.add(p); p = nodes.get(p)?.parentId; }
  }
  const ids = new Set(graph.nodes.map(n => n.id));
  for (const e of graph.events) {
    if (!V8_CAPABILITIES.events.includes((e as any).type)) errors.push(`No timeline executor for event ${(e as any).type}`);
    if (e.type !== 'camera-tween' && !ids.has(e.targetId)) errors.push(`${e.type}: unknown target ${e.targetId}`);
    if (e.type === 'camera-tween' && !graph.shots.some(s => `camera:${s.id}` === e.targetId)) errors.push(`camera-tween: unknown camera target ${e.targetId}`);
    if ('startFrame' in e && (!Number.isFinite(e.startFrame) || e.startFrame < 0 || e.startFrame >= graph.durationFrames)) errors.push(`${e.type}: startFrame outside graph`);
    if ('endFrame' in e && (!Number.isFinite(e.endFrame) || e.endFrame <= e.startFrame || e.endFrame > graph.durationFrames)) errors.push(`${e.type}: invalid endFrame`);
    if (e.type === 'pose' && (![e.from, e.to].every(value => poses.includes(value)))) errors.push(`pose: unsupported state ${e.from} -> ${e.to}`);
    if (e.type === 'motion' && (![e.from, e.to].every(value => actions.includes(value)))) errors.push(`motion: unsupported action ${e.from} -> ${e.to}`);
    if (e.type === 'expression' && (![e.from, e.to].every(value => expressions.includes(value)))) errors.push(`expression: unsupported state ${e.from} -> ${e.to}`);
    if (e.type === 'gaze' && (![e.from, e.to].every(value => gazes.includes(value) || ids.has(value)))) errors.push(`gaze: target/state must be a registered gaze or object ID (${e.from} -> ${e.to})`);
    if (e.type === 'attach') {
      const parent = nodes.get(e.parentId); if (!parent) errors.push(`attach: unknown parent ${e.parentId}`);
      else if (!(V8_CAPABILITIES.anchors as Record<string, readonly string[]>)[parent.assetId]?.includes(e.anchor)) errors.push(`attach: ${parent.assetId} has no ${e.anchor} anchor`);
      if (nodes.get(e.targetId)?.kind === 'phone' && parent?.kind !== 'actor' && parent?.kind !== 'furniture') errors.push(`attach: phone ${e.targetId} requires an actor hand or furniture surface`);
      if (parent?.kind === 'actor' && !['left-hand', 'right-hand'].includes(e.anchor)) errors.push(`attach: actor attachment requires a hand anchor, got ${e.anchor}`);
      if (parent?.kind === 'furniture' && !['seat', 'surface', 'handle', 'center'].includes(e.anchor)) errors.push(`attach: furniture attachment requires a furniture anchor, got ${e.anchor}`);
    }
    if (e.type === 'message' || e.type === 'message-state') if (nodes.get(e.targetId)?.kind !== 'phone') errors.push(`${e.type}: target ${e.targetId} is not a phone`);
    if ((e.type === 'pose' || e.type === 'motion' || e.type === 'expression' || e.type === 'gaze') && nodes.get(e.targetId)?.kind !== 'actor') errors.push(`${e.type}: target ${e.targetId} is not a character`);
    if (e.type === 'tween' && !V8_CAPABILITIES.properties.includes(e.property as never)) errors.push(`tween: unsupported property ${e.property}`);
    if (e.type === 'tween') {
      const numeric = ['x', 'y', 'width', 'height', 'scale', 'rotation', 'opacity'].includes(e.property);
      if (numeric && (typeof e.from !== 'number' || typeof e.to !== 'number')) errors.push(`tween: ${e.property} requires numeric endpoints`);
      if (e.property === 'text' && (typeof e.from !== 'string' || typeof e.to !== 'string')) errors.push('tween: text requires string endpoints');
      if (e.property === 'visible' && (typeof e.from !== 'boolean' || typeof e.to !== 'boolean')) errors.push('tween: visible requires boolean endpoints');
    }
  }
  const shots = [...graph.shots].sort((a, b) => a.startFrame - b.startFrame);
  if (!shots.length || shots[0].startFrame !== 0 || shots[shots.length - 1]?.endFrame !== graph.durationFrames) errors.push('Shots must cover the full graph duration');
  for (let i = 0; i < shots.length; i++) {
    const s = shots[i];
    if (s.endFrame <= s.startFrame) errors.push(`${s.id}: invalid shot interval`);
    if (!Number.isFinite(s.camera.x) || !Number.isFinite(s.camera.y) || !Number.isFinite(s.camera.width) || !Number.isFinite(s.camera.height)) errors.push(`${s.id}: camera has a non-finite value`);
    if (new Set(s.objectIds).size !== s.objectIds.length) errors.push(`${s.id}: duplicate object IDs in shot`);
    if (i && shots[i - 1].endFrame !== s.startFrame) errors.push(`${s.id}: shot timeline has a gap or overlap`);
    for (const id of s.objectIds) if (!ids.has(id)) errors.push(`${s.id}: references missing object ${id}`);
    if (s.camera.focusObjectId && (!ids.has(s.camera.focusObjectId) || !s.objectIds.includes(s.camera.focusObjectId))) errors.push(`${s.id}: camera focus target ${s.camera.focusObjectId} is not present in this shot`);
    if (s.camera.width <= 0 || s.camera.height <= 0 || Math.abs(s.camera.width / s.camera.height - graph.width / graph.height) > .005) errors.push(`${s.id}: camera crop must match the 9:16 output ratio`);
    if (s.transitionIn?.kind === 'shared-element') {
      const id = s.transitionIn.objectId, prev = shots[i - 1];
      if (!prev || !prev.objectIds.includes(id) || !s.objectIds.includes(id)) errors.push(`${s.id}: shared-element transition requires the same object ID in both adjacent shots`);
      if (!(s.transitionIn.durationFrames > 0 && s.transitionIn.durationFrames < s.endFrame - s.startFrame)) errors.push(`${s.id}: invalid shared-element transition duration`);
    }
    const cameraFrames = graph.events.filter(e => e.type === 'camera-tween' && e.targetId === `camera:${s.id}`).flatMap(e => e.type === 'camera-tween' ? [e.startFrame, Math.floor((e.startFrame + e.endFrame) / 2), e.endFrame] : []);
    for (const at of [s.startFrame, ...cameraFrames, Math.max(s.startFrame, s.endFrame - 1)]) {
      const c = cameraAt(graph, s, at);
      if (Math.abs(c.width / c.height - graph.width / graph.height) > .005) errors.push(`${s.id}: camera animation produces a non-9:16 crop at frame ${at}`);
    }
  }
  return errors;
}

function activeShot(graph: V8SceneGraph, frame: number): V8Shot {
  const f = clamp(frame, 0, graph.durationFrames - 1);
  return graph.shots.find(s => f >= s.startFrame && f < s.endFrame) ?? graph.shots[graph.shots.length - 1];
}
function interpolate(a: unknown, b: unknown, p: number): any {
  return typeof a === 'number' && typeof b === 'number' ? a + (b - a) * p : p >= 1 ? b : a;
}
function tweenValue(base: any, targetId: string, property: string, frame: number, events: V8Event[]): any {
  let value = base;
  for (const e of [...events].sort((a, b) => a.startFrame - b.startFrame)) if (e.targetId === targetId && e.type === 'tween' && e.property === property && frame >= e.startFrame) {
    const p = e.endFrame <= e.startFrame ? 1 : clamp((frame - e.startFrame) / (e.endFrame - e.startFrame));
    value = interpolate(e.from, e.to, ease(p, e.easing));
  }
  return value;
}
function eventValue<T>(base: T, targetId: string, type: 'pose' | 'motion' | 'expression' | 'gaze', frame: number, events: V8Event[]): T {
  let value: T = base;
  for (const e of [...events].sort((a, b) => a.startFrame - b.startFrame)) if (e.targetId === targetId && e.type === type && frame >= e.startFrame) value = e.to as T;
  return value;
}
function resolveAttachment(n: V8Node, frame: number, events: V8Event[]) {
  let relation = n.parentId ? { parentId: n.parentId, anchor: n.anchor } : undefined;
  for (const e of [...events].sort((a, b) => a.startFrame - b.startFrame)) if (e.targetId === n.id && frame >= e.startFrame) {
    if (e.type === 'attach') relation = { parentId: e.parentId, anchor: e.anchor };
    if (e.type === 'detach') relation = undefined;
  }
  return relation;
}
function resolveStatus(n: V8Node, frame: number, events: V8Event[]) {
  let status = n.data?.status as string | undefined;
  for (const e of [...events].sort((a, b) => a.startFrame - b.startFrame)) if (e.targetId === n.id && e.type === 'status' && frame >= e.startFrame) status = e.value;
  return status;
}
function resolveMessages(n: V8Node, frame: number, events: V8Event[]) {
  events = [...events].sort((a, b) => a.startFrame - b.startFrame);
  const messages: any[] = (n.data?.messages ?? []).map((m: any) => ({ ...m }));
  for (const e of events) if (e.targetId === n.id && e.type === 'message' && frame >= e.startFrame && !messages.some(m => m.id === e.message.id)) messages.push({ ...e.message });
  for (const e of events) if (e.targetId === n.id && e.type === 'message-state' && frame >= e.startFrame) {
    const m = messages.find(m => m.id === e.messageId); if (m) m.status = e.status;
  }
  return messages;
}
function resolveWorld(graph: V8SceneGraph, frame: number, shot: V8Shot): V8ResolvedNode[] {
  const source = nodeMap(graph), events = [...graph.events].sort((a, b) => a.startFrame - b.startFrame);
  const included = new Set(shot.objectIds), resolved = new Map<string, V8ResolvedNode>();
  for (const n of graph.nodes) {
    const transform = { ...n.transform };
    for (const key of Object.keys(transform) as (keyof V8Transform)[]) (transform as any)[key] = tweenValue(transform[key], n.id, key, frame, events);
    const pose = eventValue(n.pose, n.id, 'pose', frame, events);
    const expression = eventValue(n.expression, n.id, 'expression', frame, events);
    const gazeValue = eventValue(n.gazeAt, n.id, 'gaze', frame, events);
    const relation = resolveAttachment(n, frame, events);
    const data = { ...(n.data ?? {}) };
    const gazeAt = typeof gazeValue === 'string' && !['forward', 'down', 'up', 'left', 'right', 'away'].includes(gazeValue) ? gazeValue : undefined;
    if (typeof gazeValue === 'string' && ['forward', 'down', 'up', 'left', 'right', 'away'].includes(gazeValue)) data.gazeDirection = gazeValue;
    data.action = eventValue(data.action, n.id, 'motion', frame, events);
    const motions = events.filter(e => e.targetId === n.id && e.type === 'motion' && frame >= e.startFrame && frame <= e.endFrame);
    const activeMotion = motions[motions.length - 1];
    if (activeMotion?.type === 'motion') data.actionProgress = clamp((frame - activeMotion.startFrame) / (activeMotion.endFrame - activeMotion.startFrame));
    const text = tweenValue(data.text, n.id, 'text', frame, events); if (text !== undefined) data.text = text;
    for (const e of events) if (e.type === 'data' && e.targetId === n.id && frame >= e.startFrame) data[e.key] = e.value;
    resolved.set(n.id, { ...n, ...((pose !== undefined) ? { pose } : {}), ...((expression !== undefined) ? { expression } : {}), ...((gazeAt !== undefined) ? { gazeAt } : {}), parentId: relation?.parentId, anchor: relation?.anchor, visible: tweenValue(n.visible !== false, n.id, 'visible', frame, events), transform, data, messages: resolveMessages(n, frame, events), status: resolveStatus(n, frame, events) });
  }
  const anchors: Record<string, (parent: V8ResolvedNode, child: V8ResolvedNode) => [number, number]> = {
    seat: (p, c) => [p.transform.x + p.transform.width * .5, p.transform.y + p.transform.height * .58 - c.transform.height * c.transform.scale * .64],
    surface: (p, c) => [p.transform.x + p.transform.width * .5 - c.transform.width * c.transform.scale * .5, p.transform.y + p.transform.height * .25 - c.transform.height * c.transform.scale * .5],
    handle: p => [p.transform.x + p.transform.width * .78, p.transform.y + p.transform.height * .52],
    center: (p, c) => [p.transform.x + p.transform.width * .5 - c.transform.width * c.transform.scale * .5, p.transform.y + p.transform.height * .5 - c.transform.height * c.transform.scale * .5],
  };
  const visit = (n: V8ResolvedNode, path = new Set<string>()): V8ResolvedNode => {
    if (!n.parentId || n.kind === 'phone' && source.get(n.parentId)?.kind === 'actor') return n;
    if (path.has(n.id)) return n;
    path.add(n.id);
    const parent = resolved.get(n.parentId); if (!parent) return n;
    const pw = visit(parent, path); const fn = n.anchor ? anchors[n.anchor] : undefined;
    if (pw.kind === 'group') {
      n.transform = { ...n.transform, x: pw.transform.x + n.transform.x * pw.transform.scale, y: pw.transform.y + n.transform.y * pw.transform.scale, rotation: n.transform.rotation + pw.transform.rotation, scale: n.transform.scale * pw.transform.scale, opacity: n.transform.opacity * pw.transform.opacity };
      if (pw.visible === false) n.visible = false;
    } else if (fn) { const [x, y] = fn(pw, n); n.transform = { ...n.transform, x, y }; }
    return n;
  };
  const allNodes = [...resolved.values()];
  for (const n of allNodes) {
    const detach = [...events].reverse().find(e => e.type === 'detach' && e.targetId === n.id && frame >= e.startFrame);
    if (detach?.type === 'detach' && n.kind === 'phone') {
      const attach = [...events].reverse().find(e => e.type === 'attach' && e.targetId === n.id && e.startFrame < detach.startFrame);
      const actor = attach?.type === 'attach' ? resolved.get(attach.parentId) : undefined;
      const localX = actor?.role === 'man' ? -104 : 48, localY = 203;
      const startX = actor ? actor.transform.x + localX * actor.transform.scale : n.transform.x;
      const startY = actor ? actor.transform.y + localY * actor.transform.scale : n.transform.y;
      const p = detach.durationFrames ? clamp((frame - detach.startFrame) / detach.durationFrames) : 1;
      n.transform = { ...n.transform, x: startX + (detach.x - startX) * p, y: startY + (detach.y - startY) * p };
    } else if (detach?.type === 'detach') {
      n.transform = { ...n.transform, x: tweenValue(detach.x, n.id, 'x', frame, events), y: tweenValue(detach.y, n.id, 'y', frame, events) };
    }
    if (n.kind === 'phone' && n.parentId && resolved.get(n.parentId)?.kind === 'actor') {
      const actor = visit(resolved.get(n.parentId)!);
      const motion = [...events].reverse().find(e => e.type === 'motion' && e.targetId === actor.id && frame >= e.startFrame && frame <= e.endFrame);
      const progress = motion?.type === 'motion' ? clamp((frame - motion.startFrame) / (motion.endFrame - motion.startFrame)) : 1;
      const action = motion?.type === 'motion' ? motion.to : actor.data?.action ?? 'talk';
      const hand = n.anchor === 'left-hand' ? 'left-hand' : 'right-hand';
      const attachmentPoint = characterV4AnchorPoint({
        gender: actor.role ?? (actor.assetId.includes('woman') ? 'woman' : 'man'),
        pose: (actor.pose ?? 'chat') as any,
        frame,
        x: actor.transform.x,
        y: actor.transform.y,
        scale: characterV4Scale(actor.transform.width, actor.transform.height, actor.transform.scale),
        flip: !!actor.data?.flip || actor.facing === 'mirrored-front',
        rotation: actor.transform.rotation,
        action,
        progress,
        previousAction: motion?.type === 'motion' ? motion.from : actor.data?.action ?? 'talk',
        anchor: hand,
      });
      n.data = { ...n.data, attachmentPoint };
    }
  }
  return allNodes.filter(n => included.has(n.id) && n.visible !== false && frame >= (n.fromFrame ?? 0) && frame < (n.toFrame ?? graph.durationFrames)).map(n => visit(n));
}
function cameraAt(graph: V8SceneGraph, shot: V8Shot, frame: number): V8Camera {
  const c = { ...shot.camera }, targetId = `camera:${shot.id}`;
  for (const e of [...graph.events].sort((a, b) => a.startFrame - b.startFrame)) if (e.type === 'camera-tween' && e.targetId === targetId && frame >= e.startFrame) {
    const p = clamp((frame - e.startFrame) / (e.endFrame - e.startFrame)); c[e.property] = interpolate(e.from, e.to, ease(p, e.easing));
  }
  return c;
}

export function resolveV8SceneAtFrame(graph: V8SceneGraph, frame: number): V8ResolvedScene {
  const shot = activeShot(graph, frame);
  const nodes = resolveWorld(graph, frame, shot), camera = cameraAt(graph, shot, frame);
  const focus = shot.camera.focusObjectId ? nodes.find(n => n.id === shot.camera.focusObjectId) : undefined;
  if (focus) {
    const point = focus.data?.attachmentPoint;
    const fx = point?.x ?? focus.transform.x + focus.transform.width / 2;
    const fy = point?.y ?? focus.transform.y + focus.transform.height / 2;
    camera.x = fx - camera.width / 2 + (camera.x - shot.camera.x);
    camera.y = fy - camera.height / 2 + (camera.y - shot.camera.y);
  }
  return { shot, nodes, camera, frame };
}

export function resolveV8SceneForShot(graph: V8SceneGraph, shot: V8Shot, frame: number): V8ResolvedScene {
  const nodes = resolveWorld(graph, frame, shot), camera = cameraAt(graph, shot, frame);
  const focus = shot.camera.focusObjectId ? nodes.find(n => n.id === shot.camera.focusObjectId) : undefined;
  if (focus) {
    const point = focus.data?.attachmentPoint;
    const fx = point?.x ?? focus.transform.x + focus.transform.width / 2;
    const fy = point?.y ?? focus.transform.y + focus.transform.height / 2;
    camera.x = fx - camera.width / 2 + (camera.x - shot.camera.x);
    camera.y = fy - camera.height / 2 + (camera.y - shot.camera.y);
  }
  return { shot, nodes, camera, frame };
}

export function resolveV8Transition(graph: V8SceneGraph, frame: number) {
  const shot = activeShot(graph, frame), index = graph.shots.indexOf(shot), tr = shot.transitionIn;
  if (!tr || tr.kind === 'cut' || !index || frame >= shot.startFrame + tr.durationFrames) return { shot, previous: undefined, progress: 1, kind: 'cut' as const };
  return { shot, previous: graph.shots[index - 1], progress: clamp((frame - shot.startFrame) / tr.durationFrames), kind: tr.kind };
}

export function getNodeById(scene: V8ResolvedScene, id: string) { return scene.nodes.find(n => n.id === id); }
