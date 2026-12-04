import React from 'react';
import {AbsoluteFill,Audio,Composition,Sequence,staticFile,useCurrentFrame} from 'remotion';
import {SceneV3} from './SceneV3';import {V3Shot} from './V3Types';
import data from './storyboard-v3.json';import subs from './subtitles-v2.json';
const shots=data as V3Shot[];
const Captions=()=>{const t=useCurrentFrame()/30,s=subs.find(x=>t>=x.start&&t<x.end+.04);return s?<div style={{position:'absolute',left:76,right:76,top:1550,textAlign:'center',fontFamily:'Noto Sans CJK SC,sans-serif',fontSize:44,lineHeight:1.6,fontWeight:700,color:'#614638'}}>{s.chars.map((c,i)=><span key={i} style={{color:t>=c.start?'#614638':'#9b856e',borderBottom:t>=c.start&&t<c.end?'3px solid #c87650':'none'}}>{c.text}</span>)}</div>:null};
const Film=()=> <AbsoluteFill style={{background:'#f4ebdd'}}>{shots.map((s,i)=><Sequence key={s.id} from={Math.round(s.start*30)} durationInFrames={Math.min(8602,Math.round(s.end*30)+16)-Math.round(s.start*30)}><SceneV3 shot={s} index={i}/></Sequence>)}<Captions/><Audio src={staticFile('audio.mp3')}/></AbsoluteFill>;
export const RootV3=()=> <Composition id="EmotionV3" component={Film} durationInFrames={8602} fps={30} width={1080} height={1920}/>;
