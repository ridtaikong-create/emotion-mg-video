import copy, hashlib, json, re
from pathlib import Path
import subprocess, sys

ROOT = Path(__file__).resolve().parents[1]
ASSET_ZIP = ROOT / 'work/assets/open-peeps-cache/open-peeps.zip'
ASSET_BASE = ROOT / 'work/assets/open-peeps-cache/Flat Assets/Templates/Bust'
ASSET_OUT = ROOT / 'public/assets/open-peeps'
OUT = ROOT / 'output'

def sha(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()

audio_hash = sha(ROOT / 'audio.mp3')
script_hash = sha(ROOT / 'script.txt')
meta = json.loads((ROOT / 'src/video-v4.json').read_text())
if meta['inputHashes'] != {'audio.mp3': audio_hash, 'script.txt': script_hash}:
    # New inputs trigger a fresh local Whisper alignment and semantic storyboard.
    subprocess.run([str(ROOT/'work/venv/bin/python'),str(ROOT/'scripts/prepare-v4.py')],cwd=ROOT,check=True)
    subprocess.run([sys.executable,str(ROOT/'scripts/direct-v4.py')],cwd=ROOT,check=True)
    meta = json.loads((ROOT / 'src/video-v4.json').read_text())
assert meta['inputHashes'] == {'audio.mp3': audio_hash, 'script.txt': script_hash}, 'V4 alignment/storyboard is stale for current inputs'

# The selected illustrations are pre-made Open Peeps bust assets, not newly drawn characters.
selected = [
    {'id':'openpeeps-woman-11','source':'Flat Assets/Templates/Bust/peep-11.svg','path':'woman-11.svg','tags':['woman','chat','listen','relationship','portrait'],'role':'woman','palette':{'#000000':'#614638','#FFFFFF':'#f4ebdd'}},
    {'id':'openpeeps-man-4','source':'Flat Assets/Templates/Bust/peep-4.svg','path':'man-4.svg','tags':['man','chat','listen','relationship','portrait'],'role':'man','palette':{'#000000':'#614638','#FFFFFF':'#f4ebdd'}},
]
ASSET_OUT.mkdir(parents=True, exist_ok=True)
for asset in selected:
    source_file = ASSET_BASE / Path(asset['source']).name
    if not source_file.exists():
        # Clean checkout: use the already cached, previously recolored CC0 SVG.
        source_file = ASSET_OUT / asset['path']
    svg = source_file.read_text()
    for old, new in asset['palette'].items():
        svg = svg.replace(old, new)
    (ASSET_OUT / asset['path']).write_text(svg)
    asset['sha256'] = sha(ASSET_OUT / asset['path'])

scenes = json.loads((ROOT / 'src/storyboard-v4.json').read_text())
subs = json.loads((ROOT / 'src/subtitles-v4.json').read_text())
# Derive every visual association from the current semantic scene, not fixed beat numbers.
interactive = {'phonefeed','unreplied','waiting'}
for shot in scenes:
    scene_tags = {'phonefeed':['手机','聊天','对话'],'unreplied':['消息','未回复','等待'],'waiting':['等待','手机','消息']}.get(shot['scene'], [])
    shot['assetSelections'] = {
        'illustrationSet':'open-peeps',
        'semanticTags': sorted(set(scene_tags + re.findall(r'聊天|消息|手机|等待|回复|联系|对话|交流|沟通', shot['semantic']))),
        'roles': {'left':'openpeeps-woman-11','right':'openpeeps-man-4'} if shot['scene'] in interactive else {},
        'source':'Open Peeps CC0'
    }

v5 = copy.deepcopy(meta)
v5['assetManifest'] = 'src/assets-v5.json'
v5['pipeline'] = 'V3/V4 semantic storyboard and within-scene timeline; Open Peeps prebuilt portrait assets in conversational phone scenes'
for name, data in [('video-v5.json', v5), ('storyboard-v5.json', scenes), ('subtitles-v5.json', subs)]:
    (ROOT/'src'/name).write_text(json.dumps(data,ensure_ascii=False,indent=2))
for name, data in [('storyboard-v5.json', scenes), ('scene-usage-v5.json', {
    'inputHashes':meta['inputHashes'],'duration':meta['duration'],'shots':len(scenes),
    'sceneSeconds':{name:round(sum(s['end']-s['start'] for s in scenes if s['scene']==name),3) for name in sorted({s['scene'] for s in scenes})},'sourceScenesReusedFromV4':True,'staleInputRejected':True,
    'assetStrategy':'Official Open Peeps prebuilt CC0 SVG bust assets; two consistent warm-recolored profiles used as message participants in semantically matched phone conversations.',
    'externalAssets':selected,'notes':['V3/V4 scene and subtitle alignment reused only after exact current audio and script SHA-256 equality checks.','New asset overlays are limited to phone/chat scenes; unchanged scenes reuse verified V4 animation renders.']
})]:
    (OUT/name).write_text(json.dumps(data,ensure_ascii=False,indent=2))
usage={a['id']:{'file':'public/assets/open-peeps/'+a['path'],'sceneCount':sum(bool(s['assetSelections']['roles']) for s in scenes),'tags':a['tags'],'license':'CC0 1.0'} for a in selected}
usage['sourceInputHashes']=meta['inputHashes']
(OUT/'asset-usage-v5.json').write_text(json.dumps(usage,ensure_ascii=False,indent=2))
(ROOT/'src/assets-v5.json').write_text(json.dumps({'source':'https://openpeeps.com/','creator':'Pablo Stanley','license':'CC0 1.0','licenseUrl':'https://creativecommons.org/publicdomain/zero/1.0/','downloadPage':'https://pablostanley.gumroad.com/l/openpeeps','retrievedVia':'official Open Peeps download link','cachedArchiveSha256':sha(ASSET_ZIP) if ASSET_ZIP.exists() else None,'assets':selected},ensure_ascii=False,indent=2))
print(json.dumps({'duration':meta['duration'],'shots':len(scenes),'sourceHashes':meta['inputHashes'],'assets':usage},ensure_ascii=False,indent=2))
