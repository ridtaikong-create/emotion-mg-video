import React from 'react';
import originalPaths from './character-paths.json';
const paths=originalPaths.map(p=>({...p,attrs:{...p.attrs,fill:({'#c87650':'#c87650','#586e88':'#829977','#292b40':'#624536','#2f2e41':'#624536'} as Record<string,string>)[(p.attrs as any).fill]||(p.attrs as any).fill}}));
export type Pose='chat'|'date'|'hug'|'argument'|'cold'|'breakup'|'phone'|'wait'|'anxious'|'sad'|'think'|'defense'|'chase'|'repair'|'walk';
const Part=({ids}:{ids:number[]})=><>{ids.map(i=>{const p=paths[i];return React.createElement(p.tag,{...p.attrs,key:i})})}</>;
const clamp=(x:number)=>Math.max(0,Math.min(1,x));
export const CharacterV2:React.FC<{gender:'woman'|'man';pose:Pose;frame:number;x:number;y:number;scale?:number;flip?:boolean;progress?:number}>=({gender,pose,frame,x,y,scale=1,flip=false,progress=0})=>{
 const w=gender==='woman', cx=w?324.92843:600.96572,cy=w?226.33046:215.22911;
 const breath=Math.sin(frame/19)*1.7, talk=Math.sin(frame/3),sad=['sad','anxious','wait','breakup','think'].includes(pose), phone=['phone','wait','anxious'].includes(pose), standing=['hug','walk','chase','breakup','repair','defense'].includes(pose);
 const tilt=sad?12:pose==='argument'?-8:Math.sin(frame/24)*2;
 const blink=frame%113>107, hand=phone?-54:pose==='hug'?(w?-60:60):pose==='argument'?-50+Math.sin(frame/7)*16:pose==='repair'?-35:pose==='defense'?-80:pose==='cold'?24:Math.sin(frame/14)*6-8;
 const walk=pose==='walk'||pose==='chase'?Math.sin(frame/7)*19:0;
 return <g transform={`translate(${x} ${y+breath}) scale(${flip?-scale:scale} ${scale})`}>
 <ellipse cx="0" cy="548" rx="125" ry="14" fill="#a08a70" opacity=".3"/>
 <g transform={`translate(${-cx} ${90-cy})`}>
 {!standing&&<Part ids={w?[35,36,37,38,39,51,52]:[27,28,29,30,32,34]}/>}
 </g>
 {standing&&<g fill={w?'#c87650':'#768b68'} stroke={w?'#c87650':'#768b68'} strokeWidth={w?30:35} strokeLinecap="round">
 <path d="M-15 300 L-24 410 L-30 535" transform={`rotate(${walk} -15 300)`}/><path d="M26 300 L38 413 L48 535" transform={`rotate(${-walk} 26 300)`}/>
 <path d="M-44 542 L-12 542 M38 542 L71 542" stroke="#684d38" strokeWidth="20"/>
 {w&&<path d="M-38 265 L48 265 L65 360 L-50 360 Z" strokeWidth="1"/>}
 </g>}
 <g transform={`translate(${-cx} ${90-cy})`}><Part ids={w?[41,42]:[33]}/></g>
 <g transform={`rotate(${tilt} 0 125)`}>
 <g transform={`translate(${-cx} ${90-cy})`}><Part ids={w?[40]:[31]}/></g>
 <path d={w?"M-34 90 Q-55 25 -8 25 Q46 28 37 91 L24 77 Q0 57 -24 70 L-23 110 Z":"M-38 77 Q-44 28 0 32 Q45 26 38 77 L17 64 -22 67 Z"} fill={w?"#684732":"#483c2f"}/><g transform={`translate(${w?15:-18} 90)`} stroke="#393649" fill="none" strokeLinecap="round">
 <path d={blink?'M-3 0 l8 0':'M0 -2 l0 5'} strokeWidth="3.5"/>
 <path d={sad?'M-5 -13 l13 4':'M-4 -11 l10 -2'} strokeWidth="2.5"/>
 <path d={sad?'M-1 21 q6 -5 11 -1':`M-1 17 q7 ${pose==='chat'||pose==='argument'?6+talk*4:6} 12 -1`} strokeWidth="2"/>
 </g>
 {pose==='sad'&&<path d={`M17 ${103+frame%34} q-9 14 0 16 q9 -2 0 -16`} fill="#91bed4" opacity={1-frame%34/34}/>}
 </g>
 <g transform={`rotate(${hand} ${w?-14:16} 170)`}>
 <path d={`M${w?-14:16} 170 Q${w?-29:35} 210 ${w?22:-20} 247`} stroke={w?'#d48c63':'#9aad83'} strokeWidth="30" fill="none" strokeLinecap="round"/>
 <path d={`M${w?22:-20} 247 L${w?84:-80} 279`} stroke={w?'#f2cdb9':'#d9ac91'} strokeWidth="19" strokeLinecap="round"/>
 <ellipse cx={w?86:-82} cy="279" rx="12" ry="11" fill={w?'#f2cdb9':'#d9ac91'}/>
 {phone&&<g transform={`translate(${w?64:-101} 224) rotate(-14)`}><rect width="45" height="73" rx="7" fill="#252b46" stroke="#b1cee0" strokeWidth="2"/><rect x="5" y="8" width="35" height="52" rx="3" fill="#bbe3eb"/><path d="M12 25 H33 M12 35 H28" stroke="#6b96ad" strokeWidth="3"/></g>}
 </g>
 <g transform={`rotate(${pose==='hug'?(w?-50:50):pose==='argument'?12:Math.sin(frame/21)*3} ${w?25:-22} 170)`}>
 <path d={`M${w?25:-22} 170 Q${w?45:-40} 218 ${w?61:-58} 245`} stroke={w?'#bd704b':'#83986c'} strokeWidth="28" fill="none" strokeLinecap="round"/>
 <path d={`M${w?61:-58} 245 L${w?105:-103} 264`} stroke={w?'#f2cdb9':'#d9ac91'} strokeWidth="18" strokeLinecap="round"/>
 </g>
 {pose==='defense'&&<path d="M-105 150 Q0 110 105 150 L93 340 Q0 410 -93 340Z" stroke="#a2c7db" strokeWidth="3" fill="#a2c7db" fillOpacity=".13"/>}
 {pose==='anxious'&&Array.from({length:3},(_,i)=><path key={i} d={`M${-50+i*30} 22 q-18 -20 0 -39`} stroke="#f0c586" opacity={.4+.4*Math.sin(frame/6+i)} strokeWidth="3" fill="none"/>)}
 </g>
}
