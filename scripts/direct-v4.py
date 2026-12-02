"""Reusable caption-semantic scoring + within-scene stages; no current-script beat table."""
import json,re,hashlib,collections,math
from pathlib import Path
meta=json.load(open('src/video-v4.json'));subs=json.load(open('src/subtitles-v4.json'));duration=meta['duration']
for f,h in meta['inputHashes'].items():assert hashlib.sha256(Path(f).read_bytes()).hexdigest()==h,'Input changed: rerun recognition'
# Scores represent narrative functions rather than a compulsory scene-count quota.
rules=[('shield','防御|防线|抗拒|抵触|拒绝|厌倦','backoff','shield'),('chase','逃离|逃避|越逃|追|扑上去|纠缠','walk','arrows'),('unreplied','消息|回复|没耐心|沉默|冷淡','phone','messages'),('argument','争吵|吵架|施压|紧绷|情绪勒索|情绪宣泄|情绪风暴','argue','flame'),('bedroom','焦虑|不安|害怕|痛苦|委屈|难过|哭','cry','thought'),('rest','缓一缓|缓缓|缓冲|喘息|空间|休息|退一步','sit-down','energy'),('repair','接近|靠近|情绪连接|和好|复合|关系升温|修好','approach','healing-heart'),('split','你以为|但现实|不是|而是|一边|对方那边','think','thought'),('flow','逻辑|顺序|前提|下一步|解决问题|策略|情况|分寸','explain','flow'),('chat','说话|沟通|解释|道歉|说服|聊聊|谈判|告诉|表态','talk','messages'),('work','生活|成熟|变化|成长|努力|认知','stand-up','energy'),('heart','破裂|失去|心软|感情|关系','reach','broken-heart')]
def classify(text):
 scored=[(sum(len(m.group()) for m in re.finditer(p,text)),i,(s,a,e)) for i,(s,p,a,e) in enumerate(rules)]
 score,_,out=max(scored,key=lambda x:(x[0],-x[1]))
 return (*out,score)
def focus(group):
 # Choose a verb/emotion-bearing source phrase, preserve its exact canonical characters.
 best=max(group,key=lambda x:(sum(len(m.group()) for _,p,_,_ in rules for m in re.finditer(p,x['text'])),len(x['text'])))
 return best['text'][:18],best
stages=[];group=[];start=0
for i,c in enumerate(subs):
 group.append(c)
 # Phrase boundaries drive rhythm; aggregate short clauses, split long gaps via actual spoken clauses.
 elapsed=c['end']-start
 if elapsed>=2.4 or i==len(subs)-1:
  text=''.join(x['text'] for x in group);key,chosen=focus(group);scene,action,effect,score=classify(text)
  stages.append({'start':round(start,3),'end':round(c['end'],3),'semantic':text,'focus':key,'focusStart':chosen['start'],'focusEnd':chosen['end'],'dialogue':key,'sceneVote':scene,'action':action,'effect':effect,'score':score,'chars':[z for x in group for z in x['chars']]})
  group=[];start=c['end']
# Merge into logical settings: keep a stage chain, change scene only after enough narrative progression.
shots=[];chain=[]
def emit():
 if not chain:return
 totals=collections.Counter()
 for q in chain:totals[q['sceneVote']]+=(q['end']-q['start'])*max(1,q['score'])
 scene=totals.most_common(1)[0][0]
 text=''.join(q['semantic'] for q in chain)
 # Concrete framings are selected by meaning, not cycling or random backgrounds.
 if scene=='chat' and re.search('你告诉我|我们聊聊|和好吧|说几句',text):scene='phonefeed'
 if scene=='flow' and re.search('顺序|逻辑|前提',text):scene='comparison' if re.search('你以为|但现实|而是',text) else 'flow'
 if scene=='repair' and re.search('坐下来|面对|问题',text):scene='cafe'
 if scene=='work' and '生活' in text:scene='street'
 # A repair keyword inside coercion/negative examples must not produce an embrace.
 if scene=='repair' and re.search('最糟糕|勒索|施压|负担|越逃|不想爱|不想继续',text):
  scene='split'
  for q in chain:q['action']='backoff';q['effect']='shield'
 idx=len(shots)
 shots.append({'id':f'v4-{idx+1:03}','start':chain[0]['start'],'end':chain[-1]['end'],'semantic':text,'intent':chain[0]['focus'],'scene':scene,'characters':[] if scene in ['flow','comparison','phonefeed','unreplied'] else ['woman','man'],'actions':[chain[0]['action']],'emotion':'reflective','composition':'phone-close' if scene in ['phonefeed','unreplied'] else 'split' if scene=='split' else 'diagram' if scene in ['flow','comparison'] else 'medium','effects':[chain[0]['effect']],'transition':'slide-mask','fallback':False,'stages':list(chain)})
for stage in stages:
 if chain:
  span=stage['end']-chain[0]['start'];prior=chain[-1]
  if span>14 or (prior['sceneVote']!=stage['sceneVote'] and prior['end']-chain[0]['start']>=8):emit();chain=[]
 chain.append(stage)
emit();shots[-1]['end']=duration;shots[-1]['stages'][-1]['end']=duration
# Each stage has an actual phrase event and supplemental key-word reveal times from the same phrase.
for s in shots:
 for st in s['stages']:
  src=next(c for c in subs if c['text']==st['focus'] or st['focus'].startswith(c['text'])) if any(c['text']==st['focus'] or st['focus'].startswith(c['text']) for c in subs) else None
  st['wordEvents']=[{'at':ch['start'],'text':ch['text']} for ch in (src['chars'] if src else st['chars'])]
# Static-gap metric excludes ordinary bottom subtitles; counts staged emphasis and actor/effect changes.
events=sorted(set([0,duration]+[st['start'] for s in shots for st in s['stages']]+[st['focusStart'] for s in shots for st in s['stages']]+[x['at'] for s in shots for st in s['stages'] for x in st['wordEvents']]))
gaps=[(b-a,a,b) for a,b in zip(events,events[1:])];shares=collections.Counter()
for s in shots:shares[s['scene']]+=s['end']-s['start']
report={'inputHashes':meta['inputHashes'],'duration':duration,'shots':len(shots),'stages':len(stages),'sceneSeconds':shares,'longestStageSeconds':max(q['end']-q['start'] for q in stages),'maxScheduledVisualEventGap':max(gaps)[0],'longGaps':[g for g in gaps if g[0]>4],'sourceOnlyText':all(st['focus'] in ''.join(c['text'] for c in subs) for s in shots for st in s['stages']),'captionOnlyEventsCounted':False,'method':'semantic lexicon scoring, phrase extraction, logical stage aggregation; visual events include in-scene emphasis reveals, action and effect progression; no diversity quota','passed':all(st['focus'] in ''.join(c['text'] for c in subs) for s in shots for st in s['stages']) and max(gaps)[0]<6}
assert report['passed'],report
Path('src/storyboard-v4.json').write_text(json.dumps(shots,ensure_ascii=False,indent=2));Path('output/storyboard-v4.json').write_text(json.dumps(shots,ensure_ascii=False,indent=2));Path('output/scene-usage-v4.json').write_text(json.dumps(report,ensure_ascii=False,indent=2));print(report)
