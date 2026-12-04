import xml.etree.ElementTree as ET,json
from pathlib import Path
r=ET.parse('public/assets/couple.svg').getroot()
colors={'#6c63ff':'#b97891','#9e616a':'#d9ac91','#ffb6b6':'#f2cdb9','#2f2e41':'#292b40'}
rows=[]
for i,e in enumerate(r):
 a=dict(e.attrib)
 if i in [26,33,50]: a['fill']='#586e88'
 elif a.get('fill') in colors:a['fill']=colors[a['fill']]
 a.pop('style',None)
 rows.append({'tag':e.tag.split('}')[-1],'attrs':a})
Path('src/character-paths.json').write_text(json.dumps(rows,ensure_ascii=False))
# Original authored vector animation. No externally sourced Lottie of unclear provenance.
heart={'v':'5.12.2','fr':30,'ip':0,'op':60,'w':200,'h':200,'nm':'Connection pulse','ddd':0,'assets':[], 'layers':[{'ddd':0,'ind':1,'ty':4,'nm':'heart','sr':1,'ks':{'o':{'a':1,'k':[{'t':0,'s':[15],'e':[85]},{'t':20,'s':[85],'e':[15]},{'t':60,'s':[15]}]},'r':{'a':0,'k':0},'p':{'a':0,'k':[100,100,0]},'a':{'a':0,'k':[0,0,0]},'s':{'a':1,'k':[{'t':0,'s':[80,80,100],'e':[110,110,100]},{'t':30,'s':[110,110,100],'e':[80,80,100]},{'t':60,'s':[80,80,100]}]}},'ao':0,'shapes':[{'ty':'sh','ks':{'a':0,'k':{'i':[[0,0],[0,-25],[-25,0],[0,0],[0,-25],[25,0]],'o':[[0,0],[0,25],[25,0],[0,0],[0,25],[-25,0]],'v':[[0,35],[-45,-5],[-24,-33],[0,-17],[24,-33],[45,-5]],'c':True}}},{'ty':'fl','c':{'a':0,'k':[0.91,0.46,0.54,1]},'o':{'a':0,'k':100},'r':1}],'ip':0,'op':60,'st':0,'bm':0}]}
# Use a static valid Lottie shape; Scene drives the deterministic heart pulse.
layer=heart['layers'][0]
layer['ks']['o']={'a':0,'k':75}
layer['ks']['s']={'a':0,'k':[100,100,100]}
layer['shapes']=[{'ty':'gr','nm':'Heart shape','it':layer['shapes']+[{'ty':'tr','p':{'a':0,'k':[0,0]},'a':{'a':0,'k':[0,0]},'s':{'a':0,'k':[100,100]},'r':{'a':0,'k':0},'o':{'a':0,'k':100},'sk':{'a':0,'k':0},'sa':{'a':0,'k':0}}]}]
Path('src/connection-heart.json').write_text(json.dumps(heart))
Path('public/assets/connection-heart.json').write_text(json.dumps(heart))
