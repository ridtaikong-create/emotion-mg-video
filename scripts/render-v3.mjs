import{execFileSync}from'node:child_process';
execFileSync('python',['scripts/storyboard-v3.py'],{stdio:'inherit'});
import {spawnSync} from 'node:child_process';import{mkdirSync,writeFileSync,existsSync,copyFileSync}from'node:fs';
const run=(c,a)=>{let r=spawnSync(c,a,{stdio:'inherit',env:{...process.env,XDG_CONFIG_HOME:process.cwd()+'/work/config',XDG_CACHE_HOME:process.cwd()+'/work/cache'}});if(r.status)process.exit(r.status)};
mkdirSync('work/v3-segments',{recursive:true});mkdirSync('output',{recursive:true});copyFileSync('audio.mp3','public/audio.mp3');let files=[];
for(let start=0;start<8602;start+=1350){let end=Math.min(start+1349,8601),file=`work/v3-segments/${start}.mp4`;files.push(file);if(existsSync(file+'.done'))continue;run('node',['node_modules/@remotion/cli/remotion-cli.js','render','src/index-v3.ts','EmotionV3',file,'--frames='+start+'-'+end,'--browser-executable=/usr/bin/chromium','--concurrency=2','--crf=18','--muted']);writeFileSync(file+'.done','ok')}
writeFileSync('work/v3-segments/concat.txt',files.map(f=>`file '${process.cwd()}/${f}'`).join('\n'));
run('ffmpeg',['-y','-hide_banner','-loglevel','error','-f','concat','-safe','0','-i','work/v3-segments/concat.txt','-i','audio.mp3','-map','0:v:0','-map','1:a:0','-vf','scale=in_range=auto:out_range=tv,format=yuv420p','-c:v','libx264','-preset','fast','-crf','18','-color_range','tv','-af','apad=whole_dur=286.72','-c:a','aac','-b:a','192k','-t','286.72','-movflags','+faststart','output/emotion-v3-full.mp4']);
