import React from 'react';
import { AbsoluteFill, Audio, Composition, staticFile, useCurrentFrame } from 'remotion';
import graphData from '../production/current/scenegraph-v8.json';
import subtitles from './subtitles-v8.json';
import { V8SceneGraph } from './V8SceneGraph';
import { V8SceneGraphRenderer } from './V8SceneGraphRenderer';
import { validateV8SceneGraph } from './V8SceneGraphRuntime';

const graph = graphData as unknown as V8SceneGraph;
const errors = validateV8SceneGraph(graph);
if (errors.length) throw new Error(`Invalid V8 production graph:\n${errors.join('\n')}`);

const CaptionOverlay: React.FC = () => {
  const frame = useCurrentFrame();
  const sec = frame / 30;
  const caption = subtitles.find((line) => sec >= line.start && sec < line.end);
  if (!caption) return null;
  return <div style={{
    position: 'absolute', left: 48, right: 48, bottom: 42, minHeight: 178,
    padding: '28px 42px', boxSizing: 'border-box', borderRadius: 30,
    background: 'rgba(255,250,241,.97)', border: '2px solid #e4d2b9',
    color: '#49372d', fontFamily: 'Noto Sans CJK SC, sans-serif',
    fontSize: 42, fontWeight: 700, lineHeight: 1.38, textAlign: 'center',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    boxShadow: '0 10px 28px rgba(94,62,40,.12)',
  }}>{caption.text}</div>;
};

const Visual: React.FC = () => <AbsoluteFill>
  <V8SceneGraphRenderer graph={graph}/>
  <CaptionOverlay/>
</AbsoluteFill>;
const Full: React.FC = () => <AbsoluteFill>
  <Visual/>
  <Audio src={staticFile('audio.mp3')} volume={1}/>
</AbsoluteFill>;

export const V8VisualComposition = () => <Composition id="V8Visual" component={Visual}
  durationInFrames={graph.durationFrames} fps={graph.fps} width={graph.width} height={graph.height}/>;
export const V8FullComposition = () => <Composition id="V8Full" component={Full}
  durationInFrames={graph.durationFrames} fps={graph.fps} width={graph.width} height={graph.height}/>;
