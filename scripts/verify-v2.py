import json,subprocess
from pathlib import Path
p=json.loads(subprocess.check_output(['ffprobe','-v','error','-show_streams','-show_format','-of','json','output/emotion-v2-full.mp4']))
v=next(s for s in p['streams'] if s['codec_type']=='video');a=next(s for s in p['streams'] if s['codec_type']=='audio')
assert v['width']==1080 and v['height']==1920 and v['r_frame_rate']=='30/1' and v['codec_name']=='h264' and v['pix_fmt']=='yuv420p'
assert abs(float(a['duration'])-286.72)<.04 and abs(float(p['format']['duration'])-286.72)<1/30+.002
s=json.load(open('src/subtitles-v2.json'));assert s[-1]['text']=='很愿意为你答疑解惑' and s[-1]['end']>286
b=json.load(open('src/storyboard-v2.json'));assert b[0]['start']==0 and b[-1]['end']==286.72
for x,y in zip(b,b[1:]):assert abs(x['end']-y['start'])<.001
report={'passed':True,'video':{k:v[k] for k in ['width','height','codec_name','pix_fmt','r_frame_rate','duration','nb_frames']},'audioDuration':a['duration'],'containerDuration':p['format']['duration'],'subtitles':len(s),'shots':len(b),'bytes':Path('output/emotion-v2-full.mp4').stat().st_size,'manualListeningVerified':False}
Path('docs/validation-v2.json').write_text(json.dumps(report,indent=2));print(report)
