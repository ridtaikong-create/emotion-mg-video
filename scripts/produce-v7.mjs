import {spawnSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';

const root=process.cwd();
const run=(command,args)=>{
  const r=spawnSync(command,args,{cwd:root,stdio:'inherit',env:{...process.env,XDG_CONFIG_HOME:`${root}/work/config`,XDG_CACHE_HOME:`${root}/work/cache`}});
  if(r.status!==0)process.exit(r.status??1);
};
const inputHashes=Object.fromEntries(['audio.mp3','script.txt'].map(p=>[p,createHash('sha256').update(readFileSync(p)).digest('hex')]));
console.log('V7: validate inputs, prepare the current job, typecheck, render, verify.');
run('node',['scripts/prepare-v7.mjs']);
run('npm',['run','typecheck']);
run('node',['scripts/render-v7.mjs']);
run('work/venv/bin/python',['scripts/verify-v7.py']);
const report=JSON.parse(readFileSync('output/quality-report-v7.json','utf8'));
if(report.inputAudioSha256!==inputHashes['audio.mp3']||report.inputScriptSha256!==inputHashes['script.txt']){
  console.error('V7 VERIFY ERROR: final report input hashes differ from the starting inputs.');
  process.exit(1);
}
console.log(`V7 production complete: ${report.durationSeconds}s, ${report.resolution}, ${report.fps} fps.`);
