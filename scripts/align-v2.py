"""Map canonical script to local Whisper word timestamps; no audio upload."""
import json,re,difflib,subprocess,math
from pathlib import Path
p=Path('work/transcript-v2.json')
if not p.exists(): subprocess.run(['work/venv/bin/python','scripts/transcribe-v2.py'],check=True)
rows=json.loads(p.read_text()); script=Path('script.txt').read_text().strip()
valid=lambda c: bool(re.match(r'[\u4e00-\u9fffA-Za-z0-9]',c))
canonical=''.join(c for c in script if valid(c))
spoken=''; times=[]
for row in rows:
 for word in row['words']:
  chars=''.join(c for c in word['word'] if valid(c))
  for j,c in enumerate(chars):
   spoken+=c; times.append((word['start']+(word['end']-word['start'])*j/len(chars), word['start']+(word['end']-word['start'])*(j+1)/len(chars)))
# Only align the observed prefix; avoid accidental repeated-phrase matches in later script.
prefix=canonical[:len(spoken)+30]
matcher=difflib.SequenceMatcher(None,prefix,spoken,autojunk=False); mapped={}
for a,b,n in matcher.get_matching_blocks():
 for k in range(n):mapped[a+k]=times[b+k]
if not mapped or sum(n for a,b,n in matcher.get_matching_blocks())/max(1,len(spoken))<.65:
 raise RuntimeError('ASR 与原文匹配不足，请重新识别或检查音频，拒绝生成错误时间轴。')
last=max(mapped)
for i in range(last+1):
 if i in mapped:continue
 prev=max((k for k in mapped if k<i),default=None); nxt=min((k for k in mapped if k>i),default=None)
 left=mapped[prev][1] if prev is not None else 0
 right=mapped[nxt][0] if nxt is not None else left
 count=(nxt if nxt is not None else i+1)-(prev if prev is not None else -1)-1
 pos=i-(prev if prev is not None else -1)-1
 mapped[i]=(left+(right-left)*pos/max(1,count),left+(right-left)*(pos+1)/max(1,count))
subtitles=[]; cursor=0
for clause in re.split(r'[，。！？、；\n]',script):
 clean=''.join(c for c in clause if valid(c))
 size=max(1,math.ceil(len(clean)/max(1,math.ceil(len(clean)/15))))
 pos=0
 while pos<len(clean):
  boundary=min(pos+size,len(clean))
  for term in ['自己','一个','女人','男人','恋爱脑','必杀技','最高认证','魅力','终极','话术']:
   for m in re.finditer(term,clean):
    if m.start()<boundary<m.end() and m.start()>pos:boundary=m.start()
  size_here=boundary-pos
  text=clean[pos:pos+size_here];pos=boundary-size_here; startidx=cursor+pos; endidx=startidx+len(text)-1
  if startidx>last:break
  if endidx>last:break
  st,en=mapped[startidx][0],mapped[endidx][1]
  if st>=286.72:break
  chars=[{'text':canonical[k],'start':round(mapped[k][0],3),'end':round(mapped[k][1],3)} for k in range(startidx,endidx+1)]
  subtitles.append({'start':round(st,3),'end':round(min(286.72,en),3),'text':text,'chars':chars})
  pos=boundary
 cursor+=len(clean)
# A clause crossing 30s is displayed and clipped at the video boundary.
Path('src/subtitles-v2.json').write_text(json.dumps(subtitles,ensure_ascii=False,indent=2))
Path('docs/alignment-v2.json').write_text(json.dumps({'method':'local faster-whisper base int8 word timestamps + canonical-script SequenceMatcher','recognizedChars':len(spoken),'exactMatchedChars':sum(n for a,b,n in matcher.get_matching_blocks()),'interpolatedChars':last+1-sum(n for a,b,n in matcher.get_matching_blocks()),'lastRecognizedTime':times[-1][1],'manualListeningVerified':False,'note':'Character boundaries inside a multi-character Whisper word are interpolated. ASR word timestamps are estimates, not phoneme forced alignment.'},ensure_ascii=False,indent=2))
def stamp(t):
 ms=round(t*1000);return f'{ms//3600000:02}:{ms//60000%60:02}:{ms//1000%60:02},{ms%1000:03}'
Path('docs/subtitles-v2.srt').write_text('\n\n'.join(f"{i+1}\n{stamp(s['start'])} --> {stamp(s['end'])}\n{s['text']}" for i,s in enumerate(subtitles)))
print(json.dumps(subtitles,ensure_ascii=False,indent=2))
