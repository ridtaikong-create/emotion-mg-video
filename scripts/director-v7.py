#!/usr/bin/env python3
"""Build a fresh, source-anchored V7 board for the current script.

The topic-specific semantic decisions live in semantic-plan-v7.json; this
compiler only validates and attaches them to fresh Whisper character timing.
"""
import hashlib, json, re
from pathlib import Path

ROOT=Path(__file__).resolve().parents[1]
def read(p): return json.loads((ROOT/p).read_text())
def sha(p): return hashlib.sha256((ROOT/p).read_bytes()).hexdigest()
script=(ROOT/'script.txt').read_text().strip()
audio_hash,script_hash=sha('audio.mp3'),sha('script.txt')
meta=read('src/video-v4.json'); subs=read('src/subtitles-v4.json')
assert meta['inputHashes']=={'audio.mp3':audio_hash,'script.txt':script_hash}, 'Fresh ASR metadata does not match current source files'
plan=read('output/semantic-plan-v7.json')
assert plan['inputHashes']==meta['inputHashes'], 'Semantic plan was not authored for these exact inputs'

# Make one canonical character clock from fresh subtitle character timings.
chars=[c for s in subs for c in s['chars']]
canonical=''.join(c['text'] for c in chars)
def clean(s): return ''.join(re.findall(r'[\u4e00-\u9fffA-Za-z0-9]',s))
assert clean(script)==clean(canonical), f'字幕字符覆盖不一致: {len(clean(script))} vs {len(clean(canonical))}'
clock=[]
for c in chars:
    if not c['text'].isspace(): clock.append((c['text'],float(c['start']),float(c['end'])))
plain=''.join(x[0] for x in clock)
cursor=0; shots=[]
for i,b in enumerate(plan['beats']):
    anchor=clean(b['anchor'])
    pos=plain.find(anchor,cursor)
    assert pos>=0, f"语义锚点缺失或顺序错误: {b['anchor']}"
    cursor=pos+len(anchor)
    st=clock[pos][1]
    end=clock[pos+len(anchor)-1][2]
    shots.append({**b,'_start':st,'_anchorEnd':end})
assert shots and shots[0]['_start']<1
for i,b in enumerate(shots):
    start=b['_start']; end=shots[i+1]['_start'] if i+1<len(shots) else meta['duration']
    assert end>start, f"non-positive shot duration at {i}"
    dur=end-start
    # The segment evolves even when the location stays: 3-4 authored visual events.
    stages=b['stages']
    ev=[]
    for j,label in enumerate(stages):
        at=start+dur*j/max(1,len(stages))
        ev.append({'at':round(at,3),'sourceText':b['anchor'],'visualChange':label,'eventType':b['eventTypes'][min(j,len(b['eventTypes'])-1)]})
    shots[i]={
      'id':f"v7-{i+1:02d}",'start':round(start,3),'end':round(end,3),
      'semanticClaim':b['claim'],'concept':b['concept'],'sourceAnchor':b['anchor'],
      'scene':b['scene'],'characters':b['characters'],'action':b['action'],'effect':b['effect'],
      'visualEvents':ev,'dialogue':b.get('dialogue',[]),'draftText':b.get('draftText'),'composition':b['composition'],
      'transitionIn':b['transition'],'transitionOut':shots[i+1]['transition'] if i+1<len(shots) else 'page-settle',
      'carry':b['carry'],'fallback':False,
      'directorNotes':b['note']
    }

assert abs(shots[0]['start'])<.08 and abs(shots[-1]['end']-meta['duration'])<.02
for a,b in zip(shots,shots[1:]): assert abs(a['end']-b['start'])<.01
usage={}
for s in shots:
    for k,v in [('scenes',s['scene']),('actions',s['action']),('effects',s['effect']),('compositions',s['composition'])]: usage.setdefault(k,{}); usage[k][v]=usage[k].get(v,0)+1
signatures={}
for s in shots:
    key='|'.join([s['scene'],s['action'],s['composition'],s['effect']])
    signatures[key]=signatures.get(key,0)+1
report={'version':'V7','inputHashes':meta['inputHashes'],'audioSeconds':meta['duration'],'shotCount':len(shots),'sceneCounts':usage['scenes'],'actionCounts':usage['actions'],'effectCounts':usage['effects'],'compositionCounts':usage['compositions'],'visualSignatureCounts':signatures,'fallbackCount':sum(s['fallback'] for s in shots),'coverageSeconds':round(shots[-1]['end']-shots[0]['start'],3),'preflight':'passed' if len(shots)>=25 and len(usage['scenes'])>=10 and len(usage['compositions'])>=5 and not any(v>4 for v in signatures.values()) else 'review-required'}
for p,obj in [('src/storyboard-v7.json',shots),('output/storyboard-v7.json',shots),('output/scene-usage-report-v7.json',report)]:
    (ROOT/p).write_text(json.dumps(obj,ensure_ascii=False,indent=2))
sem=plan['analysis']
sem.update({'inputHashes':meta['inputHashes'],'audioDuration':meta['duration'],'beatCount':len(shots),'captionTimingUsedOnlyForSync':True})
(ROOT/'output/semantic-analysis-v7.json').write_text(json.dumps(sem,ensure_ascii=False,indent=2))
verify={'audio':{'sha256':audio_hash,'bytes':(ROOT/'audio.mp3').stat().st_size,'durationSeconds':meta['duration']},'script':{'sha256':script_hash,'bytes':(ROOT/'script.txt').stat().st_size,'characters':len(script),'opening':script[:36],'ending':script[-36:]},'sourceCommit':plan['sourceCommit'],'sourceBranch':plan['sourceBranch'],'asr':'fresh local Whisper; current audio/script hash matched','subtitleAlignment':read('output/alignment-v4.json'),'comparedWithV6':plan['previousInputComparison'],'verified':True}
(ROOT/'output/input-verification-v7.json').write_text(json.dumps(verify,ensure_ascii=False,indent=2))
print(json.dumps({'shots':len(shots),'scenes':len(usage['scenes']),'preflight':report['preflight'],'duration':meta['duration']},ensure_ascii=False))
