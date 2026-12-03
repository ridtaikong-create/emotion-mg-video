import {spawnSync} from 'node:child_process';
import {existsSync, readFileSync, statSync} from 'node:fs';
import {createHash} from 'node:crypto';

const root=process.cwd();
const run=(command,args)=>{
  const r=spawnSync(command,args,{cwd:root,stdio:'inherit',env:{...process.env,XDG_CONFIG_HOME:`${root}/work/config`,XDG_CACHE_HOME:`${root}/work/cache`}});
  if(r.status!==0)process.exit(r.status??1);
};
const fail=message=>{console.error(`V7 PREPARE ERROR: ${message}`);process.exit(1);};
for(const p of ['audio.mp3','script.txt']){
  if(!existsSync(p)||statSync(p).size===0)fail(`provide a non-empty ${p} in the repository root`);
}
const sha=p=>createHash('sha256').update(readFileSync(p)).digest('hex');
const hashes={'audio.mp3':sha('audio.mp3'),'script.txt':sha('script.txt')};
const sameHashes=value=>value?.['audio.mp3']===hashes['audio.mp3']&&value?.['script.txt']===hashes['script.txt'];
// Match Python json.dumps(sort_keys=True), the exact job-key contract used by prepare-v4.py.
const keyPayload=`{"audio.mp3": "${hashes['audio.mp3']}", "script.txt": "${hashes['script.txt']}"}`;
const jobKey=createHash('sha256').update(keyPayload).digest('hex').slice(0,16);
const planPath=`production/jobs/${jobKey}/director-plan.json`;
if(!existsSync(planPath))fail(`no director plan for input job ${jobKey}. Follow PRODUCTION.md and create ${planPath} from the complete current script before production.`);
const plan=JSON.parse(readFileSync(planPath,'utf8'));
if(!sameHashes(plan.inputHashes))fail(`director plan hashes do not match current audio.mp3/script.txt (${jobKey})`);
const clean=s=>s.replace(/[^\u4e00-\u9fffA-Za-z0-9]/g,'');
let cached=false;
try{
  const meta=JSON.parse(readFileSync('src/video-v4.json','utf8'));
  const alignment=JSON.parse(readFileSync('output/alignment-v4.json','utf8'));
  const subtitles=JSON.parse(readFileSync('src/subtitles-v4.json','utf8'));
  const captionText=subtitles.flatMap(s=>s.chars).map(c=>c.text).join('');
  cached=sameHashes(meta.inputHashes)&&
    sameHashes(alignment.inputHashes)&&
    meta.cacheKey===jobKey&&clean(captionText)===clean(readFileSync('script.txt','utf8'));
}catch{cached=false;}
if(cached)console.log(`Fresh alignment cache confirmed for ${jobKey}; skipping Whisper.`);
else{
  console.log(`Inputs changed or alignment cache is stale; running local Whisper for ${jobKey}.`);
  run('work/venv/bin/python',['scripts/prepare-v4.py']);
}
const meta=JSON.parse(readFileSync('src/video-v4.json','utf8'));
if(!sameHashes(meta.inputHashes)||meta.cacheKey!==jobKey)fail('fresh alignment metadata does not match current inputs');
run('work/venv/bin/python',['scripts/director-v7.py']);
console.log(`V7 semantic board ready for job ${jobKey}.`);
