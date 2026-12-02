import React from 'react';
import {AbsoluteFill,useCurrentFrame} from 'remotion';
import {CharacterV4} from './CharacterV4';
import {Effects,Heart} from './V3Effects';
import {Pose} from './CharacterV2';
import {V6Shot} from './V6Types';

const clamp=(n:number)=>Math.max(0,Math.min(1,n));
const ease=(n:number)=>{n=clamp(n);return n*n*(3-2*n)};
const actionPose=(a:string):Pose=>({reach:'repair',cry:'sad',explain:'argument',write:'think',phone:'phone',turn:'defense',approach:'repair',think:'think',reject:'argument',talk:'chat',walk:'walk','look-up':'think',argue:'argument',backoff:'defense','look-down':'sad','sit-down':'sad','stand-up':'walk',hug:'hug',sad:'sad',phonefeed:'phone'} as Record<string,Pose>)[a]||'think';
const safeEffect=(e:string)=>({arrows:'arrows',flame:'flame',shield:'shield',thought:'thought',energy:'energy','healing-heart':'healing-heart',heart:'heart','broken-heart':'broken-heart',flow:'arrows',messages:'thought'} as Record<string,string>)[e]||'thought';
const sceneSteps:Record<string,string[]>={flow:['关系紧绷','留出缓冲','再进入问题'],face:['准备开口','解释增加','对话停住'],split:['一方准备沟通','双方节奏不同','暂缓追问'],inner:['焦虑推着行动','冲动想解释','回到自身'],comparison:['想讲清楚','期待立即回应','压力随之增加'],brainfog:['先入为主','看到现实反应','重新判断'],chase:['主动靠近','对方退开','距离拉大'],energy:['情绪耗尽','开始稳定','恢复余量'],shield:['开启保护','保持边界','慢慢放松'],phonefeed:['发出讯息','等待回应','暂停追加'],argument:['语气升高','压力累积','停止争执'],unreplied:['发出消息','没有回应','收起手机'],rest:['停下追问','安顿情绪','恢复日常'],cycle:['重复解释','短暂缓和','再次循环'],leave:['主动退后','保持边界','不追上去'],street:['各自停步','保留联系','再观察'],cafe:['先轻松交谈','逐步倾听','再谈感受'],chat:['简单回应','双向交流','留出停顿'],bedroom:['暂时独处','照顾自己','回到生活'],work:['重建日常','完成小目标','稳定下来'],doorway:['一方先停留','观察回应','再靠近一步'],heart:['连接有裂缝','边界被尊重','重新接起来'],phone:['输入冲动','删去长消息','留白等待'],repair:['恢复交流','互相倾听','讨论旧问题']};
const bgFor=(s:string,f:number)=><g>
 <rect width="1080" height="1920" fill="#f4ebdd"/>
 {s==='bedroom'||s==='night'||s==='rest'||s==='inner'?<><rect x="80" y="610" width="920" height="730" rx="48" fill="#e8d8c3"/><rect x="540" y="700" width="380" height="280" fill="#c7d3b4"/><path d="M730 700v280M540 840h380" stroke="#f7efdf" strokeWidth="15"/><rect x="115" y="1110" width="800" height="240" rx="45" fill="#bdc6ad"/><rect x="150" y="1070" width="330" height="100" rx="35" fill="#fff8eb"/><path d="M170 1340v130m690-130v130" stroke="#94795b" strokeWidth="24"/>{s==='night'&&<><circle cx="820" cy="370" r="90" fill="#dfc78e"/><circle cx="850" cy="340" r="90" fill="#f4ebdd"/></>}</>:null}
 {s==='cafe'||s==='chat'||s==='repair'?<><path d="M70 730h940l-75 125H145z" fill="#d8be9f"/><rect x="100" y="860" width="880" height="420" rx="24" fill="#d9dfc9"/><path d="M100 1000h880" stroke="#f4ebdd" strokeWidth="16"/><rect x="190" y="1260" width="700" height="60" rx="20" fill="#bc9977"/><path d="M300 1320v140m480-140v140" stroke="#94795b" strokeWidth="24"/><path d="M130 700 Q540 570 950 700" stroke="#c87650" strokeWidth="12" fill="none"/></>:null}
 {s==='phone'||s==='phonefeed'||s==='waiting'||s==='unreplied'?<><rect x="275" y="430" width="530" height="1060" rx="78" fill="#604e3d"/><rect x="300" y="465" width="480" height="990" rx="58" fill="#fff9ed"/><rect x="450" y="488" width="180" height="22" rx="11" fill="#b7a083"/><circle cx="540" cy="1410" r="18" fill="#b7a083"/>{[0,1,2,3].map(i=><g key={i} opacity={ease((f-i*24)/14)}><rect x={i%2?410:340} y={620+i*155} width={i%2?295:240} height="94" rx="36" fill={i%2?'#bdc6ad':'#eee1cf'}/><circle cx={i%2?670:365} cy={665+i*155} r="9" fill="#c87650"/><circle cx={i%2?700:390} cy={665+i*155} r="9" fill="#829977"/><circle cx={i%2?730:415} cy={665+i*155} r="9" fill="#b7a083"/></g>)}<rect x="350" y="1275" width="380" height="75" rx="34" fill="#f0e5d6"/></>:null}
 {s==='street'||s==='leave'||s==='chase'||s==='doorway'?<><path d="M80 1350h920" stroke="#ae9275" strokeWidth="10"/>{[0,1,2,3].map(i=><g key={i} transform={`translate(${i*260-20} 0)`}><rect x="100" y="650" width="185" height="620" rx="15" fill={i%2?'#d8ddc5':'#dfc7ab'}/><rect x="130" y="720" width="55" height="150" fill="#fff4db"/><rect x="205" y="720" width="55" height="150" fill="#fff4db"/><rect x="130" y="930" width="130" height="220" fill="#b99a79"/></g>)}<path d="M820 1360v-720h210v720" fill="#c5a885" stroke="#94795b" strokeWidth="14"/><circle cx="990" cy="1010" r="15" fill="#f4ebdd"/></>:null}
 {s==='argument'||s==='shield'?<><path d="M80 1380H1000" stroke="#bba083" strokeWidth="8"/><path d={`M530 560L${500+Math.sin(f/8)*40} 760l65 140-80 180 70 170`} stroke="#c87650" strokeWidth="10" fill="none" strokeDasharray="18 12"/></>:null}
 {s==='split'||s==='comparison'?<><rect x="65" y="540" width="455" height="900" rx="48" fill="#ead9c2"/><rect x="560" y="540" width="455" height="900" rx="48" fill="#dce2cf"/><path d="M540 540v900" stroke="#b8a083" strokeWidth="5" strokeDasharray="18 15"/></>:null}
 {s==='flow'||s==='energy'||s==='cycle'?<><path d="M180 1140 C200 700 880 700 900 1140" stroke="#d5c3aa" strokeWidth="14" fill="none"/><path d={`M180 1140 C200 ${900+Math.sin(f/18)*35} 880 ${900-Math.sin(f/18)*35} 900 1140`} stroke="#829977" strokeWidth="12" strokeDasharray="22 15" fill="none"/><circle cx="180" cy="1140" r="32" fill="#c87650"/><circle cx="900" cy="1140" r="32" fill="#829977"/></>:null}
 {s==='face'?<><circle cx="540" cy="1020" r="400" fill="#ead9c2"/><circle cx="540" cy="1020" r="325" fill="#f7efdf" stroke="#c9ad8c" strokeWidth="8"/></>:null}
 {s==='heart'?<><path d="M140 1320Q540 1520 940 1320" stroke="#829977" strokeWidth="16" fill="none" strokeDasharray="24 14"/></>:null}
 {s==='work'?<><path d="M150 1100h780v280H150z" fill="#c8b393"/><rect x="230" y="1010" width="210" height="90" rx="12" fill="#bdc6ad"/><path d="M240 1380v110m600-110v110" stroke="#94795b" strokeWidth="22"/></>:null}
 {s==='rest'?<circle cx="840" cy="480" r="190" fill="#ead8b8" opacity=".65"/>:null}
 </g>;

export const SceneV6=({shot,index,total}:{shot:V6Shot;index:number;total:number})=>{
 const f=useCurrentFrame(), t=shot.start+f/30, dur=Math.max(.1,shot.end-shot.start), p=clamp(f/(dur*30)), ev=shot.visualEvents.filter(e=>e.at<=t), phase=ev.length?ev.length:0, steps=sceneSteps[shot.scene]||['观察状态','调整互动','再看反馈'], stepNo=Math.min(Math.max(phase-1,0),2);
 const drift=Math.sin(f/22)*8, female=actionPose(shot.action), male:Pose=['chase','leave','street'].includes(shot.scene)?'walk':shot.scene==='phone'||shot.scene==='waiting'||shot.scene==='unreplied'?'phone':['argument','shield'].includes(shot.scene)?'defense':female;
 const split=['split','comparison'].includes(shot.scene), phone=['phone','phonefeed','waiting','unreplied'].includes(shot.scene), alone=['bedroom','night','rest','inner','work','face'].includes(shot.scene), city=['street','leave','chase','doorway'].includes(shot.scene), diagram=['flow','energy','cycle'].includes(shot.scene), cafe=['cafe','chat','repair'].includes(shot.scene);
 const mx=shot.scene==='leave'?730+ease(p)*250:shot.scene==='chase'?700+Math.sin(f/12)*50:split?780:phone?840:cafe?745:730;
 const fx=shot.scene==='leave'?340-ease(p)*150:shot.scene==='chase'?300+Math.sin(f/12)*55:split?290:phone?240:cafe?335:340;
 const relationalShift=['argument','shield','chase','leave'].includes(shot.scene)?phase*15:['cafe','chat','repair','doorway','heart'].includes(shot.scene)?-phase*14:phase%2?12:-12;
 const dynamicFx=fx-relationalShift,dynamicMx=mx+relationalShift;
 const intensity=clamp(.2+phase*.14+Math.sin(f/17)*.045);
 return <AbsoluteFill><svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{position:'absolute'}}>
 <defs><clipPath id={`clip-${index}`}><rect x="30" y="430" width="1020" height="1100" rx="46"/></clipPath><clipPath id={`wipe-${index}`}><rect x="0" y="0" width="1080" height={index===0?1920:1920*ease(f/12)}/></clipPath><linearGradient id="wash" x2="0" y2="1"><stop stopColor="#f4ebdd" stopOpacity=".15"/><stop offset="1" stopColor="#e8d3bc" stopOpacity=".32"/></linearGradient></defs>
 <g clipPath={`url(#wipe-${index})`}>
 {bgFor(shot.scene,f)}<rect width="1080" height="1920" fill="url(#wash)"/>
 <text x="72" y="118" fill="#614638" fontSize="23" letterSpacing="4" fontFamily="Noto Sans CJK SC,sans-serif">暖日 · 情绪笔记</text><text x="1008" y="118" textAnchor="end" fill="#614638" fontSize="20">{String(index+1).padStart(2,'0')} / {total}</text>
 <g clipPath={`url(#clip-${index})`}>
 {diagram&&<g><text x="540" y="710" textAnchor="middle" fill="#614638" fontSize="38" fontWeight="700">{shot.semanticClaim}</text><path d="M190 1130H890" stroke="#c8b293" strokeWidth="14" strokeLinecap="round"/><path d={`M190 1130H${190+700*intensity}`} stroke="#c87650" strokeWidth="15" strokeLinecap="round"/><circle cx={190+700*intensity} cy="1130" r="29" fill="#829977"/><text x="540" y="1270" textAnchor="middle" fill="#829977" fontSize="34">{shot.concept}</text>{steps.map((label,i)=><g key={label} opacity={i<=stepNo?1:.28} transform={`translate(${280+i*260} 920) scale(${i===stepNo?1.16:1})`}><circle r={i===stepNo?38:28} fill={i<=stepNo?(i===stepNo?'#c87650':'#829977'):'#d8c7b0'}/><text y="76" textAnchor="middle" fill="#614638" fontSize="24">{label}</text></g>)}</g>}
 {!diagram&&!phone&&<>
 {split&&<><text x="285" y="630" textAnchor="middle" fill="#614638" fontSize="30">关系温度</text><text x="795" y="630" textAnchor="middle" fill="#614638" fontSize="30">回应状态</text></>}
 {alone&&shot.scene==='face'&&<g transform="translate(0 -100) scale(1.12)"><CharacterV4 gender="woman" x={fx} y={790} pose={female} frame={f} progress={p} action={phase%3===0?shot.action:'look-up'}/></g>}
 {shot.scene!=='face'&&<>
 <CharacterV4 gender="woman" x={dynamicFx} y={900+drift} scale={split?.9:phone?.52:1} pose={female} frame={f} progress={p} action={phase%4===0?shot.action:phase%4===1?'look-down':phase%4===2?'look-up':'think'}/>
 <CharacterV4 gender="man" x={dynamicMx} y={900-drift} scale={split?.9:phone?.5:1} pose={male} frame={f+13} progress={p} action={phase%3===0?shot.action:phase%3===1?'backoff':'reach'} flip={shot.scene==='leave'}/>
 </>}
 </>}
 {phone&&<g><text x="540" y="570" textAnchor="middle" fill="#614638" fontSize="30">联系与回应</text><path d={`M340 ${1160+Math.sin(f/15)*8}h${250+100*Math.sin(f/12)}`} stroke="#829977" strokeWidth="7" strokeDasharray="14 13"/><circle cx={610+Math.sin(f/18)*8} cy="1160" r="25" fill="#c87650"/></g>}
 {city&&<g><path d={`M${fx+80} 1420 Q540 ${1310+Math.sin(f/18)*22} ${mx-90} 1420`} stroke="#c87650" strokeWidth="7" strokeDasharray="15 12" fill="none"/><circle cx="540" cy="1360" r="16" fill="#829977"/></g>}
 {cafe&&<g><ellipse cx="540" cy="1310" rx="270" ry="55" fill="#b99572"/><path d="M540 1350v130" stroke="#937653" strokeWidth="25"/><circle cx="470" cy="1280" r={18+8*Math.sin(f/11)} fill="#f6ead2"/><circle cx="650" cy="1280" r={16+6*Math.sin(f/11+2)} fill="#f6ead2"/></g>}
 {shot.effect==='healing-heart'||shot.effect==='broken-heart'?<Heart x={540+Math.sin(f/18)*12} y={800} size={.9} broken={shot.effect!=='healing-heart'} repair={shot.effect==='healing-heart'?p:0}/>:null}
 {shot.effect!=='healing-heart'&&shot.effect!=='broken-heart'&&<Effects type={safeEffect(shot.effect)} f={f} p={intensity}/>}
 {phase>1&&<g opacity={ease((f%60)/20)}><circle cx="540" cy="880" r={80+phase*12+Math.sin(f/9)*8} fill="none" stroke="#c87650" strokeWidth="5" strokeDasharray="14 17"/></g>}
 </g>
 <g opacity={ease(f/14)}><text x="72" y="315" fill="#614638" fontSize="52" fontWeight="800" fontFamily="Noto Sans CJK SC,sans-serif">{shot.concept}</text>{!diagram&&<g transform={`translate(0 ${1475+Math.sin(f/11)*3})`}><rect x="220" y="-48" width="640" height="72" rx="34" fill="#fff8eb" opacity=".82"/><circle cx="250" cy="-12" r="10" fill="#c87650"/><text x="540" y="0" textAnchor="middle" fill="#614638" fontSize="30" fontFamily="Noto Sans CJK SC,sans-serif">{steps[stepNo]}</text></g>}</g>
 <path d="M72 1795H1008" stroke="#b9a386" opacity=".5"/><text x="72" y="1840" fill="#614638" fontSize="18" letterSpacing="2">暖日手记 / RELATIONSHIP JOURNAL</text>
 </g>{index>0&&f<12&&<g opacity={1-f/12}><path d={`M${Math.max(70,1010-f*74)} 920h130`} stroke="#829977" strokeWidth="8" strokeDasharray="12 9"/><circle cx={Math.max(70,1010-f*74)} cy="920" r="16" fill="#c87650"/></g>}</svg></AbsoluteFill>;
};
