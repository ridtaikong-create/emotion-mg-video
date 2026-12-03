import React from 'react';
import { Composition } from 'remotion';
import { V8SceneGraphRenderer } from './V8SceneGraphRenderer';
import { V8SceneGraph } from './V8SceneGraph';
import { resolveV8SceneAtFrame, validateV8SceneGraph } from './V8SceneGraphRuntime';

export const V8RendererFixture: V8SceneGraph = {
  version: '8.0', fps: 30, width: 1080, height: 1920, durationFrames: 210,
  nodes: [
    { id: 'paper', assetId: 'paper.warm', kind: 'background', transform: { x: 0, y: 0, width: 1080, height: 1920, scale: 1, rotation: 0, opacity: 1 }, zIndex: 0 },
    { id: 'room', assetId: 'room.wall-window', kind: 'background', transform: { x: 0, y: 0, width: 1080, height: 1920, scale: 1, rotation: 0, opacity: 1 }, zIndex: 1 },
    { id: 'sofa', assetId: 'furniture.sofa', kind: 'furniture', transform: { x: 70, y: 990, width: 590, height: 400, scale: 1, rotation: 0, opacity: 1 }, zIndex: 8 },
    { id: 'chair', assetId: 'furniture.chair', kind: 'furniture', transform: { x: 700, y: 980, width: 270, height: 430, scale: 1, rotation: -2, opacity: 1 }, zIndex: 9 },
    { id: 'table', assetId: 'furniture.table', kind: 'furniture', transform: { x: 365, y: 1290, width: 360, height: 210, scale: 1, rotation: 0, opacity: 1 }, zIndex: 12 },
    { id: 'woman', assetId: 'character.woman.v4', kind: 'actor', role: 'woman', pose: 'date', expression: 'neutral', parentId: 'sofa', anchor: 'seat', transform: { x: 0, y: 0, width: 320, height: 530, scale: .9, rotation: 0, opacity: 1 }, zIndex: 20, data: { flip: false, action: 'talk' } },
    { id: 'man', assetId: 'character.man.v4', kind: 'actor', role: 'man', pose: 'date', expression: 'happy', parentId: 'chair', anchor: 'seat', transform: { x: 0, y: 0, width: 320, height: 530, scale: .86, rotation: 0, opacity: 1 }, zIndex: 21, data: { flip: true, action: 'talk' } },
    { id: 'phone', assetId: 'prop.phone', kind: 'phone', transform: { x: 0, y: 0, width: 220, height: 400, scale: .55, rotation: -5, opacity: 1 }, zIndex: 30, parentId: 'table', anchor: 'surface', data: { owner: 'woman', contactName: '林', messages: [{ id: 'm0', from: 'man', text: '今天聊得很开心', status: 'read' }] } },
    { id: 'note', assetId: 'prop.note', kind: 'card', transform: { x: 720, y: 590, width: 260, height: 130, scale: 1, rotation: 4, opacity: 0 }, zIndex: 31, data: { text: '先听完，再回应', fontSize: 23 } },
    { id: 'energy', assetId: 'psych.energy-bar', kind: 'shape', transform: { x: 110, y: 560, width: 320, height: 25, scale: 1, rotation: 0, opacity: 1 }, zIndex: 15, data: { value: .3, color: '#c87650' } },
    { id: 'label', assetId: 'text.label', kind: 'text', transform: { x: 110, y: 470, width: 540, height: 60, scale: 1, rotation: 0, opacity: 1 }, zIndex: 40, data: { text: '把注意力放回对话', fontSize: 36 } },
  ],
  events: [
    { type: 'pose', targetId: 'woman', startFrame: 32, endFrame: 48, from: 'date', to: 'phone', easing: 'ease-in-out' },
    { type: 'gaze', targetId: 'woman', startFrame: 42, endFrame: 48, from: 'man', to: 'phone' },
    { type: 'attach', targetId: 'phone', parentId: 'woman', anchor: 'right-hand', startFrame: 45 },
    { type: 'expression', targetId: 'woman', startFrame: 60, endFrame: 76, from: 'neutral', to: 'anxious' },
    { type: 'message', targetId: 'phone', startFrame: 58, message: { id: 'm1', from: 'woman', text: '到家告诉我一声', status: 'sending' } },
    { type: 'message-state', targetId: 'phone', startFrame: 74, messageId: 'm1', status: 'sent' },
    { type: 'status', targetId: 'phone', startFrame: 76, value: '已发送 · 等待回应' },
    { type: 'message', targetId: 'phone', startFrame: 91, message: { id: 'm2', from: 'man', text: '好，路上小心', status: 'sent' } },
    { type: 'message-state', targetId: 'phone', startFrame: 105, messageId: 'm2', status: 'read' },
    { type: 'detach', targetId: 'phone', startFrame: 118, x: 480, y: 1185, durationFrames: 12 },
    { type: 'attach', targetId: 'phone', parentId: 'table', anchor: 'surface', startFrame: 130 },
    { type: 'detach', targetId: 'woman', startFrame: 132, x: 360, y: 960 },
    { type: 'pose', targetId: 'woman', startFrame: 140, endFrame: 156, from: 'phone', to: 'walk', easing: 'ease-in-out' },
    { type: 'motion', targetId: 'woman', startFrame: 120, endFrame: 140, from: 'talk', to: 'stand-up', easing: 'ease-in-out' },
    { type: 'motion', targetId: 'woman', startFrame: 140, endFrame: 160, from: 'stand-up', to: 'walk', easing: 'ease-in-out' },
    { type: 'tween', targetId: 'woman', property: 'x', startFrame: 132, endFrame: 160, from: 360, to: 515, easing: 'ease-in-out' },
    { type: 'tween', targetId: 'note', property: 'opacity', startFrame: 140, endFrame: 148, from: 0, to: 1, easing: 'ease-out' },
    { type: 'data', targetId: 'energy', key: 'value', startFrame: 145, value: .82 },
    { type: 'tween', targetId: 'label', property: 'text', startFrame: 150, endFrame: 160, from: '把注意力放回对话', to: '让回应有空间' },
    { type: 'camera-tween', targetId: 'camera:wide', property: 'width', startFrame: 0, endFrame: 40, from: 1080, to: 900, easing: 'ease-in-out' },
    { type: 'camera-tween', targetId: 'camera:wide', property: 'height', startFrame: 0, endFrame: 40, from: 1920, to: 1600, easing: 'ease-in-out' },
  ],
  shots: [
    { id: 'wide', startFrame: 0, endFrame: 45, objectIds: ['paper', 'room', 'sofa', 'chair', 'table', 'woman', 'man', 'phone', 'energy', 'label'], camera: { x: 0, y: 0, width: 1080, height: 1920 } },
    { id: 'phone-close', startFrame: 45, endFrame: 100, objectIds: ['paper', 'room', 'woman', 'man', 'phone'], camera: { x: 330, y: 930, width: 234, height: 416, focusObjectId: 'phone' }, transitionIn: { kind: 'shared-element', durationFrames: 12, objectId: 'phone' } },
    { id: 'return-wide', startFrame: 100, endFrame: 150, objectIds: ['paper', 'room', 'sofa', 'chair', 'table', 'woman', 'man', 'phone', 'energy', 'note', 'label'], camera: { x: 0, y: 0, width: 1080, height: 1920 }, transitionIn: { kind: 'shared-element', durationFrames: 14, objectId: 'phone' } },
    { id: 'portrait', startFrame: 150, endFrame: 210, objectIds: ['paper', 'room', 'woman', 'phone', 'note', 'label'], camera: { x: 150, y: 450, width: 560, height: 995 }, transitionIn: { kind: 'push', durationFrames: 12, direction: 'left' } },
  ],
};

const errors = validateV8SceneGraph(V8RendererFixture);
if (errors.length) throw new Error(`Invalid V8 renderer fixture:\n${errors.join('\n')}`);
const badAsset = structuredClone(V8RendererFixture);
badAsset.nodes[0].assetId = 'scene.auto-fallback';
if (!validateV8SceneGraph(badAsset).some(message => message.includes('no renderer registered'))) throw new Error('Renderer fixture: an unknown asset must fail closed rather than use a default scene');
const badView = structuredClone(V8RendererFixture);
badView.nodes.find(n => n.id === 'woman')!.facing = 'profile';
if (!validateV8SceneGraph(badView).some(message => message.includes('no registered character artwork'))) throw new Error('Renderer fixture: unsupported character view must fail closed');
const at40 = resolveV8SceneAtFrame(V8RendererFixture, 40).nodes;
const at60 = resolveV8SceneAtFrame(V8RendererFixture, 60).nodes;
const at125 = resolveV8SceneAtFrame(V8RendererFixture, 125).nodes;
const at135 = resolveV8SceneAtFrame(V8RendererFixture, 135).nodes;
if (at40.find(n => n.id === 'phone')?.parentId !== 'table') throw new Error('Renderer fixture: phone should begin on the table');
if (at60.find(n => n.id === 'phone')?.parentId !== 'woman') throw new Error('Renderer fixture: phone should attach to the actor hand');
if (at60.find(n => n.id === 'phone')?.messages.length !== 2) throw new Error('Renderer fixture: chat messages should accumulate on the same phone object');
if (at125.find(n => n.id === 'phone')?.parentId) throw new Error('Renderer fixture: dropped phone should be detached');
if (at135.find(n => n.id === 'phone')?.parentId !== 'table') throw new Error('Renderer fixture: the same phone should return to the table');
if (at135.find(n => n.id === 'woman')?.parentId) throw new Error('Renderer fixture: actor should leave the seat anchor before walking');
const phoneFocus = resolveV8SceneAtFrame(V8RendererFixture, 60);
if (phoneFocus.camera.width !== 234) throw new Error('Renderer fixture: close camera crop did not execute');
const handPoint = phoneFocus.nodes.find(n => n.id === 'phone')?.data?.attachmentPoint;
if (!handPoint || Math.abs(phoneFocus.camera.x + phoneFocus.camera.width / 2 - handPoint.x) > 1 || Math.abs(phoneFocus.camera.y + phoneFocus.camera.height / 2 - handPoint.y) > 1) throw new Error('Renderer fixture: camera focus must follow the attached phone at the animated hand anchor');

const Fixture = () => <V8SceneGraphRenderer graph={V8RendererFixture}/>;
export const V8RendererTest = () => <Composition id="V8RendererTest" component={Fixture} durationInFrames={V8RendererFixture.durationFrames} fps={30} width={1080} height={1920}/>;
