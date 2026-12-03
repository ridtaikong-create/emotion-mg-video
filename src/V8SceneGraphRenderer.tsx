import React, { ReactNode } from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { CharacterV4, characterV4Scale } from './CharacterV4';
import { V8Node, V8ResolvedNode, V8SceneGraph, V8Shot } from './V8SceneGraph';
import { resolveV8SceneAtFrame, resolveV8SceneForShot, resolveV8Transition } from './V8SceneGraphRuntime';

const paper = '#f4ebdd', ink = '#614638', clay = '#c87650', sage = '#829977', wood = '#aa8966';
const wrap = (n: V8ResolvedNode, children: ReactNode) => <g key={n.id} opacity={n.transform.opacity} transform={`translate(${n.transform.x} ${n.transform.y}) rotate(${n.transform.rotation}) scale(${n.transform.scale})`}>{children}</g>;

const PhoneArt: React.FC<{ n: V8ResolvedNode }> = ({ n }) => {
  const messages = n.messages ?? [];
  return <g transform={`scale(${n.transform.width / 220} ${n.transform.height / 400})`}>
    <rect x="0" y="0" width="220" height="400" rx="28" fill="#5b4a3b"/>
    <rect x="9" y="10" width="202" height="380" rx="23" fill="#fffaf0"/>
    <rect x="83" y="16" width="54" height="7" rx="4" fill="#b9a082"/>
    <text x="110" y="52" textAnchor="middle" fill={ink} fontSize="14" fontFamily="Noto Sans CJK SC,sans-serif">{n.data?.contactName ?? '聊天'}</text>
    {messages.slice(-5).map((m: any, i: number) => {
      const y = 76 + i * 57, right = m.from === (n.data?.owner ?? 'woman');
      const x = right ? 94 : 20, width = right ? 108 : 106;
      const label = String(m.text ?? '').slice(0, 11);
      return <g key={m.id}>
        <rect x={x} y={y} width={width} height="44" rx="13" fill={right ? '#dce5d4' : '#efe2d1'} stroke="#d8c8b2" strokeWidth="1"/>
        <text x={x + 8} y={y + 19} fill={ink} fontSize="12" fontFamily="Noto Sans CJK SC,sans-serif">{label}</text>
        {m.status === 'recalled' && <text x={x + 8} y={y + 36} fill="#a17864" fontSize="8">已撤回</text>}
        {m.status === 'sending' && <circle cx={x + width - 9} cy={y + 36} r="3" fill={clay}/>}
      </g>;
    })}
    {n.status && <text x="110" y="370" textAnchor="middle" fill="#937c64" fontSize="11" fontFamily="Noto Sans CJK SC,sans-serif">{n.status}</text>}
    <circle cx="110" cy="382" r="4" fill="#ad9679"/>
  </g>;
};

function Asset({ n, attachedProp, attachedAnchor }: { n: V8ResolvedNode; attachedProp?: ReactNode; attachedAnchor?: V8ResolvedNode['anchor'] }): React.ReactElement | null {
  const w = n.transform.width, h = n.transform.height, d = n.data ?? {};
  switch (n.assetId) {
    case 'paper.warm': return wrap(n, <rect width={w} height={h} fill={d.color ?? paper}/>);
    case 'room.wall-window': return wrap(n, <g>
      <rect width={w} height={h} fill={d.wall ?? '#f3e8d9'}/>
      <path d={`M0 ${h * .74}H${w}`} stroke="#c3a887" strokeWidth={Math.max(10, w * .012)}/>
      <rect x={w * .62} y={h * .16} width={w * .25} height={h * .29} rx={12} fill="#dfe5d6" stroke="#ad9274" strokeWidth={10}/>
      <path d={`M${w * .745} ${h * .16}V${h * .45}M${w * .62} ${h * .305}H${w * .87}`} stroke="#c6ad8e" strokeWidth={7}/>
      <ellipse cx={w * .81} cy={h * .32} rx={w * .06} ry={h * .05} fill="#fff3d8" opacity=".7"/>
    </g>);
    case 'furniture.sofa': return wrap(n, <g>
      <rect x={w * .08} y={h * .12} width={w * .84} height={h * .58} rx={h * .17} fill="#c6cdb8"/>
      <rect x={w * .04} y={h * .47} width={w * .92} height={h * .35} rx={h * .12} fill="#d4d8c4"/>
      <rect x={w * .12} y={h * .45} width={w * .35} height={h * .22} rx={h * .06} fill="#e9e0d3"/>
      <path d={`M${w * .15} ${h * .82}v${h * .12}m${w * .7}-${h * .12}v${h * .12}`} stroke={wood} strokeWidth={Math.max(8, w * .018)}/>
    </g>);
    case 'furniture.chair': return wrap(n, <g>
      <path d={`M${w * .2} ${h * .62}V${h * .12}Q${w * .2} 0 ${w * .5} 0Q${w * .8} 0 ${w * .8} ${h * .12}V${h * .62}`} fill="#bf9b77" stroke="#987453" strokeWidth={Math.max(8, w * .035)}/>
      <rect x={w * .15} y={h * .55} width={w * .7} height={h * .16} rx={h * .05} fill="#d1b08a"/>
      <path d={`M${w * .24} ${h * .7}v${h * .28}m${w * .52}-${h * .28}v${h * .28}`} stroke="#8b6e4e" strokeWidth={Math.max(8, w * .04)}/>
    </g>);
    case 'furniture.table': return wrap(n, <g>
      <ellipse cx={w / 2} cy={h * .26} rx={w * .49} ry={h * .23} fill="#b99470"/>
      <path d={`M${w * .5} ${h * .32}v${h * .62}M${w * .18} ${h * .94}h${w * .64}`} stroke="#8d704f" strokeWidth={Math.max(10, w * .035)}/>
      <ellipse cx={w / 2} cy={h * .25} rx={w * .46} ry={h * .18} fill="#d4b593"/>
    </g>);
    case 'furniture.door': return wrap(n, <g>
      <rect x={w * .15} y={h * .04} width={w * .7} height={h * .94} rx={8} fill="#c5a47f" stroke="#8b704f" strokeWidth={10}/>
      <circle cx={w * .72} cy={h * .53} r={Math.max(9, w * .035)} fill="#f0d8a8"/>
    </g>);
    case 'character.woman.v4': case 'character.man.v4': {
      return <g key={n.id} opacity={n.transform.opacity} transform={`rotate(${n.transform.rotation} ${n.transform.x} ${n.transform.y})`}>
        <CharacterV4 gender={n.role ?? (n.assetId.includes('woman') ? 'woman' : 'man')} x={n.transform.x} y={n.transform.y} scale={characterV4Scale(n.transform.width, n.transform.height, n.transform.scale)} pose={(n.pose ?? 'chat') as any} frame={n.data?.frame ?? 0} action={n.data?.action ?? 'talk'} previousAction={n.data?.previousAction ?? 'talk'} progress={n.data?.actionProgress ?? 1} flip={!!n.data?.flip || n.facing === 'mirrored-front'} expression={n.expression as any} gazeDirection={n.data?.gazeDirection} attachedProp={attachedProp} attachedAnchor={attachedAnchor as any} suppressBuiltInPhone/>
      </g>;
    }
    case 'prop.phone': return wrap(n, <PhoneArt n={n}/>);
    case 'prop.note': case 'prop.photo': return wrap(n, <g>
      <rect width={w} height={h} rx={12} fill={n.assetId === 'prop.photo' ? '#c7a981' : '#fff9ed'} stroke="#b99a79" strokeWidth={5}/>
      {n.assetId === 'prop.photo' && <rect x={w * .06} y={h * .06} width={w * .88} height={h * .7} fill="#dce4d5"/>}
      <text x={w * .08} y={h * .42} fill={ink} fontSize={d.fontSize ?? 24} fontWeight="700" fontFamily="Noto Sans CJK SC,sans-serif">{d.text ?? ''}</text>
    </g>);
    case 'psych.energy-bar': return wrap(n, <g>
      <rect width={w} height={h} rx={h / 2} fill="#eadfce"/>
      <rect width={w * Math.max(0, Math.min(1, d.value ?? .6))} height={h} rx={h / 2} fill={d.color ?? clay}/>
    </g>);
    case 'shape.rect': return wrap(n, <rect width={w} height={h} rx={d.radius ?? 0} fill={d.fill ?? 'none'} stroke={d.stroke ?? 'none'} strokeWidth={d.strokeWidth ?? 0}/>);
    case 'shape.ellipse': return wrap(n, <ellipse cx={w / 2} cy={h / 2} rx={w / 2} ry={h / 2} fill={d.fill ?? 'none'} stroke={d.stroke ?? 'none'} strokeWidth={d.strokeWidth ?? 0}/>);
    case 'shape.path': return wrap(n, <path d={d.d ?? ''} fill={d.fill ?? 'none'} stroke={d.stroke ?? clay} strokeWidth={d.strokeWidth ?? 6} strokeLinecap="round" strokeLinejoin="round"/>);
    case 'text.label': return wrap(n, <text x={0} y={d.baseline ?? h * .75} fill={d.fill ?? ink} fontSize={d.fontSize ?? 28} fontWeight={d.fontWeight ?? 700} fontFamily="Noto Sans CJK SC,sans-serif">{d.text ?? ''}</text>);
    case 'group.layer': return null;
    default: return null;
  }
}

function SceneLayer({ graph, shot, frame, opacity = 1, excluded = new Set<string>(), included, camera }: { graph: V8SceneGraph; shot: V8Shot; frame: number; opacity?: number; excluded?: Set<string>; included?: Set<string>; camera?: V8Shot['camera'] }) {
  const scene = resolveV8SceneForShot(graph, shot, frame), nodes = scene.nodes.filter(n => !excluded.has(n.id) && (!included || included.has(n.id))).sort((a, b) => a.zIndex - b.zIndex);
  const attachedByParent = new Map<string, V8ResolvedNode>();
  for (const n of scene.nodes) if (n.kind === 'phone' && n.parentId) attachedByParent.set(n.parentId, n);
  const view = camera ?? scene.camera;
  return <g opacity={opacity} data-layer={shot.id}>
    {nodes.map(n => {
      if (n.kind === 'phone' && n.parentId) return null;
      if (n.kind === 'actor') {
        const motionEvent = [...graph.events].sort((a, b) => a.startFrame - b.startFrame).reverse().find(e => e.targetId === n.id && e.type === 'motion' && frame >= e.startFrame && frame <= e.endFrame);
        const actionProgress = motionEvent?.type === 'motion' ? Math.max(0, Math.min(1, (frame - motionEvent.startFrame) / (motionEvent.endFrame - motionEvent.startFrame))) : n.data?.actionProgress ?? 1;
        const gazeTarget = n.gazeAt ? scene.nodes.find(t => t.id === n.gazeAt) : undefined;
        const dx = gazeTarget ? gazeTarget.transform.x + gazeTarget.transform.width / 2 - n.transform.x : 0;
        const dy = gazeTarget ? gazeTarget.transform.y + gazeTarget.transform.height / 2 - (n.transform.y + 140 * n.transform.scale) : 0;
        const gazeDirection = n.data?.gazeDirection ?? (gazeTarget ? Math.abs(dx) > Math.abs(dy) ? dx < 0 ? 'left' : 'right' : dy < 0 ? 'up' : 'down' : 'forward');
        const motionAction = motionEvent?.type === 'motion' ? motionEvent.to : n.data?.action;
        const attached = attachedByParent.get(n.id);
        const attachedProp = attached ? <PhoneArt n={attached}/> : null;
        const withProp = { ...n, data: { ...n.data, frame, actionProgress, action: motionAction, previousAction: motionEvent?.type === 'motion' ? motionEvent.from : n.data?.action ?? 'talk', gazeDirection } } as V8ResolvedNode;
        return <Asset key={n.id} n={withProp} attachedProp={attachedProp} attachedAnchor={attached?.anchor}/>;
      }
      return <Asset key={n.id} n={n}/>;
    })}
  </g>;
}

export const V8SceneGraphRenderer: React.FC<{ graph: V8SceneGraph }> = ({ graph }) => {
  const frame = useCurrentFrame();
  const tr = resolveV8Transition(graph, frame), current = tr.shot;
  const currentScene = resolveV8SceneAtFrame(graph, frame);
  if (!tr.previous) return <AbsoluteFill style={{ background: paper }}><svg width="100%" height="100%" viewBox={`${currentScene.camera.x} ${currentScene.camera.y} ${currentScene.camera.width} ${currentScene.camera.height}`}>
    <SceneLayer graph={graph} shot={current} frame={frame}/>
  </svg></AbsoluteFill>;
  const prev = tr.previous, prevScene = resolveV8SceneForShot(graph, prev, frame);
  const p = tr.progress;
  const oldIds = new Set(prev.objectIds), newIds = new Set(current.objectIds), shared = new Set([...oldIds].filter(id => newIds.has(id)));
  const oldOnly = new Set([...oldIds].filter(id => !shared.has(id))), newOnly = new Set([...newIds].filter(id => !shared.has(id)));
  const cam = { x: prevScene.camera.x + (currentScene.camera.x - prevScene.camera.x) * p, y: prevScene.camera.y + (currentScene.camera.y - prevScene.camera.y) * p, width: prevScene.camera.width + (currentScene.camera.width - prevScene.camera.width) * p, height: prevScene.camera.height + (currentScene.camera.height - prevScene.camera.height) * p };
  if (tr.kind === 'push' && current.transitionIn?.kind === 'push') {
    const dx = current.transitionIn.direction === 'left' ? -cam.width : current.transitionIn.direction === 'right' ? cam.width : 0;
    const dy = current.transitionIn.direction === 'up' ? -cam.height : current.transitionIn.direction === 'down' ? cam.height : 0;
    return <AbsoluteFill style={{ background: paper }}><svg width="100%" height="100%" viewBox={`${cam.x} ${cam.y} ${cam.width} ${cam.height}`}>
      <g transform={`translate(${dx * p} ${dy * p})`}><SceneLayer graph={graph} shot={prev} frame={frame}/></g>
      <g transform={`translate(${-dx * (1 - p)} ${-dy * (1 - p)})`}><SceneLayer graph={graph} shot={current} frame={frame}/></g>
    </svg></AbsoluteFill>;
  }
  return <AbsoluteFill style={{ background: paper }}><svg width="100%" height="100%" viewBox={`${cam.x} ${cam.y} ${cam.width} ${cam.height}`}>
    <SceneLayer graph={graph} shot={prev} frame={frame} opacity={1 - p} included={oldOnly}/>
    <SceneLayer graph={graph} shot={current} frame={frame} opacity={p} included={newOnly}/>
    {shared.size > 0 && <SceneLayer graph={graph} shot={current} frame={frame} included={shared}/>}
  </svg></AbsoluteFill>;
};
