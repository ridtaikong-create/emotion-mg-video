"""Deterministic local semantic rules. Editable output, no API required."""
import json,re
from pathlib import Path
subs=json.loads(Path('src/subtitles-v2.json').read_text())
RULES=[
 ('breakup','分手|离开|结束', '关系的距离','也需要被看见','离开 / 情绪边界'),
 ('argument','争吵|生气|脾气|敷衍','情绪被触动','冲突正在发生','表达 / 情绪张力'),
 ('wait','不回复|冷淡|等待|不回|消息','等待一个回应','时间变得很慢','消息 / 不确定感'),
 ('sad','伤心|哭泣|难过','情绪落下','需要被理解','失落 / 自我照顾'),
 ('defense','防御|保护|底线','心理防线','慢慢浮现','防御 / 自我保护'),
 ('chase','追逐|试探|逃得过|主动来','靠近与退避','关系里的追逃','距离 / 情绪变化'),
 ('hug','拥抱','心意在靠近','情绪悄悄传递','连接 / 亲密感'),
 ('repair','修复|重新|联系','重新建立联系','从一句话开始','关系 / 修复'),
 ('phone','回来|留下一句|联系|手机','一句「回来」','让联系发生','消息 / 心意传达'),
 ('think','预感|思考|认证|魅力','被肯定的感觉','悄悄改变心情','思考 / 自我认同'),
 ('walk','地球|喘气|活着','一起走过日常','让距离慢慢靠近','同行 / 城市夜色'),
 ('date','心意|心里','心意在靠近','在日常中传递','亲密 / 情绪传达'),
 ('chat','话术|记住','关系中的沟通','表达与情绪','对话 / 关系互动'),
 ('chat','恋爱脑|恋爱|男人|女人','理解彼此的感受','从倾听开始','亲密 / 情感表达'),
]
shots=[]
# Group clauses into roughly 4-second semantic units using actual audio boundaries.
start=0.; group=[]
def emit(end):
 global start,group
 text=''.join(s['text'] for s in group)
 match=next((r for r in RULES if re.search(r[1],text)),('date','','日常里的对话','关系从互动开始','约会 / 情绪交流'))
 scene,_,title,accent,note=match
 shots.append({'start':round(start,3),'end':round(end,3),'scene':scene,'title':title,'accent':accent,'note':note,'warm':scene in ['hug','walk','repair'],'script':text})
 start=end;group=[]
for s in subs:
 if s['start']>=286.72:break
 group.append(s)
 if s['end']-start>=3.4 and 286.72-s['end']>=2.5:emit(s['end'])
if group:emit(286.72)
elif shots:shots[-1]['end']=286.72
# Keep the message gesture visible when a grouped shot also contains chase language.
refined=[]
for shot in shots:
 cue=next((s for s in subs if shot['start']+1.5<s['start']<shot['end']-.8 and '回来' in s['text']),None)
 if cue and shot['scene']!='phone':
  a=dict(shot);a['end']=cue['start'];refined.append(a)
  b=dict(shot);b.update(start=cue['start'],scene='phone',title='一句「回来」',accent='让联系发生',note='消息 / 心意传达');refined.append(b)
 else:refined.append(shot)
shots=refined
Path('src/storyboard-v2.json').write_text(json.dumps(shots,ensure_ascii=False,indent=2))
print(json.dumps(shots,ensure_ascii=False,indent=2))
