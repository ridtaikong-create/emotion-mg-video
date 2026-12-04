import React from 'react';
import {AbsoluteFill,interpolate,useCurrentFrame,spring,useVideoConfig} from 'remotion';
import {Lottie} from '@remotion/lottie';
import heart from './connection-heart.json';
import {CharacterV2 as Character,Pose} from './CharacterV2';
import {themeV2} from './theme-v2';
export type Shot={start:number;end:number;scene:Pose;title:string;accent:string;note:string;warm?:boolean};
const mix=(f:number,a:number,b:number)=>interpolate(f,[0,35],[a,b],{extrapolateLeft:'clamp',extrapolateRight:'clamp'});
export const SceneV2:React.FC<{shot:Shot;index:number}>=({shot,index})=>{
 const f=useCurrentFrame(),{fps}=useVideoConfig(),pop=spring({frame:f,fps,config:{damping:18,stiffness:90}}),p=shot.scene,warm=shot.warm;
 const bg=warm?'#e3c6a9':themeV2.cream, wall=warm?'#e7d3bc':'#e4d6be', ink=themeV2.brown;
 const solo=['phone','wait','think','anxious','sad','defense'].includes(p), split=['cold','breakup'].includes(p), hug=p==='hug', walk=['walk','chase'].includes(p),arg=p==='argument';
 const room=['客厅','卧室','咖啡厅','餐厅','街道','独处空间'][index%6];
 const drift=walk?mix(f,-130,50):hug?mix(f,-80,0):0;
 return <AbsoluteFill style={{background:bg,color:ink,fontFamily:'"Noto Sans CJK SC",sans-serif'}}>
 <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{position:'absolute'}}>
 <defs>
 <linearGradient id="wall" x2="1" y2="1"><stop stopColor={bg}/><stop offset="1" stopColor={wall}/></linearGradient>
 <radialGradient id="glow"><stop stopColor="#f8d99e" stopOpacity=".3"/><stop offset="1" stopColor="#f8d99e" stopOpacity="0"/></radialGradient>
 <linearGradient id="floor" x2="0" y2="1"><stop stopColor="#d0b69b"/><stop offset="1" stopColor="#d9c3ad"/></linearGradient>
 <linearGradient id="light" x2="0" y2="1"><stop stopColor="#ffe3aa" stopOpacity=".23"/><stop offset="1" stopColor="#ffe3aa" stopOpacity="0"/></linearGradient>
 <linearGradient id="vignette" x2="0" y2="1"><stop stopColor="#e9d1b9" stopOpacity=".35"/><stop offset=".4" stopColor="#e9d1b9" stopOpacity="0"/><stop offset="1" stopColor="#e9d1b9" stopOpacity=".8"/></linearGradient>
 </defs>
 <rect width="1080" height="1920" fill="url(#wall)"/><circle cx="900" cy="330" r="220" fill="#fff9e9" opacity=".4"/><path d="M40 560 Q550 450 1050 550" stroke="#c5b39b" strokeWidth="3" fill="none"/>
 <g opacity=".35">{Array.from({length:8},(_,i)=><rect key={i} x={i*153-20} y={670-i%3*65} width="125" height={800+i%3*65} fill="#d3bea4"/>)}
 {Array.from({length:36},(_,i)=><rect key={i} x={i%9*130+30} y={760+Math.floor(i/9)*128} width="15" height="26" fill={i%3?'#f7dba5':'#7d92af'} opacity={i%3?.65:.4}/>)}</g>
 <g transform={`translate(${solo?-85:0} 0)`}>
 <rect x="651" y="580" width="325" height="510" rx="160" fill="#b8c3a6" stroke="#899f82" strokeWidth="9"/>
 <path d="M813 585 V1090 M653 840 H970" stroke="#899f82" strokeWidth="6"/>
 {Array.from({length:0},(_,i)=>{const yy=590+(i*47+f*7)%485,xx=670+(i*67)%280;return <path key={i} d={`M${xx} ${yy} l-10 27`} stroke="#a4c8e6" opacity=".2" strokeWidth="2"/>})}
 </g>
 <circle cx="208" cy="935" r="270" fill="url(#glow)"/>
 <path d="M132 790 L282 790 L430 1415 L-30 1415Z" fill="url(#light)"/>
 <path d="M207 785 V1390 M157 1398 H257" stroke="#bbad96" strokeWidth="7"/>
 <path d="M162 697 H251 L281 791 H132Z" fill="#f6dba5"/>
 <rect x="55" y="935" width="102" height="152" rx="2" fill="#bc9c98" stroke="#e9c6ab" strokeWidth="5"/>
 <path d="M65 1075 L65 1000 L88 1000 V970 H110 V1030 H146 V1075" fill="#dcb09e"/>
 <path d="M83 1056 Q108 1012 135 1056" stroke="#654f69" strokeWidth="3" fill="none"/>
 <circle cx="104" cy="1010" r="17" fill="#f4d4b3"/>
 <circle cx="508" cy="660" r="39" fill="#e9dcc9" stroke="#86849b" strokeWidth="5"/>
 <path d={`M508 660 l${Math.sin(f/100)*20} -23 M508 660 L529 665`} stroke="#555c75" strokeWidth="3" strokeLinecap="round"/>
 <rect y="1420" width="1080" height="500" fill="url(#floor)"/>
 <path d="M0 1424 H1080" stroke="#68738e" strokeWidth="3" opacity=".5"/>
 <ellipse cx="558" cy="1425" rx="405" ry="46" fill="#a78f79" opacity=".35"/>
 {!walk&&<g><rect x="196" y="1050" width="685" height="184" rx="48" fill="#a7b59d"/><rect x="188" y="1156" width="710" height="95" rx="33" fill="#bdc6ad"/><rect x="218" y="1241" width="28" height="167" fill="#806956"/><rect x="841" y="1241" width="28" height="167" fill="#806956"/><path d="M535 1070 V1147" stroke="#869b80" strokeWidth="3"/>
 <rect x="815" y="1060" width="85" height="91" rx="25" fill="#ecdbbe" transform="rotate(12 860 1100)"/></g>}
 {split&&<rect x="525" y="565" width="13" height="860" fill="#a68572" opacity=".4"/>}
 <g transform={`translate(0 ${-4*Math.sin(f/60)})`}>
 <Character gender="woman" pose={p} frame={f} x={solo?530:hug?480+drift:walk?390+drift:335} y={walk||hug?820:795} scale={1.03}/>
 {!solo&&<Character gender="man" pose={p==='chase'?'walk':p} frame={f+25} x={hug?610-drift:walk?720+drift:750} y={walk||hug?818:798} scale={1.04} flip={p==='cold'||p==='breakup'}/>}
 </g>
 {p==='date'&&<g><ellipse cx="548" cy="1175" rx="142" ry="23" fill="#c49d8a"/><path d="M548 1196 V1400 M494 1405 H602" stroke="#bc9e8f" strokeWidth="10"/><ellipse cx="508" cy="1170" rx="28" ry="9" fill="#f4dfc5"/><ellipse cx="590" cy="1170" rx="28" ry="9" fill="#f4dfc5"/></g>}
 {(p==='phone'||p==='wait'||p==='chat'||p==='repair')&&<g transform={`translate(${solo?625:500} ${620+Math.sin(f/20)*4}) scale(${pop})`}>
 <rect x="-120" y="-65" width="268" height="100" rx="28" fill="#fffaf0"/><path d="M-72 34 L-97 67 L-91 28" fill="#fffaf0"/>
 <text x="14" y="-7" textAnchor="middle" fontSize="27" fill="#6e5140">{p==='wait'?'消息尚未回复':p==='repair'?'我们重新聊聊吧':p==='chat'?'想和你多待一会儿':'回来'}</text>
 {p==='wait'&&<text x="5" y="95" fontSize="22" fill="#9a806d">等待中 ···</text>}
 </g>}
 {arg&&<g stroke="#e49399" strokeWidth="6" fill="none"><path d={`M505 788 l45 35 -38 34 48 35`} transform={`translate(${Math.sin(f/3)*6} 0)`}/><path d="M430 706 l-30 -25 M638 704 l30 -25"/></g>}
 {p==='think'&&<g fill="none" stroke="#a8bfd2" strokeWidth="3"><circle cx="590" cy="745" r="7"/><circle cx="620" cy="705" r="12"/><ellipse cx="670" cy="620" rx="110" ry="63"/><text x="670" y="634" fontSize="44" fill="#ecdfc7" textAnchor="middle" stroke="none">？</text></g>}
 {p==='chase'&&<g stroke="#edc796" strokeWidth="4" fill="none" strokeDasharray="12 15" strokeDashoffset={-f*3}><path d="M320 740 Q540 570 800 740"/><path d="M800 1500 Q540 1610 320 1500"/></g>}
 {Array.from({length:20},(_,i)=><circle key={i} cx={(i*139+f*.25)%1080} cy={480+(i*97+f*.5)%1000} r={i%3+1} fill="#efd4af" opacity=".17"/>)}
 <rect width="1080" height="1920" fill="url(#vignette)"/>
 </svg>
 {['date','hug','chat','repair','walk'].includes(p)&&<div style={{position:'absolute',left:440,top:600,width:200,height:200,opacity:.7,transform:`scale(${.9+.1*Math.sin(f/7)})`}}><Lottie animationData={heart} loop/></div>}
 <div style={{position:'absolute',left:72,top:110,right:72,display:'flex',justifyContent:'space-between',alignItems:'center',fontSize:22,letterSpacing:4,color:'#866b59'}}><span>暖日 · 情绪笔记</span><span style={{fontSize:19,letterSpacing:2}}>JOURNAL / {String(index+1).padStart(2,'0')}</span></div>
 <div style={{position:'absolute',top:207,left:74,width:62,height:5,background:'#deaf91'}}/>
 <div style={{position:'absolute',top:259,left:72,right:65,transform:`translateY(${(1-pop)*22}px)`,opacity:pop}}>
 <div style={{fontSize:65,fontWeight:800,lineHeight:1.48,letterSpacing:1}}>{shot.title}<br/><span style={{color:'#c66a4c'}}>{shot.accent}</span></div>
 <div style={{marginTop:24,fontSize:27,letterSpacing:3,color:'#856b56'}}>{room} · {shot.note}</div>
 </div>
 <div style={{position:'absolute',left:72,bottom:103,width:936,height:2,background:'#8390a6',opacity:.28}}/>
 <div style={{position:'absolute',left:72,bottom:61,fontSize:18,color:'#8b7562',letterSpacing:3}}>暖日手记 / RELATIONSHIP JOURNAL</div>
 </AbsoluteFill>
}
