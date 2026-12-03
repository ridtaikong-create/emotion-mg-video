import{spawnSync}from'node:child_process';
import{mkdirSync,writeFileSync,existsSync,readFileSync,readdirSync,statSync,copyFileSync}from'node:fs';
import{createHash}from'node:crypto';
const env={...process.env,XDG_CONFIG_HOME:process.cwd()+'/work/config',XDG_CACHE_HOME:process.cwd()+'/work/cache'};
const run=(c,a)=>{const r=spawnSync(c,a,{stdio:'inherit',env});if(r.status!==0)process.exit(r.status??1)};
const read=p=>JSON.parse(readFileSync(p,'utf8'));
const meta=read('src/video-v4.json'),shots=read('production/current/storyboard.json'),audioHash=createHash('sha256').update(readFileSync('audio.mp3')).digest('hex'),scriptHash=createHash('sha256').update(readFileSync('script.txt')).digest('hex');
if(meta.inputHashes['audio.mp3']!==audioHash||meta.inputHashes['script.txt']!==scriptHash)throw Error('Input hashes differ from fresh ASR metadata; refuse render');
if(read('output/input-verification-v7.json').audio.sha256!==audioHash||read('output/input-verification-v7.json').script.sha256!==scriptHash)throw Error('Input verification record mismatch');
if(!shots.length||shots[0].start!==0||Math.abs(shots.at(-1).end-meta.duration)>.03)throw Error('Storyboard does not cover complete audio');
for(let i=1;i<shots.length;i++)if(Math.abs(shots[i-1].end-shots[i].start)>.15)throw Error(`Storyboard time gap at ${i}`);
const scene=new Set(shots.map(x=>x.scene));if(!scene.size||shots.some(s=>!s.visualEvents?.length||s.fallback))throw Error('Preflight failed: empty scene board or unresolved fallback');
const h=createHash('sha256');for(const p of ['audio.mp3','script.txt','production/current/storyboard.json','src/subtitles-v4.json','src/video-v4.json','src/RootV7.tsx','src/SceneV7.tsx','src/CharacterV4.tsx','src/V3Effects.tsx','src/V3Registry.ts','src/theme-v2.ts','src/V6Types.ts','src/index-v7.ts','production/asset-registry.json','scripts/director-v7.py'])h.update(p).update(readFileSync(p));
for(const p of readdirSync('public',{recursive:true}).filter(p=>typeof p==='string').sort()){const q='public/'+p;if(statSync(q).isFile())h.update(q).update(readFileSync(q));}
const key=h.digest('hex').slice(0,24),root=`work/v7-render/${key}`;mkdirSync(root,{recursive:true});mkdirSync('output',{recursive:true});copyFileSync('audio.mp3','public/audio.mp3');
const segmentFrames=1350,files=[];
for(let start=0;start<meta.frames;start+=segmentFrames){const end=Math.min(start+segmentFrames,meta.frames)-1,file=`${root}/${start}.mp4`;files.push(file);if(existsSync(file+'.done')&&existsSync(file))continue;run('node',['node_modules/@remotion/cli/remotion-cli.js','render','src/index-v7.ts','EmotionV7',file,`--frames=${start}-${end}`,'--browser-executable=/usr/bin/chromium','--concurrency=3','--crf=18','--muted']);if(!existsSync(file))throw Error(`Renderer did not create ${file}`);writeFileSync(file+'.done',JSON.stringify({key,start,end}));}
writeFileSync(`${root}/concat.txt`,files.map(f=>`file '${process.cwd()}/${f}'`).join('\n'));
run('ffmpeg',['-y','-hide_banner','-loglevel','error','-f','concat','-safe','0','-i',`${root}/concat.txt`,'-i','audio.mp3','-map','0:v:0','-map','1:a:0','-vf','scale=1080:1920:flags=lanczos,setsar=1,format=yuv420p','-c:v','libx264','-preset','fast','-crf','18','-color_range','tv','-c:a','aac','-b:a','192k','-t',String(meta.duration),'-movflags','+faststart','output/emotion-v7-full.mp4']);
writeFileSync('output/render-v7-manifest.json',JSON.stringify({cacheKey:key,inputHashes:{audioHash,scriptHash},duration:meta.duration,frames:meta.frames,fps:30,width:1080,height:1920,segmentFrames,segments:files},null,2));
console.log('V7 render complete',meta.duration,files.length,'segments',key);
