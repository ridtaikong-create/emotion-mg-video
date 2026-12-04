#!/usr/bin/env python3
"""Compile a semantic, input-hash-bound beat sheet into the V8 object graph."""
import hashlib, json, math, re, subprocess
from pathlib import Path

ROOT=Path(__file__).resolve().parents[1]
def read(p): return json.loads((ROOT/p).read_text())
def clean(s): return ''.join(re.findall(r'[\u4e00-\u9fffA-Za-z0-9]',s))
script=(ROOT/'script.txt').read_text().strip()
subs=read('src/subtitles-v8.json'); meta=read('src/video-v8.json')
hashes={p:hashlib.sha256((ROOT/p).read_bytes()).hexdigest() for p in ('audio.mp3','script.txt')}
assert meta['inputHashes']==hashes, 'fresh ASR result is not anchored to current input hashes'
canonical=clean(script)
clock=[]
for sub in subs:
    for c in sub['chars']: clock.append((c['text'],float(c['start']),float(c['end'])))
assert ''.join(c[0] for c in clock)==canonical

# Semantic scene design comes from the complete current script. Each anchor is
# ordered; its clock time marks the entrance of a new visual thought.
beats=[
 dict(anchor='妻子搬出去，铁心要离',concept='离开已成现实',scene='entry',camera='wide',roles={'man':('sad','sad',110),'woman':('turning','neutral',590)},props=[('furniture.door','furniture',(770,310,250,990),{}),('prop.suitcase','furniture',(590,1280,220,260),{})],layout='doorway'),
 dict(anchor='看起来十分坚决',concept='决绝的表象',scene='entry',camera='medium',roles={'man':('think','anxious',100),'woman':('arms-crossed','angry',640)},props=[('furniture.door','furniture',(785,300,240,970),{}),('prop.note','card',(230,720,300,170),{'text':'十头牛也拉不回？','fontSize':22})],layout='faceoff'),
 dict(anchor='越是坚决绝情的女人',concept='强硬背后的软肋',scene='bedroom',camera='close-woman',roles={'woman':('thinking','anxious',370)},props=[('furniture.bed','furniture',(110,1200,760,400),{}),('prop.photo','card',(720,540,190,250),{'text':'旧日合影','fontSize':21})],layout='solitude'),
 dict(anchor='一旦女人把很久之前的旧事全都翻出来',concept='旧事再次浮现',scene='memory',camera='detail',roles={'woman':('sad','sad',560)},props=[('prop.photo','card',(290,570,470,520),{'text':'共同生活的回忆','fontSize':24}),('text.label','text',(120,320,800,100),{'text':'争执并非始于今天','fontSize':38})],layout='memory'),
 dict(anchor='对出现这个信号',concept='从信号进入判断',scene='study',camera='medium',roles={'man':('think','anxious',130)},props=[('furniture.bookshelf','furniture',(745,470,240,650),{}),('prop.folder','card',(475,1050,430,230),{'text':'关系信号 · 3个真相','fontSize':27})],layout='desk'),
 dict(anchor='第一个真相',concept='防御预案早已形成',scene='study',camera='wide',roles={'man':('think','anxious',130),'woman':('arms-crossed','neutral',620)},props=[('furniture.table','furniture',(350,1200,380,260),{}),('prop.folder','card',(395,910,320,210),{'text':'离婚？财产？谁来劝？','fontSize':23})],layout='plan'),
 dict(anchor='你要不要离婚，财产怎么分',concept='预演你的每种反应',scene='study',camera='detail',roles={'man':('think','anxious',150)},props=[('prop.folder','card',(275,680,520,400),{'text':'离婚｜财产｜亲友介入','fontSize':25}),('prop.calendar','card',(720,390,250,270),{'title':'预案','markedCount':4})],layout='documents'),
 dict(anchor='这个时候不要找人去劝',concept='外援不等于改变',scene='living',camera='medium',roles={'man':('gesture','anxious',130)},props=[('furniture.sofa','furniture',(60,1120,650,380),{}),('prop.phone','phone',(720,920,260,470),{'owner':'woman','contactName':'情景演绎'})],layout='phone'),
 dict(anchor='也不要卑微挽留',concept='熟悉你的挽留方式',scene='living',camera='medium',roles={'man':('seated-thinking','sad',180),'woman':('turning','neutral',620)},props=[('furniture.sofa','furniture',(80,1140,700,390),{}),('prop.note','card',(690,690,290,170),{'text':'别重复旧反应','fontSize':24})],layout='pleading'),
 dict(anchor='第2个真相',concept='把猜测当作猜测',scene='bedroom',camera='phone-close',roles={'woman':('arms-crossed','neutral',620)},props=[('prop.phone','phone',(370,660,340,620),{'owner':'woman','contactName':'情景演绎','messages':[]}),('prop.note','card',(150,390,300,140),{'text':'一种推测','fontSize':26})],layout='phone-mystery'),
 dict(anchor='你要做好心理准备',concept='为冷淡预留空间',scene='living',camera='close-man',roles={'man':('sad','sad',380),'woman':('turning','neutral',740)},props=[('furniture.sofa','furniture',(80,1250,700,360),{}),('text.label','text',(170,420,740,100),{'text':'先稳住预期','fontSize':42})],layout='cold'),
 dict(anchor='迎接他最冷漠最无情的状态',concept='冷漠不等于结局',scene='bedroom',camera='wide',roles={'man':('sad','sad',150),'woman':('arms-crossed','neutral',630)},props=[('furniture.bed','furniture',(145,1200,770,400),{}),('prop.calendar','card',(760,560,210,250),{'title':'关系阶段','markedCount':2})],layout='distance'),
 dict(anchor='很多原配丈夫看到老婆逼离',concept='收拾行李的那一刻',scene='entry',camera='wide',roles={'man':('sad','anxious',150),'woman':('turning','neutral',610)},props=[('furniture.door','furniture',(800,310,235,980),{}),('prop.suitcase','furniture',(585,1300,220,250),{}),('prop.backpack','furniture',(120,1280,190,300),{})],layout='departure'),
 dict(anchor='其实你已经赢了9成',concept='先看清失去与得到',scene='study',camera='medium',roles={'man':('think','neutral',350)},props=[('prop.folder','card',(220,880,360,220),{'text':'失去控制 ≠ 输掉人生','fontSize':24}),('prop.note','card',(610,680,300,190),{'text':'把主动权拿回来','fontSize':24})],layout='reframe'),
 dict(anchor='他嘴上说想要自由',concept='自由也伴随代价',scene='memory',camera='wide',roles={'man':('sad','sad',140),'woman':('turning','neutral',620)},props=[('prop.photo','card',(360,520,360,380),{'text':'家庭共同记忆','fontSize':23}),('prop.backpack','furniture',(780,1240,170,270),{})],layout='family-memory'),
 dict(anchor='Mark做婚姻咨询这么多年',concept='进入案例拆解',scene='study',camera='medium',roles={'man':('gesture','neutral',360)},props=[('furniture.bookshelf','furniture',(90,470,240,620),{}),('furniture.table','furniture',(390,1240,330,230),{}),('prop.note','card',(650,540,280,170),{'text':'案例复盘','fontSize':28})],layout='consult'),
 dict(anchor='我有个上海的来访者阿东',concept='阿东的故事开始',scene='living',camera='wide',roles={'man':('neutral','neutral',140),'woman':('arms-crossed','angry',620)},props=[('furniture.sofa','furniture',(70,1190,730,380),{}),('prop.photo','card',(805,480,160,210),{'text':'上海 · 家庭','fontSize':19})],layout='case'),
 dict(anchor='亲戚朋友轮番上门劝说',concept='劝说没有松动边界',scene='entry',camera='wide',roles={'man':('gesture','anxious',150),'woman':('turning','neutral',650)},props=[('furniture.door','furniture',(800,320,230,950),{}),('prop.folder','card',(330,800,380,260),{'text':'亲友轮番劝说','fontSize':25})],layout='door-visitors'),
 dict(anchor='她说她受够了这种生活',concept='厌倦日常相处',scene='living',camera='medium',roles={'man':('neutral','neutral',130),'woman':('arms-crossed','angry',640)},props=[('furniture.sofa','furniture',(70,1180,720,380),{}),('furniture.table','furniture',(320,1380,390,190),{})],layout='routine'),
 dict(anchor='孩子刚上一年级',concept='孩子也在关系里',scene='living',camera='detail',roles={'man':('sad','sad',145)},props=[('prop.backpack','furniture',(420,1030,250,390),{}),('prop.calendar','card',(690,600,250,280),{'title':'一年级','markedCount':2}),('prop.photo','card',(130,520,220,230),{'text':'家庭照片','fontSize':20})],layout='child'),
 dict(anchor='我求你别再纠缠我了',concept='明确表达想要自由',scene='bedroom',camera='phone-close',roles={'woman':('arms-crossed','neutral',650),'man':('sad','sad',120)},props=[('prop.phone','phone',(365,650,340,620),{'owner':'woman','contactName':'情景演绎','messages':[]})],layout='quote'),
 dict(anchor='但是从他个人角度我也能够理解',concept='理解诉求，不抹去责任',scene='outdoor',camera='wide',roles={'man':('think','neutral',220),'woman':('turning','neutral',610)},props=[('furniture.bench','furniture',(260,1270,560,220),{}),('prop.note','card',(690,500,270,160),{'text':'听见个人诉求','fontSize':23})],layout='perspective'),
 dict(anchor='他不仅是妈妈，还是别人的妻子',concept='身份与责任并存',scene='study',camera='split',roles={'woman':('thinking','anxious',380)},props=[('prop.calendar','card',(120,570,290,330),{'title':'妈妈','markedCount':3}),('prop.photo','card',(620,570,290,330),{'text':'伴侣','fontSize':27}),('text.label','text',(230,1030,650,100),{'text':'自主选择，也要面对影响','fontSize':34})],layout='identity'),
 dict(anchor='这位兄弟找到我之前',concept='挽回方法已试遍',scene='study',camera='wide',roles={'man':('think','anxious',160)},props=[('furniture.table','furniture',(360,1170,380,250),{}),('prop.folder','card',(320,850,430,250),{'text':'方法清单','fontSize':28}),('prop.calendar','card',(770,470,200,240),{'title':'反复尝试','markedCount':5})],layout='attempts'),
 dict(anchor='拉孩子博取同情',concept='把孩子卷入拉扯',scene='living',camera='medium',roles={'man':('gesture','anxious',150),'woman':('arms-crossed','neutral',650)},props=[('prop.backpack','furniture',(420,1030,200,310),{}),('prop.note','card',(180,660,310,170),{'text':'孩子不该当筹码','fontSize':22})],layout='child-pressure'),
 dict(anchor='甚至下跪求他回家',concept='低姿态没有带来回应',scene='living',camera='medium',roles={'man':('seated-thinking','sad',170),'woman':('arms-crossed','neutral',640)},props=[('furniture.sofa','furniture',(60,1210,730,360),{}),('prop.photo','card',(790,620,180,230),{'text':'沉默回应','fontSize':20})],layout='pleading-result'),
 dict(anchor='这个时候再去示弱',concept='先停下无效动作',scene='study',camera='close-man',roles={'man':('sad','sad',340)},props=[('prop.note','card',(350,770,400,230),{'text':'停止重复求和','fontSize':28}),('prop.folder','card',(670,1130,300,180),{'text':'五个深坑','fontSize':26})],layout='pause'),
 dict(anchor='首先第1个就是你千万不要相信他说的失望型离婚',concept='陷阱一｜只听单方解释',scene='study',camera='wide',roles={'man':('think','neutral',150),'woman':('gesture','neutral',620)},props=[('prop.folder','card',(330,870,450,270),{'text':'失望型离婚？','fontSize':32}),('prop.note','card',(720,520,250,150),{'text':'先核对事实','fontSize':22})],layout='trap-one'),
 dict(anchor='因为婚姻是双向的',concept='关系需要双向检视',scene='living',camera='split',roles={'man':('think','neutral',150),'woman':('think','neutral',630)},props=[('furniture.table','furniture',(360,1260,360,230),{}),('prop.note','card',(150,700,300,180),{'text':'他的感受','fontSize':23}),('prop.note','card',(630,700,300,180),{'text':'你的感受','fontSize':23})],layout='two-sides'),
 dict(anchor='之前干什么去了',concept='回看关系的时间线',scene='memory',camera='detail',roles={'man':('think','neutral',140)},props=[('prop.calendar','card',(180,600,720,410),{'title':'7年 → 10年 → 今天','markedCount':5}),('prop.photo','card',(400,1080,270,240),{'text':'共同经历','fontSize':22})],layout='timeline'),
 dict(anchor='如果这些都没有',concept='事实与推断分开',scene='study',camera='medium',roles={'man':('think','neutral',350)},props=[('prop.folder','card',(260,820,560,250),{'text':'他说法 ≠ 已证实原因','fontSize':25}),('prop.note','card',(690,540,250,160),{'text':'保留判断','fontSize':24})],layout='inference'),
 dict(anchor='第二个就是不要拿你手里的证据去找他对质',concept='陷阱二｜别急着对质',scene='study',camera='phone-close',roles={'man':('think','anxious',120)},props=[('prop.phone','phone',(370,650,340,620),{'owner':'man','contactName':'待核对的线索','messages':[]}),('prop.folder','card',(700,1160,280,190),{'text':'证据先收好','fontSize':23})],layout='evidence'),
 dict(anchor='聊天记录、行车记录仪',concept='证据留存，不是情绪武器',scene='study',camera='detail',roles={},props=[('prop.folder','card',(230,530,620,430),{'text':'聊天记录 · 行车记录','fontSize':29}),('prop.note','card',(560,1050,380,180),{'text':'先保存，再决定','fontSize':26})],layout='evidence-items'),
 dict(anchor='既然你都知道了，那我们就离婚吧',concept='对质未必换来解释',scene='phone',camera='phone-close',roles={'man':('surprised','anxious',140)},props=[('prop.phone','phone',(370,650,340,620),{'owner':'woman','contactName':'情景演绎','messages':[]}),('prop.note','card',(130,430,280,140),{'text':'结果可能不同','fontSize':22})],layout='confrontation'),
 dict(anchor='第3个点，不管你发现他有多过分',concept='陷阱三｜情绪上头前暂停',scene='living',camera='medium',roles={'man':('surprised','angry',130),'woman':('arms-crossed','neutral',640)},props=[('prop.note','card',(330,700,430,200),{'text':'停一下 · 离开现场','fontSize':27})],layout='deescalate'),
 dict(anchor='你一旦动手',concept='暴力会改变局面',scene='study',camera='close-man',roles={'man':('sad','sad',360)},props=[('prop.folder','card',(310,820,480,260),{'text':'冲动 → 丧失主动','fontSize':27}),('prop.note','card',(570,1170,350,150),{'text':'不动手','fontSize':32})],layout='consequence'),
 dict(anchor='第4个，从现在开始',concept='陷阱四｜承诺需要验证',scene='living',camera='medium',roles={'man':('think','neutral',150),'woman':('gesture','neutral',640)},props=[('furniture.table','furniture',(350,1240,380,240),{}),('prop.folder','card',(380,940,320,190),{'text':'言语 ≠ 行动','fontSize':29})],layout='promise'),
 dict(anchor='什么我离婚不是因为别人',concept='把口头解释写下来',scene='phone',camera='phone-close',roles={'woman':('gesture','neutral',140)},props=[('prop.phone','phone',(365,650,340,620),{'owner':'woman','contactName':'情景演绎','messages':[]})],layout='phone-promises'),
 dict(anchor='离婚之后孩子我照样照顾',concept='照顾安排要落到细节',scene='study',camera='detail',roles={'man':('think','neutral',150)},props=[('prop.calendar','card',(250,570,580,470),{'title':'探视 · 时间 · 责任','markedCount':3}),('prop.backpack','furniture',(650,1130,200,310),{})],layout='child-plan'),
 dict(anchor='这些话全都不要信',concept='看长期行动，不只听承诺',scene='living',camera='medium',roles={'man':('think','neutral',340)},props=[('prop.folder','card',(300,820,500,250),{'text':'持续行动才可验证','fontSize':26}),('prop.note','card',(680,550,260,150),{'text':'保留边界','fontSize':24})],layout='verify'),
 dict(anchor='第5个不要靠妥协退让，换他回头',concept='陷阱五｜妥协换不来选择',scene='living',camera='wide',roles={'man':('gesture','anxious',140),'woman':('turning','neutral',650)},props=[('furniture.table','furniture',(350,1220,360,240),{}),('prop.folder','card',(335,910,390,210),{'text':'讨好 ≠ 复合','fontSize':30})],layout='concession'),
 dict(anchor='他太清楚你的软肋',concept='看清自己在害怕什么',scene='bedroom',camera='medium',roles={'man':('sad','anxious',150)},props=[('prop.note','card',(250,630,580,280),{'text':'孩子 · 面子 · 再婚','fontSize':28}),('furniture.bed','furniture',(150,1270,740,350),{})],layout='fear'),
 dict(anchor='有的男人还会给他买房、转账、送礼物',concept='付出不能购买关系',scene='study',camera='detail',roles={'man':('sad','sad',150)},props=[('prop.folder','card',(230,660,600,260),{'text':'房子 · 转账 · 礼物','fontSize':28}),('prop.note','card',(520,1040,370,180),{'text':'不是修复方案','fontSize':25})],layout='gifts'),
 dict(anchor='你越是这样，他越觉得离开你是正确的选择',concept='讨好可能加深失衡',scene='living',camera='split',roles={'man':('sad','sad',150),'woman':('arms-crossed','neutral',630)},props=[('prop.note','card',(160,650,320,170),{'text':'越退让','fontSize':25}),('prop.note','card',(600,650,320,170),{'text':'越失衡','fontSize':25})],layout='imbalance'),
 dict(anchor='你越崩溃',concept='把情绪从对方目光中拿回',scene='bedroom',camera='close-man',roles={'man':('sad','sad',360)},props=[('prop.photo','card',(660,620,210,270),{'text':'旁人目光','fontSize':20}),('prop.note','card',(260,1050,430,190),{'text':'先照顾自己的状态','fontSize':25})],layout='collapse'),
 dict(anchor='我给大家准备了一份破冰攻略',concept='本段转为方法引导',scene='study',camera='medium',roles={'man':('gesture','neutral',340)},props=[('furniture.table','furniture',(360,1240,350,220),{}),('prop.folder','card',(340,850,410,270),{'text':'破冰攻略','fontSize':31})],layout='cta'),
 dict(anchor='有需要的兄弟扣776',concept='进一步了解方法',scene='study',camera='close-man',roles={'man':('gesture','neutral',360)},props=[('prop.note','card',(320,660,440,250),{'text':'776','fontSize':64}),('text.label','text',(260,1020,560,100),{'text':'留言获取后续说明','fontSize':30})],layout='cta-code'),
 dict(anchor='委屈换不来真心',concept='委屈不是修复策略',scene='outdoor',camera='wide',roles={'man':('sad','sad',180),'woman':('turning','neutral',650)},props=[('furniture.bench','furniture',(260,1260,570,230),{}),('prop.note','card',(385,650,310,170),{'text':'委屈 ≠ 真心','fontSize':27})],layout='closing'),
 dict(anchor='真正厉害的原皮不靠哭，不靠闹',concept='冷静与策略',scene='study',camera='medium',roles={'man':('think','neutral',360)},props=[('prop.folder','card',(310,830,480,240),{'text':'冷静 · 策略 · 边界','fontSize':27}),('furniture.bookshelf','furniture',(760,490,220,580),{})],layout='strategy'),
 dict(anchor='婚姻能不能继续',concept='把决定权交还当事人',scene='outdoor',camera='wide',roles={'man':('think','neutral',180),'woman':('thinking','neutral',650)},props=[('furniture.bench','furniture',(260,1270,570,230),{}),('prop.calendar','card',(760,560,220,280),{'title':'下一步由你决定','markedCount':1})],layout='decision'),
 dict(anchor='而是看你怎么决定',concept='决定权回到自己手中',scene='outdoor',camera='close-woman',roles={'woman':('thinking','neutral',370)},props=[('prop.note','card',(350,780,400,180),{'text':'你的选择','fontSize':32})],layout='final'),
]

# Resolve each authored phrase to its fresh ASR-aligned time, in source order.
plain=''.join(c[0] for c in clock); cursor=0
for b in beats:
    a=clean(b['anchor']); pos=plain.find(a,cursor)
    if pos<0: raise ValueError(f"semantic anchor not found in order: {b['anchor']}")
    b['_pos']=pos; b['_start']=clock[pos][1]; cursor=pos+len(a)
for i,b in enumerate(beats): b['_end']=beats[i+1]['_start'] if i+1<len(beats) else meta['duration']
if beats[0]['_start']>0.1: raise ValueError('opening does not start at beginning')
beats[0]['_start']=0.0

duration=meta['frames']; nodes=[]; events=[]; shots=[]
def node(id,asset,kind,x,y,w,h,z,data=None,**kw):
    return {'id':id,'assetId':asset,'kind':kind,'transform':{'x':x,'y':y,'width':w,'height':h,'scale':1,'rotation':0,'opacity':1},'zIndex':z,'data':data or {},**kw}
nodes.append(node('paper','paper.warm','background',0,0,1080,1920,0,{'color':'#f4ebdd'}))
actor_positions={}
for role in ('man','woman'):
    nodes.append(node(role,f'character.{role}.v8','actor',0,500,410,1230,25,{'flip':role=='woman','action':'talk'},role=role,facing='front',pose='date',expression='neutral'))
    actor_positions[role]=(0,500,410,1230)
for phone_id,owner in [('phone','woman'),('phone-evidence','man')]:
    nodes.append(node(phone_id,'prop.phone','phone',735,810,300,545,35,{'owner':owner,'contactName':'情景演绎','messages':[]},fromFrame=0,toFrame=duration))
phone_positions={'phone':(735,810,300,545),'phone-evidence':(735,810,300,545)}
for i,b in enumerate(beats):
    start=round(b['_start']*30); end=round(b['_end']*30)
    end=max(start+1,min(duration,end))
    sid=f"shot-{i+1:02d}"
    scene=b['scene']
    if b['layout'] in ('consult','cta'): scene='consult'
    if b['layout'] in ('evidence-items','timeline','attempts','gifts','cta-code'): scene='desk'
    if b['layout']=='child-plan': scene='kitchen'
    b['_renderScene']=scene
    phone_id='phone-evidence' if b['layout'] in ('evidence','evidence-items','confrontation','phone-promises','child-plan') else 'phone'
    bg_id=f'bg-{i+1:02d}'
    nodes.append(node(bg_id,'room.scene','background',0,0,1080,1920,1,{'sceneType':scene,'wall':'#f5ebdd'},fromFrame=start,toFrame=end))
    ids=['paper',bg_id]
    # Compose authored set pieces from a small reusable object library.
    for j,(asset,kind,(x,y,w,h),data) in enumerate(b.get('props',[])):
        if asset=='prop.phone':
            prior=phone_positions[phone_id]
            if i>0:
                for prop,old,new in zip(('x','y','width','height'),prior,(x,y,w,h)):
                    events.append({'type':'tween','targetId':phone_id,'property':prop,'startFrame':start,'endFrame':min(end,start+14),'from':old,'to':new,'easing':'ease-in-out'})
            events.append({'type':'data','targetId':phone_id,'startFrame':start,'key':'owner','value':data.get('owner','woman')})
            events.append({'type':'data','targetId':phone_id,'startFrame':start,'key':'contactName', 'value':data.get('contactName','情景演绎')})
            ids.append(phone_id)
            phone_positions[phone_id]=(x,y,w,h)
            continue
        oid=f'{sid}-object-{j+1}'
        z=12+j*2
        if kind=='text': z=45+j
        nodes.append(node(oid,asset,kind,x,y,w,h,z,data,fromFrame=start,toFrame=end))
        in_end=min(end,start+16)
        events.append({'type':'tween','targetId':oid,'property':'opacity','startFrame':start,'endFrame':in_end,'from':0,'to':1,'easing':'ease-out'})
        events.append({'type':'tween','targetId':oid,'property':'y','startFrame':start,'endFrame':in_end,'from':y+24,'to':y,'easing':'ease-out'})
        ids.append(oid)
    if b['layout'] in ('phone','phone-mystery','quote','evidence','confrontation','phone-promises'):
        if phone_id not in ids: ids.append(phone_id)
    # Person position and authored pose change with the semantic beat.
    for role,(pose,expression,x) in b['roles'].items():
        pose={'neutral':'date','gesture':'chat','arms-crossed':'defense','turning':'walk','surprised':'argument','thinking':'think','seated-thinking':'wait'}.get(pose,pose)
        y=465 if pose in ('seated-thinking',) else 400
        w=390 if b['camera'] in ('close-woman','close-man','phone-close') else 400
        h=1170 if w==390 else 1200
        previous=actor_positions[role]
        target=(x,y,w,h)
        if i==0:
            n=next(n for n in nodes if n['id']==role); n['transform'].update({'x':x,'y':y,'width':w,'height':h}); n['pose']=pose;n['expression']=expression
        else:
            for prop,old,new in zip(('x','y','width','height'),previous,target):
                events.append({'type':'tween','targetId':role,'property':prop,'startFrame':start,'endFrame':min(end,start+18),'from':old,'to':new,'easing':'ease-in-out'})
            old_pose=next((e['to'] for e in reversed(events) if e['type']=='pose' and e['targetId']==role),next(n['pose'] for n in nodes if n['id']==role))
            events.append({'type':'pose','targetId':role,'startFrame':start,'endFrame':min(end,start+8),'from':old_pose,'to':pose,'easing':'ease-in-out'})
            old_exp=next((e['to'] for e in reversed(events) if e['type']=='expression' and e['targetId']==role),next(n['expression'] for n in nodes if n['id']==role))
            events.append({'type':'expression','targetId':role,'startFrame':start,'endFrame':min(end,start+8),'from':old_exp,'to':expression,'easing':'ease-in-out'})
        actor_positions[role]=target; ids.append(role)
        if end-start>120:
            breath_start=min(end-61,start+42)
            events.append({'type':'tween','targetId':role,'property':'y','startFrame':breath_start,'endFrame':breath_start+28,'from':y,'to':y-7,'easing':'ease-in-out'})
            events.append({'type':'tween','targetId':role,'property':'y','startFrame':breath_start+28,'endFrame':breath_start+56,'from':y-7,'to':y,'easing':'ease-in-out'})
    # Let a handset carry one coherent, clearly dramatized conversation.
    if b['anchor']=='我求你别再纠缠我了':
        events += [
            {'type':'message','targetId':'phone','startFrame':start,'message':{'id':'v8-wife-1','from':'woman','text':'我求你别再纠缠我了','status':'sent'}},
            {'type':'status','targetId':'phone','startFrame':start,'value':'情景演绎 · 文案引述'},
        ]
    if b['anchor']=='第2个真相':
        events.append({'type':'message','targetId':'phone','startFrame':start,'message':{'id':'v8-wife-2','from':'woman','text':'我就是要跟你离','status':'sent'}})
    if b['anchor']=='这个时候不要找人去劝':
        events.append({'type':'status','targetId':'phone','startFrame':start,'value':'亲友劝说 · 没有作用'})
    if b['anchor']=='既然你都知道了，那我们就离婚吧':
        events.append({'type':'message','targetId':'phone-evidence','startFrame':start,'message':{'id':'v8-evidence-1','from':'woman','text':'既然你都知道了','status':'sent'}})
        events.append({'type':'message','targetId':'phone-evidence','startFrame':start+12,'message':{'id':'v8-evidence-2','from':'woman','text':'那我们就离婚吧','status':'sent'}})
    if b['anchor']=='什么我离婚不是因为别人':
        events.append({'type':'message','targetId':'phone-evidence','startFrame':start,'message':{'id':'v8-promises-1','from':'woman','text':'我离婚不是因为别人','status':'sent'}})
    # Note/title content is synthesized from the current claim, not copied from captions.
    camera_mode=b['camera']
    if camera_mode=='wide' or camera_mode=='split': cam={'x':0,'y':0,'width':1080,'height':1920}
    elif camera_mode=='detail': cam={'x':170,'y':360,'width':740,'height':1315}
    elif camera_mode=='phone-close': cam={'x':260,'y':460,'width':560,'height':996,'focusObjectId':phone_id}
    elif camera_mode=='close-woman': cam={'x':210,'y':220,'width':700,'height':1244}
    elif camera_mode=='close-man': cam={'x':170,'y':220,'width':700,'height':1244}
    else: cam={'x':110,'y':180,'width':860,'height':1530}
    if camera_mode not in ('phone-close','detail','close-woman','close-man'):
        label_id=f'{sid}-concept'
        nodes.append(node(label_id,'text.label','text',cam['x']+54,cam['y']+118,cam['width']-108,90,48,{'text':b['concept'],'fontSize':43 if camera_mode=='wide' else 39,'fill':'#684a39','fontWeight':700},fromFrame=start,toFrame=end))
        events.append({'type':'tween','targetId':label_id,'property':'opacity','startFrame':start,'endFrame':min(end,start+14),'from':0,'to':1,'easing':'ease-out'})
        ids.append(label_id)
    if end-start>150:
        zoom_start=end-75; zoom_end=end-1
        dw=cam['width']*.025; dh=cam['height']*.025
        for prop,source,target in [('width',cam['width'],cam['width']-dw),('height',cam['height'],cam['height']-dh),('x',cam['x'],cam['x']+dw/2),('y',cam['y'],cam['y']+dh/2)]:
            events.append({'type':'camera-tween','targetId':f'camera:{sid}','property':prop,'startFrame':zoom_start,'endFrame':zoom_end,'from':source,'to':target,'easing':'ease-in-out'})
    transition={'kind':'cut'}
    if i and i%7==0: transition={'kind':'push','durationFrames':18,'direction':['left','up','right'][i%3]}
    if i and phone_id in ids and phone_id in shots[-1]['objectIds']:
        transition={'kind':'shared-element','durationFrames':16,'objectId':phone_id}
    shots.append({'id':sid,'startFrame':start,'endFrame':end,'objectIds':list(dict.fromkeys(ids)),'camera':cam,'transitionIn':transition})

graph={'version':'8.0','fps':30,'width':1080,'height':1920,'durationFrames':duration,'nodes':nodes,'events':events,'shots':shots}
(ROOT/'production/current').mkdir(parents=True,exist_ok=True)
(ROOT/'output').mkdir(exist_ok=True)
(ROOT/'production/current/storyboard-v8.json').write_text(json.dumps([{'id':s['id'],'start':round(s['startFrame']/30,3),'end':round(s['endFrame']/30,3),'anchor':beats[i]['anchor'],'semanticClaim':beats[i]['concept'],'scene':beats[i]['_renderScene'],'layout':beats[i]['layout'],'camera':beats[i]['camera'],'roles':beats[i]['roles'],'props':beats[i]['props'],'objectIds':s['objectIds'],'transitionIn':s['transitionIn']} for i,s in enumerate(shots)],ensure_ascii=False,indent=2)+'\n')
(ROOT/'output/storyboard-v8.json').write_text((ROOT/'production/current/storyboard-v8.json').read_text())
(ROOT/'production/current/scenegraph-v8.json').write_text(json.dumps(graph,ensure_ascii=False,indent=2)+'\n')
(ROOT/'src/subtitles-v8.json').write_text(json.dumps(subs,ensure_ascii=False,indent=2)+'\n')
scene_counts={}; layout_counts={}; pose_counts={};
for b in beats:
    scene_counts[b['_renderScene']]=scene_counts.get(b['_renderScene'],0)+1;layout_counts[b['layout']]=layout_counts.get(b['layout'],0)+1
    for r,(p,_,_) in b['roles'].items():pose_counts[p]=pose_counts.get(p,0)+1
sem={'topic':'A wife has moved out and says she wants a divorce; the narration presents three claims, an illustrative case, five cautions, and a closing decision frame.','narrativeArc':['departure and resolve','three narrated claims','case illustration','five cautionary traps','calm and personal decision'],'roles':{'man':'husband in the illustrated case','woman':'wife in the illustrated case'},'contentCautions':['The claim about a third party is presented in the script as the narrator\'s inference; visuals label it as a hypothesis, not verified fact.','Chat bubbles are explicitly marked as dramatization and quote only lines present in the script.','The child is represented through school objects and family artifacts; no child is used as a persuasion prop.'],'beatCount':len(beats),'inputHashes':hashes,'timing':'fresh local Whisper word timing aligned to the complete canonical script; captions used only for sync'}
(ROOT/'output/semantic-analysis-v8.json').write_text(json.dumps(sem,ensure_ascii=False,indent=2)+'\n')
manifest={'inputHashes':hashes,'durationSeconds':meta['duration'],'durationFrames':duration,'fps':30,'width':1080,'height':1920,'shotCount':len(shots),'nodeCount':len(nodes),'eventCount':len(events),'scenes':scene_counts,'layouts':layout_counts,'poses':pose_counts,'phoneMessageEvents':sum(e['type']=='message' for e in events),'transitions':{k:sum(1 for s in shots if s.get('transitionIn',{}).get('kind')==k) for k in ('cut','push','shared-element')},'preflight':'passed','knownCharacterLimitations':['V8 role sheets provide authored illustrated poses, not a joint rig. Supported pose changes swap between authored transparent illustrations; they do not claim continuous limb articulation.','The current atlas has no dedicated hug artwork, and V8 graph validation rejects hug for these assets.','Phone props are composed as independent scene objects; no hand attachment is claimed for these pose sheets.']}
(ROOT/'output/quality-report-v8.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+'\n')
verification=read('output/input-verification-v8.json')
main_commit=subprocess.check_output(['git','rev-parse','HEAD^'],cwd=ROOT,text=True).strip()
verification['sourceCommit']=main_commit;verification['checkoutCommit']=subprocess.check_output(['git','rev-parse','HEAD'],cwd=ROOT,text=True).strip()
align=read('output/alignment-v8.json')['timingSources']
verification['alignment']={'method':'fresh local faster-whisper base word timestamps; character timing aligned to this script','normalizedScriptCharacters':len(canonical),'rawScriptCharacters':len(script),**align,'exactMatchRatio':round(align['exact']/len(canonical),4),'inputHashes':hashes,'cacheKey':meta['cacheKey']}
verification['comparedWithPreviousWorkspace']={'audioSha256':'b1aba7f5002c8a2299a829a2c3b36570a7144b3b09db8981fc94d5887351311d','scriptSha256':'b27d6fe3344b4fc68ed9b502a8b006c77a4c8184d2d50129c72d37427dd6a4db','audioDurationSeconds':155.376327,'result':'both input hashes differ; current GitHub audio duration is 364.120816 seconds'}
verification['semanticSummary']=sem
(ROOT/'output/input-verification-v8.json').write_text(json.dumps(verification,ensure_ascii=False,indent=2)+'\n')
print(json.dumps({'shots':len(shots),'nodes':len(nodes),'events':len(events),'durationFrames':duration,'scenes':scene_counts,'layouts':layout_counts,'preflight':'passed'},ensure_ascii=False))
