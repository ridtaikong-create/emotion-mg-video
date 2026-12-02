import{spawnSync}from'node:child_process';import{mkdirSync,writeFileSync,existsSync,readFileSync,readdirSync,copyFileSync}from'node:fs';import{createHash}from'node:crypto';
const env={...process.env,XDG_CONFIG_HOME:process.cwd()+'/work/config',XDG_CACHE_HOME:process.cwd()+'/work/cache'};
const run=(c,a)=>{const r=spawnSync(c,a,{stdio:'inherit',env});if(r.status!==0)process.exit(r.status??1)};
const meta=JSON.parse(readFileSync('src/video-v5.json'));const hash=createHash('sha256');for(const f of readdirSync('src').filter(f=>/\.(tsx?|json)$/.test(f)).sort())hash.update(readFileSync('src/'+f));hash.update(meta.cacheKey);const key=hash.digest('hex').slice(0,16),root=`work/v5-render/${key}`;mkdirSync(root,{recursive:true});mkdirSync('output',{recursive:true});
run('cp',['audio.mp3','public/audio.mp3']);
// Reuse only V4 chunks proven unaffected by the two semantic phone-chat intervals.
const v4=JSON.parse(readFileSync('output/render-v4-manifest.json'));const v5shots=JSON.parse(readFileSync('src/storyboard-v5.json'));
const segmentFrames=1350,affected=[];
for(const shot of v5shots)if(Object.keys(shot.assetSelections?.roles||{}).length)for(let start=Math.floor(shot.start*30/segmentFrames)*segmentFrames;start<shot.end*30;start+=segmentFrames)affected.push(start);
const affectedSet=new Set(affected);let files=[],records=[];
for(let start=0;start<meta.frames;start+=segmentFrames){const end=Math.min(start+segmentFrames-1,meta.frames-1),file=`${root}/${start}.mp4`;files.push(file);
 if(affectedSet.has(start)){run('node',['node_modules/@remotion/cli/remotion-cli.js','render','src/index-v5.ts','EmotionV5',file,`--frames=${start}-${end}`,'--browser-executable=/usr/bin/chromium','--concurrency=2','--crf=18','--muted']);records.push({start,end,rendered:'V5 with Open Peeps role portraits'});}
 else{const old=v4.segments.find(x=>x.endsWith(`/${start}.mp4`));if(!old||!existsSync(old))throw new Error(`Missing verified reusable V4 segment ${start}`);copyFileSync(old,file);records.push({start,end,reusedFrom:old});}
}
writeFileSync(`${root}/concat.txt`,files.map(f=>`file '${process.cwd()}/${f}'`).join('\n'));
run('ffmpeg',['-y','-hide_banner','-loglevel','error','-f','concat','-safe','0','-i',`${root}/concat.txt`,'-i','audio.mp3','-map','0:v:0','-map','1:a:0','-vf','scale=in_range=auto:out_range=tv,setsar=1,format=yuv420p','-c:v','libx264','-preset','fast','-crf','18','-color_range','tv','-af',`apad=whole_dur=${meta.duration}`,'-c:a','aac','-b:a','192k','-t',String(meta.duration),'-movflags','+faststart','output/emotion-v5-full.mp4']);
writeFileSync('output/render-v5-manifest.json',JSON.stringify({key,root,segments:files,segmentFrames,records,...meta},null,2));
