"""Fresh local recognition; source-hash namespacing prevents reuse of past videos."""
import json,subprocess,hashlib,os,math,re,difflib
from pathlib import Path
os.environ['HF_HOME']=str(Path('work/cache').resolve());os.environ['HF_HUB_DISABLE_XET']='1'
files={p:hashlib.sha256(Path(p).read_bytes()).hexdigest() for p in ['audio.mp3','script.txt']}
key=hashlib.sha256(json.dumps(files,sort_keys=True).encode()).hexdigest()[:16];root=Path('work/v8')/key;root.mkdir(parents=True,exist_ok=True)
duration=float(json.loads(subprocess.check_output(['ffprobe','-v','error','-show_format','-of','json','audio.mp3']))['format']['duration'])
meta={'duration':duration,'frames':math.ceil(duration*30),'fps':30,'inputHashes':files,'cacheKey':key}
Path('src/video-v8.json').write_text(json.dumps(meta,indent=2))
from faster_whisper import WhisperModel
model=WhisperModel('base',device='cpu',compute_type='int8',download_root='work/models',cpu_threads=4)
rows=[]
# Always recognize this run from current input, never read any older transcript.
for offset in range(0,math.ceil(duration),10):
 wav=root/f'chunk-{offset}.wav';subprocess.run(['ffmpeg','-v','error','-y','-ss',str(offset),'-i','audio.mp3','-t','12','-ar','16000','-ac','1',str(wav)],check=True)
 segs,_=model.transcribe(str(wav),language='zh',word_timestamps=True,beam_size=5,condition_on_previous_text=False,vad_filter=False,initial_prompt='简体中文。感情、关系、沟通、情绪。')
 for seg in segs:
  words=[{'text':w.word,'start':float(w.start+offset),'end':float(w.end+offset),'confidence':float(w.probability)} for w in seg.words if (offset==0 or (w.start+w.end)/2>=1) and (offset+12>=duration or (w.start+w.end)/2<11)]
  rows.extend(words);print(offset,seg.text,flush=True)
(root/'transcript.json').write_text(json.dumps(rows,ensure_ascii=False,indent=2))
clean=lambda t:''.join(re.findall(r'[\u4e00-\u9fffA-Za-z0-9]',t))
canonical=clean(Path('script.txt').read_text());spoken='';times=[]
for w in rows:
 chars=clean(w['text'])
 for j,c in enumerate(chars):spoken+=c;times.append((w['start']+(w['end']-w['start'])*j/len(chars),w['start']+(w['end']-w['start'])*(j+1)/len(chars)))
mapped={};counts={'exact':0,'replacement':0,'omission':0}
for tag,a,b,c,d in difflib.SequenceMatcher(None,canonical,spoken,autojunk=False).get_opcodes():
 if tag=='equal':
  for k in range(b-a):mapped[a+k]=times[c+k];counts['exact']+=1
 elif tag=='replace' and d>c:
  st,en=times[c][0],times[d-1][1]
  for k in range(b-a):mapped[a+k]=(st+(en-st)*k/(b-a),st+(en-st)*(k+1)/(b-a));counts['replacement']+=1
for i in range(len(canonical)):
 if i in mapped:continue
 left=max((k for k in mapped if k<i),default=-1);right=min((k for k in mapped if k>i),default=len(canonical));st=mapped[left][1] if left>=0 else 0;en=mapped[right][0] if right<len(canonical) else times[-1][1]
 for k in range(i,right):mapped[k]=(st+(en-st)*(k-left-1)/(right-left-1),st+(en-st)*(k-left)/(right-left-1));counts['omission']+=1
subs=[];cursor=0
for clause in re.split(r'[，。！？、；\n]',Path('script.txt').read_text()):
 c=clean(clause)
 for j in range(0,len(c),14):
  chars=[{'text':canonical[k],'start':round(mapped[k][0],3),'end':round(min(duration,mapped[k][1]),3)} for k in range(cursor+j,cursor+min(j+14,len(c)))]
  subs.append({'text':''.join(x['text'] for x in chars),'start':chars[0]['start'],'end':chars[-1]['end'],'chars':chars})
 cursor+=len(c)
assert counts['exact']/len(canonical)>.65,'Recognition mismatch; refusing old/wrong timeline'
Path('src/subtitles-v8.json').write_text(json.dumps(subs,ensure_ascii=False,indent=2));Path('output').mkdir(exist_ok=True)
Path('output/alignment-v8.json').write_text(json.dumps({**meta,'characters':len(canonical),'timingSources':counts,'lastCaption':subs[-1],'method':'fresh local Whisper word timing + canonical replacement intervals; omissions interpolated','manualListeningVerified':False},ensure_ascii=False,indent=2))
print('READY',meta,counts)
