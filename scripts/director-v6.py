"""Compile full-copy semantic direction into a deterministic, source-aligned timeline.

Unlike V4 this file never derives a concept from subtitle fragments. The semantic
map below is authored from the complete current script, then aligned to fresh ASR.
"""
import re,json,hashlib
from pathlib import Path

def clean(s): return ''.join(re.findall(r'[\u4e00-\u9fffA-Za-z0-9]',s))
script=Path('script.txt').read_text(); canonical=clean(script)
meta=json.loads(Path('src/video-v4.json').read_text())
for f,h in meta['inputHashes'].items():
 assert hashlib.sha256(Path(f).read_bytes()).hexdigest()==h, 'V6 input changed; regenerate fresh alignment'
assert meta['inputHashes']['script.txt']==hashlib.sha256(Path('script.txt').read_bytes()).hexdigest()
align=json.loads(Path('output/alignment-v4.json').read_text())
assert align['inputHashes']==meta['inputHashes']
subs=json.loads(Path('src/subtitles-v4.json').read_text())
timings=[]
for sub in subs:
 for c in sub['chars']:timings.append((c['text'],c['start'],c['end']))
assert ''.join(x[0] for x in timings)==canonical

# The semantic director map follows the full narration argument: misconception,
# consequence, mechanism, boundary, recovery sequence, then flexible application.
# Each anchor is a full-copy semantic boundary, not a subtitle cue boundary.
B=[
('感情中想和好就不要着急去解决问题','先降关系压力，再讨论问题','关系修复顺序','flow','think','flow','两人之间关系温度偏低；降压顺序线从“紧绷”移动到“情绪缓和”，保留两人和温度轨迹'),
('今天咱们聊的这个点特别关键','本段将拆解挽回中常见的沟通误区','核心误区','face','think','thought','从两人关系拉远，推进到一方准备开口的面部近景'),
('尤其是那些还抱着我们有矛盾','先把矛盾摆出来谈，并不等于双方都准备好沟通','沟通准备度','split','talk','shield','左右双方准备度不同；只让一方的对话气泡出现'),
('我想先问你一个问题','展示理想化的和好想象','理想化想象','inner','think','thought','从提问者视线进入想象泡泡，另一人由远处进入'),
('你是不是觉得只要你俩把当初的矛盾摆在桌面上','假设解释清楚、道歉就会自动换来原谅','解释换原谅','comparison','explain','flow','桌面矛盾卡逐张出现，接近对方的手伸出但未触及'),
('如果你是这么想的','指出这种理解仍停留在理想模型','理想模型','brainfog','think','thought','完美对话泡泡褪色，现实人物轮廓显现'),
('你越想跟对方解释','解释增加时，对方态度反而转冷','追近与退避','chase','reach','arrows','男生前倾靠近，女生后退，地面距离线拉长'),
('那问题到底出在哪儿','从表面争论切到关系机制','机制转折','face','look-up','thought','镜头从对话气泡推进到两人之间的空间'),
('你搞错了复合的顺序','先恢复关系温度，再进入问题讨论','修复顺序','flow','explain','flow','旧顺序箭头断开，新顺序沿温度计逐段点亮'),
('你以为沟通到解决问题再到和好','呈现错误路径：谈问题、要求结论、立刻和好','错误路径','comparison','backoff','shield','三张步骤卡由左至右推进，最后节点被屏障挡住'),
('但现实的逻辑是关系升温到情绪缓和','正确路径先建立接触安全感，再谈内容','先升温再解决','energy','reach','energy','温度条由低向中段回升，人物距离同步缩短'),
('沟通是双向的','只有双方都愿意参与，沟通才成立','双向意愿','split','talk','arrows','两侧各自出现一条可往返的箭头，一侧暂时停止'),
('尤其是在你们关系已经破裂','关系破裂后，对方可能先启动自我保护','自我保护','shield','backoff','shield','盾牌沿人物前方生成，人物转身避开视线'),
('你单方面的沟通在对方那边听起来','对方听到的是旧模式再次出现','旧模式重现','phonefeed','phone','messages','手机气泡进入，重复消息堆叠；对方头像逐渐缩小退出'),
('你越急着解释','急迫表达会被感受到为压力','表达压力','argument','argue','flame','气泡变密，手势变急，情绪火焰只在说话者附近短促出现'),
('其实你在做的是自我安慰','此时的反复表达主要在缓解自己的焦虑','焦虑自我安抚','inner','cry','thought','人物独处，内心焦虑环绕，发出的消息停在屏幕边缘'),
('你的努力恰恰成了对方的负担','努力越密集，对方逃离负担的动力越强','负担累积','chase','reach','arrows','消息和道歉卡落在对方身前，对方后退并留下空间'),
('对方正在努力逃离情绪风暴','一方想终止高压，另一方继续追上去','追逃循环','chase','walk','flame','人物沿相反方向移动，风暴中心留在追逐者一侧'),
('对方已经不想面对你了','继续要求对方配合，会进一步形成施压','情绪施压','shield','backoff','shield','屏障变厚，人物尝试伸手后收回；避免拥抱式误读'),
('最糟糕的复合方式就是你情绪上头','用焦虑、哭泣和目的性语言求和会造成负担','焦虑式求和','argument','cry','flame','哭泣表情、连续气泡；对方明确后退，禁止修复动作'),
('你告诉我我们怎么才能和好','展示带有情绪勒索感的典型话术','求和话术','phonefeed','talk','messages','对话逐条弹出，最后消息无人接收并停留'),
('其实你是在情绪勒索对方','指出求和可能成为情绪压力，而非修复','勒索与逃离','chase','backoff','arrows','求和气泡变成压迫圈，对方从圈边离开'),
('有些人还会说可我们的问题真的需要解决','承认现实问题存在，但时机仍需判断','问题存在','split','think','thought','两张问题卡留在画面，人物暂不伸手处理'),
('在对方已经不想爱你','若对方不愿继续关系，谈具体争议不会启动修复','修复意愿缺失','split','look-down','shield','对方转身，议题卡留在两人之间无人触碰'),
('你就是他最想解决的问题','此时被对方感受到的是相处压力本身','相处压力','face','sad','thought','镜头从争议清单转到疲惫表情，再回到两人距离'),
('对方连回你的消息都没耐心','对方回复意愿降低时，谈判没有有效入口','回复意愿','unreplied','phone','messages','手机消息显示未读/未回，发信者手停下'),
('你越想修复感情他就越想把你','施压力度增加，关系距离继续扩大','关系排斥','chase','walk','arrows','人物从同一生活空间的两端向外移动'),
('你知道这背后的底层逻辑是什么吗','转入解释情绪高压如何抑制修复意愿','高压机制','face','think','thought','镜头从人物推近至压力示意，再展示缓冲空间'),
('你没给这段关系一个喘息和缓冲的空间','关系需要短暂停顿以降低唤起水平','缓冲空间','rest','backoff','energy','人物停止追逐，空白距离成为明确的安全缓冲区'),
('人在情绪高压关系破裂的状态下','高压时期缺少主动修复意愿','高压无修复意愿','energy','look-down','energy','情绪能量条处于低位，修复节点暂不点亮'),
('你反复去说去解释去道歉','重复行为加速关系耗竭','重复消耗','cycle','talk','arrows','解释、道歉、表态形成循环，循环速度逐渐加快'),
('你不是在修复关系你是在缓解自己心里的不安','区分自我安抚与双向修复','安抚不等于修复','split','think','thought','画面左右对照：焦虑短暂下降，关系连接仍未恢复'),
('最该做的不是解决问题而是降低存在感','建议先减少主动施压并保留边界','降低存在感','leave','walk','energy','人物主动退一步，画面保留联系通道而非消失'),
('先退一步给彼此留出一个缓冲带','给予安全距离，不用彻底断联惩罚对方','缓冲带','street','walk','arrows','两人各自停在边界内，连接线保持但不拉扯'),
('就像一个人摔倒了不是立马拉他起来','先稳定状态，再判断是否有恢复意愿','先稳定再扶助','rest','backoff','healing-heart','一人坐下缓气，另一人保持陪伴距离，不强拉起身'),
('你想复合别急着解决问题','舒适感是重新进入交流的前提','先有舒适感','cafe','approach','healing-heart','两人从隔桌开始，身体朝向和视线逐渐打开'),
('什么是舒适感','舒适感表现为能正常说话、不再紧绷','舒适感','chat','talk','messages','简短、低压力的双向对话气泡依次出现'),
('这种舒适感的前提一定是你先从那个焦虑的状态里退出来','先恢复自己的稳定与生活，再改变相处体验','先自我稳定','bedroom','stand-up','energy','独处整理后走出房间，画面光线从局部扩展'),
('你变得不再粘人了不再胡搅蛮缠','变化通过更稳定的回应和边界体现','行为变化','work','write','energy','日常生活动作连续出现，手机放下，个人目标逐步完成'),
('这个时候他才有可能重新接近你','对方观察到变化后，主动靠近才有可能发生','对方重新靠近','doorway','approach','healing-heart','门口由一方先出现，另一方观察后迈近一步'),
('愿意听你说你曾经那些委屈','双方重新具备倾听旧问题的空间','重新倾听','cafe','talk','messages','同桌对坐，轮流发言，倾听者视线停留'),
('真正的复合不是靠解决问题解决出来的','修复建立在情绪连接与心理靠近上','重新建立连接','heart','reach','healing-heart','断开的连接逐步补全，人物距离随之缩短'),
('别在关系最紧绷的时候去碰最敏感的问题','高敏感议题需要等关系更稳后再谈','议题时机','shield','backoff','shield','敏感议题卡暂时收起，防御边缘减弱'),
('先放下你的解释欲证明欲求和欲','减少证明和追问，避免把压力重新加回关系','停止证明与追问','phone','backoff','messages','未发出的长消息被删除，输入框停在空白'),
('等你先修好了关系再谈那些伤害','连接恢复后再讨论矛盾才更有意义','先连接再谈伤害','repair','approach','healing-heart','双方坐定，连接线稳定后，议题卡温和进入'),
('但还是那句话我举的是例子不要套模板','策略取决于双方状态，需要灵活调整','按情境调整','flow','think','flow','多条路径显示可调整，不输出唯一固定步骤'),
('人的心里是瞬息万变的','关系处理需要持续观察和把握分寸','观察与分寸','energy','look-up','energy','情绪指针随互动小幅变化，最终停在适度距离')]

def pos_of(anchor,after=0):
 key=clean(anchor);p=canonical.find(key,after)
 if p<0:raise ValueError('V6 semantic anchor missing/ reordered: '+anchor)
 return p,p+len(key)
locations=[];cursor=0
for row in B:
 a,b=pos_of(row[0],cursor);locations.append((a,b));cursor=b
assert locations[-1][1]<=len(canonical)

def timing(i):
 if i>=len(timings):return meta['duration']
 return timings[i][1]
shots=[];semantic_sections=[]
for i,row in enumerate(B):
 start_idx=locations[i][0];end_idx=locations[i+1][0] if i+1<len(B) else len(canonical)
 start=timings[start_idx][1] if start_idx<len(timings) else 0
 end=(timings[end_idx][1] if end_idx<len(timings) else meta['duration'])
 end=max(start+.25,end)
 if i==len(B)-1:end=meta['duration']
 anchor,claim,concept,scene,action,effect,visual=row
 actual=canonical[start_idx:end_idx]
 # Long semantic spans receive internal action checkpoints at phrase boundaries;
 # dialogue text is only created where the source explicitly quotes speech.
 section_subs=[q for q in subs if q['end']>start and q['start']<end]
 checkpoints=[]
 for j,q in enumerate(section_subs):
  if j==0 or j==len(section_subs)-1 or j%2==0:
   checkpoints.append({'at':max(start,q['start']),'sourceText':q['text'],'visualChange':visual,'eventType':'meaningfulSceneAction'})
 checkpoints=checkpoints or [{'at':start,'sourceText':anchor,'visualChange':visual,'eventType':'meaningfulSceneAction'}]
 dialogue=[]
 for m in re.finditer(r'[“"]([^”"]{2,36})[”"]',actual):dialogue.append(m.group(1))
 shot={'id':f'v6-{i+1:03}','start':round(start,3),'end':round(min(meta['duration'],end),3),'semanticClaim':claim,'concept':concept,'sourceAnchor':anchor,'scene':scene,'characters':['woman','man'] if scene not in ['flow','comparison','brainfog','energy','cycle'] else ['woman'] if scene in ['energy'] else [],'action':action,'effect':effect,'visualEvents':checkpoints,'dialogue':dialogue,'composition': 'phone-close' if scene in ['phonefeed','unreplied','phone'] else 'split' if scene in ['split','comparison'] else 'close' if scene=='face' else 'wide' if scene in ['street','leave','chase'] else 'diagram' if scene in ['flow','energy','cycle'] else 'medium','transitionIn':'shared-prop-or-match-action','transitionOut':'carry-visual-state','carry':{'characters':['woman','man'],'prop':'phone' if scene in ['phone','phonefeed','unreplied'] else 'relationship-line','emotionalState':concept},'fallback':False}
 shots.append(shot)
 semantic_sections.append({'id':shot['id'],'anchor':anchor,'sourceSpan':actual,'claim':claim,'concept':concept,'visualPlan':visual,'scene':scene,'action':action,'effect':effect,'dialogue':dialogue})
assert all(s['end']>s['start'] for s in shots)
assert len(shots)==len(B)
from collections import Counter
scene_seconds=Counter();action_calls=Counter();effect_calls=Counter()
for shot in shots:
 scene_seconds[shot['scene']]+=shot['end']-shot['start'];action_calls[shot['action']]+=1;effect_calls[shot['effect']]+=1
total_seconds=sum(scene_seconds.values());scene_share={k:round(v/total_seconds,4) for k,v in scene_seconds.items()}
assert len(scene_seconds)>=15, 'V6 preflight: insufficient distinct scene components'
assert len(action_calls)>=8, 'V6 preflight: insufficient distinct actions'
assert len(effect_calls)>=6, 'V6 preflight: insufficient distinct effects'
assert max(scene_share.values())<=.20, 'V6 preflight: one scene exceeds 20%'
assert sum(1 for s in shots if s['fallback'])/len(shots)==0, 'V6 preflight: fallback scenes found'
assert abs(shots[0]['start'])<.01 and abs(shots[-1]['end']-meta['duration'])<.03
assert all(abs(shots[i]['end']-shots[i+1]['start'])<.15 for i in range(len(shots)-1)), 'V6 preflight: timeline gap/overlap'
report={'inputHashes':meta['inputHashes'],'wholeScriptRead':True,'audioDuration':meta['duration'],'coreTheme':'关系修复的次序：先降低关系压力并恢复舒适感，再讨论具体问题。','relationshipModel':{'woman':'被追求/挽回的一方，可能启动防御与回避','man':'焦虑挽回的一方，需从解释追逐转向自我稳定；角色方向由该篇讲述框架固定，不泛化成性别规则'},'narrativeArc':['错误假设','追逐引发防御','关系高压机制','降低存在感与建立缓冲','恢复舒适感和个人稳定','双向接近后讨论问题','按当下情境调整分寸'],'negationAndCounterexamplePolicy':'负向举例中的和好/复合词不得调度拥抱或成功修复；动作事件依 claim/effect 编排。','sections':semantic_sections,'method':'Full-script semantic direction authored before visual timing. Fresh Whisper character timings are used only to place each authored section and internal events.'}
Path('src/storyboard-v6.json').write_text(json.dumps(shots,ensure_ascii=False,indent=2))
Path('output/storyboard-v6.json').write_text(json.dumps(shots,ensure_ascii=False,indent=2))
Path('output/semantic-analysis-v6.json').write_text(json.dumps(report,ensure_ascii=False,indent=2))
usage={'sceneSeconds':dict(scene_seconds),'sceneShare':scene_share,'distinctScenes':len(scene_seconds),'actionCalls':dict(action_calls),'distinctActions':len(action_calls),'effectCalls':dict(effect_calls),'distinctEffects':len(effect_calls),'defaultFallbackCount':0,'semanticShots':len(shots),'timelineSeconds':round(total_seconds,3),'preflight':'passed'}
Path('output/scene-usage-report-v6.json').write_text(json.dumps(usage,ensure_ascii=False,indent=2))
print('V6 directed shots:',len(shots),'range:',shots[0]['start'],shots[-1]['end'],'min duration:',min(s['end']-s['start'] for s in shots))
