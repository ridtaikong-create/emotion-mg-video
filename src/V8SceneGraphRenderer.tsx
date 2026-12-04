import React, { ReactNode } from 'react';
import { AbsoluteFill, staticFile, useCurrentFrame } from 'remotion';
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
      const x = right ? 78 : 14, width = 128;
      const label = String(m.text ?? ''), line1 = label.slice(0, 7), line2 = label.slice(7, 14);
      return <g key={m.id}>
        <rect x={x} y={y} width={width} height="49" rx="13" fill={right ? '#dce5d4' : '#efe2d1'} stroke="#d8c8b2" strokeWidth="1"/>
        <text x={x + 7} y={y + 19} fill={ink} fontSize="11" fontFamily="Noto Sans CJK SC,sans-serif">{line1}</text>
        {line2 && <text x={x + 7} y={y + 36} fill={ink} fontSize="11" fontFamily="Noto Sans CJK SC,sans-serif">{line2}</text>}
        {m.status === 'recalled' && <text x={x + 8} y={y + 46} fill="#a17864" fontSize="8">已撤回</text>}
        {m.status === 'sending' && <circle cx={x + width - 9} cy={y + 40} r="3" fill={clay}/>}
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
    case 'room.scene': {
      const type = d.sceneType ?? 'living';
      if (type === 'outdoor') return wrap(n, <g>
        <defs><linearGradient id={`sky-${n.id}`} x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#f8d6a5"/><stop offset=".62" stopColor="#f5c38f"/><stop offset="1" stopColor="#e9a879"/></linearGradient></defs>
        <rect width={w} height={h} fill={`url(#sky-${n.id})`}/><circle cx={w*.72} cy={h*.34} r={w*.085} fill="#fff0c3" opacity=".9"/>
        <path d={`M0 ${h*.68} Q${w*.25} ${h*.57} ${w*.44} ${h*.66} T${w} ${h*.61} V${h} H0Z`} fill="#c9b69c"/>
        {[.08,.2,.34,.48,.62,.8,.92].map((x,i)=><rect key={i} x={w*x} y={h*(.48+(i%3)*.045)} width={w*.09} height={h*.26} fill={i%2?'#aa9986':'#ba9f87'} opacity=".6"/>)}
        <path d={`M0 ${h*.77}H${w}M0 ${h*.84}H${w}`} stroke="#927b65" strokeWidth={Math.max(8,w*.012)}/>
        <path d={`M${w*.16} ${h*.78}V${h*.36}M${w*.1} ${h*.43}q${w*.06}-${h*.12} ${w*.12} 0m-${w*.12} ${h*.05}q-${w*.06}-${h*.12}-${w*.12}-${h*.02}`} fill="none" stroke="#6e8868" strokeWidth={Math.max(10,w*.018)} strokeLinecap="round"/>
      </g>);
      if (type === 'desk') return wrap(n, <g>
        <rect width={w} height={h} fill="#d7bf9e"/><path d={`M0 ${h*.2}H${w}M0 ${h*.82}H${w}`} stroke="#c5a983" strokeWidth={8}/>
        <rect x={w*.08} y={h*.12} width={w*.84} height={h*.78} rx={26} fill="#f5ead8" stroke="#b79570" strokeWidth={9}/>
        <path d={`M${w*.16} ${h*.26}h${w*.46}m-${w*.46} ${h*.06}h${w*.36}m-${w*.36} ${h*.06}h${w*.4}`} stroke="#d3c2a7" strokeWidth={5} strokeLinecap="round"/>
        <rect x={w*.68} y={h*.22} width={w*.15} height={h*.34} rx={12} fill="#d8e2d8" stroke="#ac9879" strokeWidth={5}/>
        <path d={`M${w*.28} ${h*.62}q${w*.26}-${h*.1} ${w*.5} ${h*.03}`} fill="none" stroke="#c87650" strokeWidth={9} strokeLinecap="round"/>
      </g>);
      if (type === 'consult') return wrap(n, <g>
        <rect width={w} height={h} fill="#efe0ce"/><path d={`M0 ${h*.72}H${w}`} stroke="#b79472" strokeWidth={10}/><rect y={h*.72} width={w} height={h*.28} fill="#d1b99b"/>
        <path d={`M${w*.08} ${h*.44}q0-${h*.25} ${w*.18}-${h*.25}h${w*.12}q${w*.18}0 ${w*.18} ${h*.25}v${h*.28}H${w*.08}Z`} fill="#b9b59d"/>
        <rect x={w*.7} y={h*.18} width={w*.2} height={h*.5} fill="#a77d59"/><path d={`M${w*.71} ${h*.34}h${w*.18}m-${w*.18} ${h*.14}h${w*.18}m-${w*.18} ${h*.14}h${w*.18}`} stroke="#efdfc8" strokeWidth={7}/>
        <path d={`M${w*.46} ${h*.18}q${w*.08}-${h*.14} ${w*.16}0v${h*.4}h-${w*.16}Z`} fill="#d8e0d5" stroke="#b28f6e" strokeWidth={7}/><ellipse cx={w*.79} cy={h*.67} rx={w*.07} ry={h*.035} fill="#829477"/>
      </g>);
      if (type === 'kitchen') return wrap(n, <g>
        <rect width={w} height={h} fill="#f1e5d6"/><rect y={h*.72} width={w} height={h*.28} fill="#ccb293"/>
        <rect x={w*.1} y={h*.16} width={w*.38} height={h*.31} fill="#d9e3da" stroke="#a88d6e" strokeWidth={9}/><path d={`M${w*.29} ${h*.16}v${h*.31}M${w*.1} ${h*.31}h${w*.38}`} stroke="#a88d6e" strokeWidth={6}/>
        <rect x={w*.6} y={h*.12} width={w*.3} height={h*.42} fill="#e5d1b8" stroke="#ad8c6b" strokeWidth={7}/><path d={`M${w*.6} ${h*.33}h${w*.3}m-${w*.15}-${h*.21}v${h*.42}`} stroke="#ad8c6b" strokeWidth={6}/>
        <path d={`M${w*.08} ${h*.65}h${w*.84}m-${w*.7}0v${h*.29}m${w*.56}-${h*.29}v${h*.29}`} stroke="#927453" strokeWidth={12}/>
      </g>);
      if (type === 'memory') return wrap(n, <g>
        <rect width={w} height={h} fill="#eadac3"/><rect x={w*.08} y={h*.1} width={w*.84} height={h*.64} rx={30} fill="#f8eddd" stroke="#cbb293" strokeWidth={8}/>
        <path d={`M${w*.13} ${h*.69}q${w*.2}-${h*.12} ${w*.38}0t${w*.36}0`} fill="none" stroke="#c87650" strokeWidth={6} strokeDasharray="12 12"/>
        <circle cx={w*.2} cy={h*.82} r={w*.035} fill="#d3a67a"/><circle cx={w*.8} cy={h*.82} r={w*.035} fill="#d3a67a"/>
      </g>);
      if (type === 'entry') return wrap(n, <g>
        <rect width={w} height={h} fill="#f0e5d7"/><rect y={h*.75} width={w} height={h*.25} fill="#cdb89d"/>
        <path d={`M${w*.52} ${h*.12}h${w*.36}v${h*.63}H${w*.52}Z`} fill="#c5a17b" stroke="#8f714f" strokeWidth={12}/>
        <circle cx={w*.82} cy={h*.45} r={w*.015} fill="#f3dfa9"/><rect x={w*.08} y={h*.6} width={w*.28} height={h*.12} rx={12} fill="#b99a78"/>
        <path d={`M${w*.13} ${h*.6}v-${h*.22}h${w*.18}v${h*.22}`} fill="#879477"/>
      </g>);
      if (type === 'phone') return wrap(n, <g>
        <rect width={w} height={h} fill="#f7e8d9"/><path d={`M${w*.08} ${h*.12}h${w*.84}M${w*.08} ${h*.84}h${w*.84}`} stroke="#d8c3a7" strokeWidth={4} strokeDasharray="4 18"/>
        <circle cx={w*.17} cy={h*.28} r={w*.09} fill="#e8d7c4"/><circle cx={w*.83} cy={h*.64} r={w*.11} fill="#e0e6d8"/>
      </g>);
      const windowX = type === 'study' ? .12 : type === 'cafe' ? .54 : .63;
      const windowY = type === 'bedroom' ? .18 : .13;
      const windowW = type === 'cafe' ? .32 : .25;
      return wrap(n, <g>
        <rect width={w} height={h} fill={d.wall ?? (type==='cafe'?'#e8d1b4':'#f3e8d9')}/>
        <rect y={h*.73} width={w} height={h*.27} fill={type==='cafe'?'#caa47e':'#dcc8ad'}/>
        <path d={`M0 ${h*.73}H${w}`} stroke="#b89977" strokeWidth={Math.max(8,w*.012)}/>
        {type==='bedroom' && <g><rect x={w*.06} y={h*.49} width={w*.45} height={h*.27} rx={20} fill="#d9c9b9"/><rect x={w*.09} y={h*.46} width={w*.16} height={h*.1} rx={18} fill="#fff8ea"/><path d={`M${w*.05} ${h*.75}h${w*.48}`} stroke="#9b7c61" strokeWidth={10}/></g>}
        {type==='study' && <g><rect x={w*.69} y={h*.22} width={w*.22} height={h*.43} fill="#a77f5f"/><path d={`M${w*.7} ${h*.34}h${w*.2}m-${w*.2} ${h*.13}h${w*.2}m-${w*.2} ${h*.13}h${w*.2}`} stroke="#f0ddbf" strokeWidth={7}/></g>}
        {type==='cafe' && <g><rect x={w*.08} y={h*.18} width={w*.34} height={h*.37} fill="#d2e0d9" stroke="#9d7958" strokeWidth={10}/><path d={`M${w*.25} ${h*.18}v${h*.37}M${w*.08} ${h*.36}h${w*.34}`} stroke="#a38160" strokeWidth={7}/><path d={`M${w*.72} ${h*.08}v${h*.1}m-${w*.04} ${h*.1}h${w*.08}`} stroke="#997656" strokeWidth={8}/><circle cx={w*.72} cy={h*.31} r={w*.07} fill="#ffd994" opacity=".8"/></g>}
        <rect x={w*windowX} y={h*windowY} width={w*windowW} height={h*.3} rx={10} fill="#d8e1d9" stroke="#ad8e6b" strokeWidth={10}/>
        <path d={`M${w*(windowX+windowW/2)} ${h*windowY}v${h*.3}M${w*windowX} ${h*(windowY+.15)}h${w*windowW}`} stroke="#b79776" strokeWidth={7}/>
        <ellipse cx={w*(windowX+windowW*.68)} cy={h*(windowY+.1)} rx={w*.04} ry={h*.03} fill="#fff0c6" opacity=".85"/>
        {(type==='living'||type==='bedroom') && <g><path d={`M${w*.04} ${h*.18}q${w*.09} ${h*.07} ${w*.18} 0v${h*.35}q-${w*.09} ${h*.07}-${w*.18} 0Z`} fill="#cfb69a" opacity=".75"/><path d={`M${w*.04} ${h*.2}v${h*.31}m${w*.18}-${h*.31}v${h*.31}`} stroke="#b49675" strokeWidth={8}/></g>}
        <ellipse cx={w*.83} cy={h*.69} rx={w*.06} ry={h*.035} fill="#9c987e" opacity=".35"/><path d={`M${w*.83} ${h*.68}v-${h*.16}m0 ${h*.04}q-${w*.11}-${h*.13}-${w*.1}-${h*.02}q${w*.1} ${h*.03} ${w*.1} ${h*.1}q${w*.1}-${h*.14} ${w*.11}-${h*.04}q-${w*.04} ${h*.09}-${w*.11} ${h*.12}`} fill="#869675"/>
      </g>);
    }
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
    case 'furniture.bed': return wrap(n, <g>
      <rect x={w*.04} y={h*.25} width={w*.92} height={h*.58} rx={h*.08} fill="#d8c7b6"/><rect x={w*.12} y={h*.18} width={w*.76} height={h*.46} rx={h*.07} fill="#fff7ec"/><path d={`M${w*.08} ${h*.77}v${h*.16}m${w*.84}-${h*.16}v${h*.16}`} stroke="#9a7b60" strokeWidth={Math.max(9,w*.03)}/>
    </g>);
    case 'furniture.bookshelf': return wrap(n, <g><rect width={w} height={h} fill="#a87f5c"/><path d={`M0 ${h*.32}h${w}M0 ${h*.64}h${w}`} stroke="#ead9bd" strokeWidth={9}/>{[0,1,2].map(row=><g key={row}>{[0,1,2,3].map(col=><rect key={col} x={w*(.08+col*.22)} y={h*(.06+row*.32)} width={w*.14} height={h*.22} rx={4} fill={['#c87650','#829477','#d4ac78','#7d786d'][(row+col)%4]}/>)}</g>)}</g>);
    case 'furniture.bench': return wrap(n, <g><rect x={w*.1} y={h*.24} width={w*.8} height={h*.18} rx={h*.05} fill="#b89068"/><rect x={w*.12} y={h*.45} width={w*.76} height={h*.18} rx={h*.05} fill="#c7a47a"/><path d={`M${w*.2} ${h*.63}v${h*.32}m${w*.6}-${h*.32}v${h*.32}`} stroke="#866a4c" strokeWidth={Math.max(9,w*.035)}/></g>);
    case 'prop.suitcase': return wrap(n, <g><rect x={w*.08} y={h*.22} width={w*.84} height={h*.72} rx={h*.09} fill="#9c7359" stroke="#73563f" strokeWidth={7}/><path d={`M${w*.35} ${h*.22}v-${h*.13}q0-${h*.06} ${w*.08}-${h*.06}h${w*.14}q${w*.08} 0 ${w*.08} ${h*.06}v${h*.13}M${w*.5} ${h*.25}v${h*.65}`} fill="none" stroke="#e4c9a3" strokeWidth={8}/><circle cx={w*.23} cy={h*.56} r={h*.025} fill="#e9d1ae"/></g>);
    case 'prop.backpack': return wrap(n, <g><path d={`M${w*.22} ${h*.3}q0-${h*.18} ${w*.28}-${h*.18}q${w*.28}0 ${w*.28} ${h*.18}l${w*.12} ${h*.56}q0 ${h*.12}-${w*.12} ${h*.12}H${w*.22}q-${w*.12} 0-${w*.12}-${h*.12}Z`} fill="#879178" stroke="#67715d" strokeWidth={7}/><rect x={w*.29} y={h*.49} width={w*.42} height={h*.22} rx={h*.04} fill="#a5a98c"/></g>);
    case 'prop.folder': return wrap(n, <g><path d={`M0 ${h*.15}h${w*.38}l${w*.08} ${h*.1}H${w}v${h*.72}H0Z`} fill="#ead5ac" stroke="#ac895e" strokeWidth={6}/><text x={w*.08} y={h*.56} fill={ink} fontSize={d.fontSize ?? Math.min(26,h*.16)} fontWeight="700" fontFamily="Noto Sans CJK SC,sans-serif">{d.text ?? '材料整理'}</text></g>);
    case 'prop.calendar': return wrap(n, <g><rect width={w} height={h} rx={12} fill="#fff8eb" stroke="#b89978" strokeWidth={6}/><rect width={w} height={h*.24} rx={12} fill="#c87c57"/><text x={w*.08} y={h*.17} fill="#fff8ed" fontSize={h*.13} fontWeight="700" fontFamily="Noto Sans CJK SC,sans-serif">{d.title ?? '时间'}</text>{[0,1,2,3,4].map(i=><g key={i}><circle cx={w*(.18+i*.16)} cy={h*.48} r={h*.045} fill={i<(d.markedCount??0)?'#c87650':'#d8cbb8'}/><circle cx={w*(.18+i*.16)} cy={h*.7} r={h*.045} fill={i<(d.markedCount??0)-2?'#c87650':'#d8cbb8'}/></g>)}</g>);
    case 'character.woman.v4': case 'character.man.v4': {
      return <g key={n.id} opacity={n.transform.opacity} transform={`rotate(${n.transform.rotation} ${n.transform.x} ${n.transform.y})`}>
        <CharacterV4 gender={n.role ?? (n.assetId.includes('woman') ? 'woman' : 'man')} x={n.transform.x} y={n.transform.y} scale={characterV4Scale(n.transform.width, n.transform.height, n.transform.scale)} pose={(n.pose ?? 'chat') as any} frame={n.data?.frame ?? 0} action={n.data?.action ?? 'talk'} previousAction={n.data?.previousAction ?? 'talk'} progress={n.data?.actionProgress ?? 1} flip={!!n.data?.flip || n.facing === 'mirrored-front'} expression={n.expression as any} gazeDirection={n.data?.gazeDirection} attachedProp={attachedProp} attachedAnchor={attachedAnchor as any} suppressBuiltInPhone/>
      </g>;
    }
    case 'character.woman.v8': case 'character.man.v8': {
      const role = n.role ?? (n.assetId.includes('woman') ? 'woman' : 'man');
      const poseAsset: Record<string, string> = {
        date: 'neutral', chat: 'gesture', phone: 'neutral', wait: 'seated-thinking',
        think: 'thinking', sad: 'sad', defense: 'arms-crossed', repair: 'gesture',
        walk: 'turning', argument: 'arms-crossed',
      };
      const expressionAsset: Record<string, string> = {
        neutral: 'neutral', happy: 'neutral', sad: 'sad', anxious: 'thinking',
        angry: 'arms-crossed', relieved: 'neutral',
      };
      const imagePose = poseAsset[n.pose ?? ''] ?? expressionAsset[n.expression ?? 'neutral'] ?? 'neutral';
      const mirrored = !!n.data?.flip || n.facing === 'mirrored-front';
      return wrap(n, <image
        href={staticFile(`assets/v8/characters/${role}/${imagePose}.png`)}
        x={0} y={0} width={w} height={h}
        preserveAspectRatio="xMidYMax meet"
        transform={mirrored ? `translate(${w} 0) scale(-1 1)` : undefined}
      />);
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
