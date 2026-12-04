"""Reviewed semantic direction for this script. Unreviewed/new input must be directed again."""
import json,collections,hashlib
from pathlib import Path
if hashlib.sha256(Path('script.txt').read_bytes()).hexdigest()!='b89a557f69ecba042b2d51ecb1c9c7d25f249ec31444ad8a74f173545c29a808':raise SystemExit('New script detected: semantic direction required; no default scene fallback permitted')
if hashlib.sha256(Path('audio.mp3').read_bytes()).hexdigest()!=json.load(open('docs/alignment-v2.json'))['inputSHA256']['audio.mp3']:raise SystemExit('Audio changed: local realignment required before direction/render')
base=json.load(open('src/storyboard-v2.json'))
# Each item corresponds to an observed audio interval and a reviewed narrative beat, not random diversity.
plan=[
('heart','分开与重新连接','reach','broken-heart'),('bedroom','内耗与焦虑','cry','thought'),('guide','把理论变成方法','explain','flow'),('notebook','记录可用的方法','write','keywords'),('phonefeed','平台信息流','phone','messages'),('notebook','认真听与收藏','write','keywords'),('doorway','对方后悔离开','turn','thought'),('doorway','回头重新接触','approach','heart'),('brainfog','听过却不理解','think','thought'),('definition','巴纳姆效应的定义','explain','flow'),('identity','模糊描述映射自己','think','thought'),('phonefeed','星座占卜信息','phone','messages'),('comparison','个人特征与描述对比','explain','flow'),('filter','认同与忽略','reject','flow'),('inner','内心自我暗示','think','thought'),('flow','心理机制影响关系','explain','arrows'),('cafe','建立舒适沟通','talk','messages'),('leave','纠缠与离开','walk','broken-heart'),('traits','看见对方特点','reach','keywords'),('face','注意到你的改变','look-up','thought'),('comparison','自我判断偏差','think','flow'),('energy','高估与认同','explain','energy'),('face','被夸赞的感受','look-up','heart'),('split','分开时的否定','reject','broken-heart'),('argument','负能量爆棚','argue','flame'),('shield','反感纠缠与防御','backoff','shield'),('chat','过去的表达方式','talk','messages'),('chase','追问与逃避','walk','arrows'),('unreplied','无效表达需要停止','reject','messages'),('night','藏起自己的情绪','look-down','thought'),('inner','独自消化不开心','think','thought'),('bedroom','疲惫与心疼','cry','energy'),('split','外在坚强内在脆弱','look-down','shield'),('rest','放下逞强好好休息','sit-down','energy'),('street','向希望的方向发展','walk','arrows'),('repair','理解改变对方态度','approach','heart'),('face','被理解的心理变化','look-up','thought'),('doorway','共情打开沟通入口','reach','shield'),('heart','打开心扉消除负面','reach','healing-heart'),('shield','抵触逐渐降低','backoff','shield'),('shield','心理防线变弱','look-up','shield'),('childhood','原生家庭与焦虑','look-down','thought'),('work','责任与艰苦奋斗','stand-up','energy'),('work','工作经历与人品','write','keywords'),('childhood','童年的严格要求','look-down','thought'),('bedroom','隐藏不幸福的经历','cry','thought'),('split','害怕暴露脆弱','turn','shield'),('face','看见柔软的内心','look-up','heart'),('heart','脆弱需要被保护','reach','healing-heart'),('repair','给予关切与理解','approach','heart'),('inner','体会对方感受','think','thought'),('split','深入了解彼此内心','talk','thought'),('argument','各说各话的争吵','argue','flame'),('split','沟通错位','reject','messages'),('repair','理解妥协重回正轨','hug','healing-heart'),('work','生活习惯与懒惰','sit-down','energy'),('cycle','改变又回到原点','stand-up','arrows'),('guide','寻找正确引导方式','explain','flow'),('goal','立场与梦想奋斗','walk','arrows'),('cafe','回忆善解人意','talk','heart'),('repair','温柔照顾与靠近','hug','heart'),('filter','缺点转化为优点','reach','flow'),('identity','重复强化加深印象','think','keywords'),('goal','逐渐向目标发展','walk','energy'),('guide','不同情况灵活尝试','explain','flow'),('phonefeed','拉黑与处理问题','phone','messages'),('chat','答疑与继续沟通','talk','messages')]
assert len(plan)==len(base)
shots=[]
for i,(b,(scene,intent,action,effect)) in enumerate(zip(base,plan)):
 s={k:b[k] for k in ['start','end']};s.update(id=f'v3-{i+1:03}',semantic=b['script'],intent=intent,scene=scene,characters=['woman','man'] if scene in ['cafe','leave','argument','split','chase','street','repair','chat','doorway','heart'] else ['woman'],actions=[action],emotion='tension' if effect in ['flame','broken-heart','shield'] else 'reflective' if effect=='thought' else 'hopeful',composition='split' if scene=='split' else 'phone-close' if scene in ['phonefeed','unreplied'] else 'close' if scene=='face' else 'diagram' if scene in ['flow','definition','identity','filter','comparison','traits','energy','cycle','goal','brainfog'] else 'wide' if scene in ['street','leave','chase'] else 'medium',effects=[effect],transition=['iris','slide-mask','page','prop-wipe'][i%4],fallback=False)
 if scene in ['phonefeed','unreplied','waiting','definition','comparison','filter','flow','cycle']:s['characters']=[]
 if scene=='shield':s['characters']=['woman','man']
 if scene=='childhood':s['characters']=['woman','child']
 if i in [7,40,43,45]:s['composition']='close'
 shots.append(s)
Path('src/storyboard-v3.json').write_text(json.dumps(shots,ensure_ascii=False,indent=2));Path('output').mkdir(exist_ok=True);Path('output/storyboard-v3.json').write_text(json.dumps(shots,ensure_ascii=False,indent=2))
seconds=collections.Counter();counts=collections.Counter();actions=collections.Counter();effects=collections.Counter()
for s in shots:seconds[s['scene']]+=s['end']-s['start'];counts[s['scene']]+=1;actions.update(s['actions'] if s['characters'] else []);effects.update(s['effects'])
maxrun=run=0;last=None
for s in shots:
 key=(s['scene'],s['composition']);run=run+s['end']-s['start'] if key==last else s['end']-s['start'];maxrun=max(maxrun,run);last=key
checks={'shots>=50':len(shots)>=50,'scenes>=15':len(counts)>=15,'maxSceneShare<=20%':max(seconds.values())/286.72<=.2,'sameCompositionRun<=8s':maxrun<=8,'actions>=8':len(actions)>=8,'effects>=6':len(effects)>=6,'noFallback':not any(s['fallback'] for s in shots)}
report={'checks':checks,'passed':all(checks.values()),'shotCount':len(shots),'sceneTypes':len(counts),'sceneCounts':counts,'sceneSeconds':seconds,'sceneShare':{k:round(v/286.72,4) for k,v in seconds.items()},'actions':actions,'effects':effects,'maxSameCompositionRunSeconds':maxrun,'defaultFallbackRatio':0,'inputScriptSHA256':hashlib.sha256(Path('script.txt').read_bytes()).hexdigest(),'directionMode':'explicit reviewed semantic beats; no random scene selection; new script requires redirection'}
families={'phonefeed':'phone','unreplied':'phone','waiting':'phone','bedroom':'bedroom','night':'bedroom','rest':'bedroom','definition':'step-flow','flow':'step-flow','leave':'street','chase':'street','street':'street'}
fam=collections.Counter()
for k,v in seconds.items():fam[families.get(k,k)]+=v
report['visualFamilySeconds']=dict(fam);report['visualFamilyCount']=len(fam);report['maxVisualFamilyShare']=max(fam.values())/286.72
report['checks']['maxSharedVisualFamily<=20%']=report['maxVisualFamilyShare']<=.2
report['passed']=all(report['checks'].values())
Path('output/scene-usage-report.json').write_text(json.dumps(report,ensure_ascii=False,indent=2))
print(report)
if not report['passed']:raise SystemExit('Storyboard quality gate failed')
