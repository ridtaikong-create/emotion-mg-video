import {V4Shot} from './V4Types';
export type V5Shot=V4Shot&{assetSelections?:{illustrationSet:string;semanticTags:string[];roles:Record<string,string>;source:string}};
