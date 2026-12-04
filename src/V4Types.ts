import {V3Shot} from './V3Types';
export type V4Stage={start:number;end:number;semantic:string;focus:string;focusStart:number;focusEnd:number;dialogue:string;sceneVote:string;action:string;effect:string;chars:{text:string;start:number;end:number}[];wordEvents:{at:number;text:string}[]};
export type V4Shot=V3Shot&{stages:V4Stage[]};
