import json,re,difflib,math,hashlib
from pathlib import Path
clean=lambda s:''.join(re.findall(r'[\u4e00-\u9fffA-Za-z0-9]',s))
text=clean(Path('script.txt').read_text());spoken='';times=[]
for r in json.loads(Path('work/transcript-v2.json').read_text()):
 for w in r['words']:
  c=clean(w['word'])
  for i,x in enumerate(c):spoken+=x;times.append((w['start']+(w['end']-w['start'])*i/len(c),w['start']+(w['end']-w['start'])*(i+1)/len(c)))
mapped={};types={}
for tag,a,b,c,d in difflib.SequenceMatcher(None,text,spoken,autojunk=False).get_opcodes():
 if tag=='equal':
  for k in range(b-a):mapped[a+k]=times[c+k];types[a+k]='matched'
 elif tag=='replace' and d>c:
  # ASR homophone substitutions retain the observed spoken word interval.
  left,right=times[c][0],times[d-1][1]
  for k in range(b-a):mapped[a+k]=(left+(right-left)*k/(b-a),left+(right-left)*(k+1)/(b-a));types[a+k]='replacement interval'
for i in range(len(text)):
 if i in mapped:continue
 left=max((k for k in mapped if k<i),default=-1);right=min((k for k in mapped if k>i),default=len(text))
 st=mapped[left][1] if left>=0 else 0;en=mapped[right][0] if right<len(text) else 286.46
 for k in range(i,right):mapped[k]=(st+(en-st)*(k-left-1)/(right-left-1),st+(en-st)*(k-left)/(right-left-1));types[k]='interpolated deletion'
subs=[];offset=0
for clause in re.split(r'[，。！？、；\n]',Path('script.txt').read_text()):
 clause=clean(clause)
 for j in range(0,len(clause),14):
  n=min(14,len(clause)-j); chars=[{'text':text[k],'start':round(mapped[k][0],3),'end':round(mapped[k][1],3)} for k in range(offset+j,offset+j+n)]
  subs.append({'start':chars[0]['start'],'end':chars[-1]['end'],'text':''.join(c['text'] for c in chars),'chars':chars})
 offset+=len(clause)
Path('src/subtitles-v2.json').write_text(json.dumps(subs,ensure_ascii=False,indent=2))
Path('docs/alignment-v2.json').write_text(json.dumps({'canonicalCharacters':len(text),'coveredCharacters':len(mapped),'timingSources':{t:list(types.values()).count(t) for t in set(types.values())},'tail':subs[-1],'method':'Local Whisper word timestamps, canonical replacement-interval mapping; missing ASR characters interpolated. Not phoneme forced alignment or manual listening certification.','inputSHA256':{f:hashlib.sha256(Path(f).read_bytes()).hexdigest() for f in ['audio.mp3','script.txt']}},ensure_ascii=False,indent=2))
