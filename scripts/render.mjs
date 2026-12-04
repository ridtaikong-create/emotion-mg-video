import {spawnSync} from 'node:child_process';
import {mkdirSync,copyFileSync} from 'node:fs';
mkdirSync('work/config',{recursive:true});mkdirSync('work/cache',{recursive:true});mkdirSync('output',{recursive:true});copyFileSync('audio.mp3','public/audio.mp3');
const gallery=process.argv.includes('--gallery'),name=gallery?'scene-library':'emotion-30s';
const run=(command,args,options={})=>{const result=spawnSync(command,args,{stdio:'inherit',...options});if(result.status!==0)process.exit(result.status??1);};
run('node',['node_modules/@remotion/cli/remotion-cli.js','render','src/index.ts',gallery?'SceneLibrary':'Emotion30',`work/${name}-render.mp4`,'--browser-executable='+ (process.env.CHROME_PATH||'/usr/bin/chromium'),'--concurrency=2','--crf=18','--codec=h264','--pixel-format=yuv420p'],{env:{...process.env,XDG_CONFIG_HOME:process.cwd()+'/work/config',XDG_CACHE_HOME:process.cwd()+'/work/cache'}});
// Remotion/Chrome can mark full-range YUV; normalize range and enable progressive download.
run('ffmpeg',['-y','-hide_banner','-loglevel','error','-i',`work/${name}-render.mp4`,...(gallery?[]:['-i','audio.mp3','-map','0:v:0','-map','1:a:0']),'-vf','scale=in_range=auto:out_range=tv,format=yuv420p','-c:v','libx264','-preset','fast','-crf','18','-color_range','tv','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709',...(gallery?['-c:a','copy']:['-c:a','aac','-b:a','192k']),'-t',gallery?'42':'30','-movflags','+faststart',`output/${name}.mp4`]);
