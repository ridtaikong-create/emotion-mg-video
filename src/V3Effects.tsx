import React from 'react';
export const Heart=({x=0,y=0,size=1,broken=false,repair=0}:{x?:number;y?:number;size?:number;broken?:boolean;repair?:number})=><g transform={`translate(${x} ${y}) scale(${size})`}><path d="M0 45 C-100 -15 -50 -85 0 -35 C50 -85 100 -15 0 45Z" fill="#c87650"/>{broken&&<path d={`M0 -45 l-12 23 20 16 -16 22 9 25`} stroke="#f4ebdd" strokeWidth={9*(1-repair)} fill="none"/>}</g>;
export function Effects({type,f,p}:{type:string;f:number;p:number}){
 const grow=Math.min(1,f/35),heal=type==='healing-heart';
 if(type==='flame')return <g>{[0,1,2,3,4].map(i=><path key={i} d={`M${350+i*83} 805 q${-38+Math.sin(f/4+i)*15} -70 0 -${115+Math.sin(f/5+i)*25} q65 100 0 115`} fill={i%2?'#d79749':'#c87650'} opacity=".8"/>)}</g>;
 if(type==='shield')return <g opacity={.85*(1-p*.75)} stroke="#829977" strokeWidth="7" strokeDasharray="1200" strokeDashoffset={1200*(1-grow)} fill="#829977" fillOpacity=".12"><path d="M350 800 Q540 700 730 800 L700 1150 Q540 1280 380 1150Z"/></g>;
 if(type.includes('heart'))return <Heart x={540} y={740} size={.85+.08*Math.sin(f/8)} broken={type!=='heart'} repair={heal?grow:0}/>;
 if(type==='energy')return <g><rect x="170" y="1335" width="740" height="45" rx="22" fill="#ded1bd"/><rect x="175" y="1340" width={730*(.15+.75*(p))} height="35" rx="18" fill="#829977"/><text x="540" y="1420" textAnchor="middle" fontSize="25" fill="#614638">情绪能量 · {Math.round(15+75*p)}%</text></g>;
 if(type==='arrows')return <g stroke="#c87650" strokeWidth="6" fill="none" strokeDasharray="18 10" strokeDashoffset={-f*2}><path d="M270 730 Q540 600 800 730"/><path d="M775 705 l25 25 -36 5"/></g>;
 if(type==='thought')return <g fill="#fff8eb" stroke="#b29c83" strokeWidth="3"><circle cx="600" cy="740" r="8"/><circle cx="635" cy="700" r="13"/><ellipse cx="715" cy="625" rx={95*grow} ry={58*grow}/><text x="715" y="638" textAnchor="middle" fill="#614638" fontSize="30" stroke="none">内心 ···</text></g>;
 return null;
}
