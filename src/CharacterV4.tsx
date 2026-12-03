import React, { ReactNode } from 'react';
import originalPaths from './character-paths.json';
const paths=originalPaths.map(p=>({...p,attrs:{...p.attrs,fill:({'#c87650':'#c87650','#586e88':'#829977','#292b40':'#624536','#2f2e41':'#624536'} as Record<string,string>)[(p.attrs as any).fill]||(p.attrs as any).fill}}));
export type Pose='chat'|'date'|'hug'|'argument'|'cold'|'breakup'|'phone'|'wait'|'anxious'|'sad'|'think'|'defense'|'chase'|'repair'|'walk';
const Part=({ids}:{ids:number[]})=><>{ids.map(i=>{const p=paths[i];return React.createElement(p.tag,{...p.attrs,key:i})})}</>;
const clamp=(x:number)=>Math.max(0,Math.min(1,x));
export const characterV4Scale=(width:number,height:number,scale:number)=>scale*Math.min(width/220,height/550);
const rotatePoint=(x:number,y:number,degrees:number,cx:number,cy:number):[number,number]=>{const a=degrees*Math.PI/180,dx=x-cx,dy=y-cy;return[cx+dx*Math.cos(a)-dy*Math.sin(a),cy+dx*Math.sin(a)+dy*Math.cos(a)]};
export function characterV4AnchorPoint(args:{gender:'woman'|'man';pose:Pose;frame:number;x:number;y:number;scale:number;flip?:boolean;rotation?:number;action?:string;progress?:number;previousAction?:string;anchor:'left-hand'|'right-hand'}){
 const w=args.gender==='woman',action=args.action??'talk',phase=clamp(args.progress??1),ease=phase*phase*(3-2*phase),phone=['phone','wait','anxious'].includes(args.pose);
 const target=action==='reject'?-85+Math.sin(args.frame/8)*8:action==='reach'?-65*ease:action==='write'?-30+Math.sin(args.frame/4)*8:phone?-54:args.pose==='hug'?(w?-60:60):args.pose==='argument'?-50+Math.sin(args.frame/7)*16:args.pose==='repair'?-35:args.pose==='defense'?-80:args.pose==='cold'?24:Math.sin(args.frame/14)*6-8;
 const previous=args.previousAction??'talk',previousHand=previous==='reject'?-85:previous==='reach'?-65:previous==='phone'?-54:previous==='argue'?-50:-8,hand=previousHand+(target-previousHand)*phase;
 const torso=action==='cry'?Math.sin(args.frame/3)*3:action==='reach'?-5*ease:action==='sit-down'?12*ease:action==='stand-up'?12*(1-ease):0;
 const second=args.pose==='hug'?(w?-50:50):args.pose==='argument'?12:Math.sin(args.frame/21)*3;
 let [ax,ay]=args.anchor==='right-hand'?(w?[86,279]:[-82,279]):(w?[105,264]:[-103,264]);
 [ax,ay]=rotatePoint(ax,ay,args.anchor==='right-hand'?hand:second,args.anchor==='right-hand'?(w?-14:16):(w?25:-22),170);
 [ax,ay]=rotatePoint(ax,ay,torso,0,300);
 const sign=args.flip?-1:1,breath=Math.sin(args.frame/19)*1.7,rise=action==='stand-up'?65*(1-ease):action==='sit-down'?65*ease:0;
 ax=args.x+sign*args.scale*ax; ay=args.y+breath+rise+args.scale*ay;
 [ax,ay]=rotatePoint(ax,ay,args.rotation??0,args.x,args.y);
 return{x:ax,y:ay};
}
export const CharacterV4:React.FC<{gender:'woman'|'man';pose:Pose;frame:number;x:number;y:number;scale?:number;flip?:boolean;progress?:number;action?:string;previousAction?:string;expression?:'neutral'|'happy'|'sad'|'anxious'|'angry'|'relieved';gazeDirection?:'forward'|'down'|'up'|'left'|'right'|'away';attachedProp?:ReactNode;attachedAnchor?:'left-hand'|'right-hand';suppressBuiltInPhone?:boolean}>=({gender,pose,frame,x,y,scale=1,flip=false,progress=0,action='talk',previousAction='talk',expression='neutral',gazeDirection='forward',attachedProp,attachedAnchor='right-hand',suppressBuiltInPhone=false})=>{
 const w=gender==='woman', cx=w?324.92843:600.96572,cy=w?226.33046:215.22911;
 const breath=Math.sin(frame/19)*1.7, talk=Math.sin(frame/3),sad=['cry','look-down'].includes(action)||['sad','anxious','wait','breakup','think'].includes(pose)||['sad','anxious'].includes(expression), phone=['phone','wait','anxious'].includes(pose), standing=['hug','walk','chase','breakup','repair','defense'].includes(pose)||action==='sit-down'||action==='stand-up';
 const phase=Math.min(1,Math.max(0,progress)),ease=phase*phase*(3-2*phase);
 const tilt=action==='look-up'?14-22*ease:action==='look-down'?20*ease:gazeDirection==='up'?-9:gazeDirection==='down'?14:sad?12:pose==='argument'||expression==='angry'?-8:Math.sin(frame/24)*2;
 const gazeX=gazeDirection==='left'?-3:gazeDirection==='right'?3:gazeDirection==='away'?(w?-3:3):0,gazeY=gazeDirection==='down'?3:gazeDirection==='up'?-2:0;
 const blink=frame%113>107, targetHand=action==='reject'?-85+Math.sin(frame/8)*8:action==='reach'?-65*ease:action==='write'?-30+Math.sin(frame/4)*8:phone?-54:pose==='hug'?(w?-60:60):pose==='argument'?-50+Math.sin(frame/7)*16:pose==='repair'?-35:pose==='defense'?-80:pose==='cold'?24:Math.sin(frame/14)*6-8;
 const previousHand=previousAction==='reject'?-85:previousAction==='reach'?-65:previousAction==='phone'?-54:previousAction==='argue'?-50:-8;
 const hand=previousHand+(targetHand-previousHand)*(Math.min(1,Math.max(0,progress)));
 const secondHand=pose==='hug'?(w?-50:50):pose==='argument'?12:Math.sin(frame/21)*3;
 const walk=pose==='walk'||pose==='chase'?Math.sin(frame/7)*25:0;
 const torso=action==='cry'?Math.sin(frame/3)*3:action==='reach'?-5*ease:action==='sit-down'?12*ease:action==='stand-up'?12*(1-ease):0;
 const bend=action==='sit-down'?ease:action==='stand-up'?1-ease:0;
 const kneeX=100*bend,kneeY=410-80*bend,ankleY=535-55*bend;
 const rise=action==='stand-up'?65*(1-ease):action==='sit-down'?65*ease:0;
 return <g transform={`translate(${x} ${y+breath+rise}) scale(${(flip?-scale:scale)*(action==='turn'?Math.cos(ease*Math.PI):1)} ${scale}) rotate(${torso} 0 300)`}>
 <ellipse cx="0" cy="548" rx="125" ry="14" fill="#a08a70" opacity=".3"/>
 <g transform={`translate(${-cx} ${90-cy})`}>
 {!standing&&<Part ids={w?[35,36,37,38,39,51,52]:[27,28,29,30,32,34]}/>}
 </g>
 {standing&&<g fill={w?'#c87650':'#768b68'} stroke={w?'#c87650':'#768b68'} strokeWidth={w?30:35} strokeLinecap="round">
 <g transform={`rotate(${walk} -15 300)`}><path d={`M-15 300 L${-24+kneeX} ${kneeY}`}/><g transform={`rotate(${Math.max(0,-walk)*1.5} ${-24+kneeX} ${kneeY})`}><path d={`M${-24+kneeX} ${kneeY} L${-30+kneeX} ${ankleY}`}/><path d={`M${-44+kneeX} ${ankleY+7} L${-12+kneeX} ${ankleY+7}`} stroke="#684d38" strokeWidth="20"/></g></g>
 <g transform={`rotate(${-walk} 26 300)`}><path d={`M26 300 L${38+kneeX} ${kneeY+3}`}/><g transform={`rotate(${Math.max(0,walk)*1.5} ${38+kneeX} ${kneeY+3})`}><path d={`M${38+kneeX} ${kneeY+3} L${48+kneeX} ${ankleY}`}/><path d={`M${38+kneeX} ${ankleY+7} L${71+kneeX} ${ankleY+7}`} stroke="#684d38" strokeWidth="20"/></g></g>
 {w&&<path d="M-38 265 L48 265 L65 360 L-50 360 Z" strokeWidth="1"/>}
 </g>}
 <g transform={`translate(${-cx} ${90-cy})`}><Part ids={w?[41,42]:[33]}/></g>
 <g transform={`rotate(${tilt} 0 125)`}>
 <g transform={`translate(${-cx} ${90-cy})`}><Part ids={w?[40]:[31]}/></g>
 <path d={w?"M-34 90 Q-55 25 -8 25 Q46 28 37 91 L24 77 Q0 57 -24 70 L-23 110 Z":"M-38 77 Q-44 28 0 32 Q45 26 38 77 L17 64 -22 67 Z"} fill={w?"#684732":"#483c2f"}/><g transform={`translate(${w?15:-18} 90)`} stroke="#393649" fill="none" strokeLinecap="round">
 <path transform={`translate(${gazeX} ${gazeY})`} d={blink?'M-3 0 l8 0':'M0 -2 l0 5'} strokeWidth="3.5"/>
 <path d={expression==='angry'?'M-5 -10 l12 -5':sad?'M-5 -13 l13 4':expression==='happy'?'M-4 -12 l10 1':'M-4 -11 l10 -2'} strokeWidth="2.5"/>
 <path d={sad?'M-1 21 q6 -5 11 -1':expression==='happy'||expression==='relieved'?'M-1 16 q7 10 13 0':expression==='angry'?'M-1 22 q6 -2 11 1':`M-1 17 q7 ${pose==='chat'||pose==='argument'?6+talk*4:6} 12 -1`} strokeWidth="2"/>
 </g>
 {(pose==='sad'||expression==='sad')&&<path d={`M17 ${103+frame%34} q-9 14 0 16 q9 -2 0 -16`} fill="#91bed4" opacity={1-frame%34/34}/>}
 </g>
 <g transform={`rotate(${hand} ${w?-14:16} 170)`}>
 <path d={`M${w?-14:16} 170 Q${w?-29:35} 210 ${w?22:-20} 247`} stroke={w?'#d48c63':'#9aad83'} strokeWidth="30" fill="none" strokeLinecap="round"/>
 <path d={`M${w?22:-20} 247 L${w?84:-80} 279`} stroke={w?'#f2cdb9':'#d9ac91'} strokeWidth="19" strokeLinecap="round"/>
 {attachedProp&&attachedAnchor==='right-hand'&&<g transform={`translate(${w?86:-82} 235) rotate(${-hand}) scale(.22) translate(-110 -200)`}>{attachedProp}</g>}
 <ellipse cx={w?86:-82} cy="279" rx="12" ry="11" fill={w?'#f2cdb9':'#d9ac91'}/>
 {!suppressBuiltInPhone&&phone&&<g transform={`translate(${w?64:-101} 224) rotate(-14)`}><rect width="45" height="73" rx="7" fill="#252b46" stroke="#b1cee0" strokeWidth="2"/><rect x="5" y="8" width="35" height="52" rx="3" fill="#bbe3eb"/><path d="M12 25 H33 M12 35 H28" stroke="#6b96ad" strokeWidth="3"/></g>}
 </g>
 <g transform={`rotate(${secondHand} ${w?25:-22} 170)`}>
 <path d={`M${w?25:-22} 170 Q${w?45:-40} 218 ${w?61:-58} 245`} stroke={w?'#bd704b':'#83986c'} strokeWidth="28" fill="none" strokeLinecap="round"/>
 {attachedProp&&attachedAnchor==='left-hand'&&<g transform={`translate(${w?105:-103} 220) rotate(${-secondHand}) scale(.22) translate(-110 -200)`}>{attachedProp}</g>}
 <path d={`M${w?61:-58} 245 L${w?105:-103} 264`} stroke={w?'#f2cdb9':'#d9ac91'} strokeWidth="18" strokeLinecap="round"/>
 </g>
 {pose==='defense'&&<path d="M-105 150 Q0 110 105 150 L93 340 Q0 410 -93 340Z" stroke="#a2c7db" strokeWidth="3" fill="#a2c7db" fillOpacity=".13"/>}
 {pose==='anxious'&&Array.from({length:3},(_,i)=><path key={i} d={`M${-50+i*30} 22 q-18 -20 0 -39`} stroke="#f0c586" opacity={.4+.4*Math.sin(frame/6+i)} strokeWidth="3" fill="none"/>)}
 </g>
}
