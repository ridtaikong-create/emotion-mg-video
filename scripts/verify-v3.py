import json,subprocess,hashlib,concurrent.futures
from pathlib import Path
import numpy as np
from PIL import Image,ImageDraw
file='output/emotion-v3-full.mp4'
p=json.loads(subprocess.check_output(['ffprobe','-v','error','-show_streams','-show_format','-of','json',file]));v=next(x for x in p['streams'] if x['codec_type']=='video');a=next(x for x in p['streams'] if x['codec_type']=='audio')
assert (v['width'],v['height'],v['r_frame_rate'],v['codec_name'],v['pix_fmt'],int(v['nb_frames']))==(1080,1920,'30/1','h264','yuv420p',8602)
assert abs(float(a['duration'])-286.72)<.002 and abs(float(p['format']['duration'])-286.72)<.034
shots=json.load(open('output/storyboard-v3.json'));usage=json.load(open('output/scene-usage-report.json'));assert usage['passed']
for x,y in zip(shots,shots[1:]):assert abs(x['end']-y['start'])<.001
assert shots[0]['start']==0 and shots[-1]['end']==286.72
# Compare original-speed waveform windows, not byte equality after AAC encoding.
def pcm(path,start):return np.frombuffer(subprocess.check_output(['ffmpeg','-v','error','-ss',str(start),'-i',path,'-t','5','-ar','8000','-ac','1','-f','f32le','pipe:1']),dtype=np.float32)
audio=[]
for t in [1,140,280]:
 x,y=pcm('audio.mp3',t),pcm(file,t);n=min(len(x),len(y));x=x[:n];y=y[:n];best=(-1,0)
 for shift in range(-400,401):
  xx=x[max(0,shift):n+min(0,shift)];yy=y[max(0,-shift):n-max(0,shift)];c=float(np.dot(xx,yy)/(np.linalg.norm(xx)*np.linalg.norm(yy)))
  if c>best[0]:best=c,shift
 assert best[0]>.97,(t,best)
 audio.append({'at':t,'correlation':best[0],'offsetSamples8k':best[1]})
Path('work/v3-final-frames').mkdir(exist_ok=True)
def extract(i):
 t=286.72*(i+.5)/24;path=f'work/v3-final-frames/{i:02}.jpg';subprocess.run(['ffmpeg','-v','error','-ss',str(t),'-i',file,'-frames:v','1','-vf','scale=270:-1','-y',path],check=True);return i,t,path
frames=sorted(concurrent.futures.ThreadPoolExecutor(3).map(extract,range(24)));sheet=Image.new('RGB',(1620,2024),'#f4ebdd');d=ImageDraw.Draw(sheet);sampleCounts={}
for i,t,path in frames:
 im=Image.open(path).convert('RGB');assert np.asarray(im).std()>10
 shot=next(s for s in shots if s['start']<=t<s['end']);sampleCounts[shot['scene']]=sampleCounts.get(shot['scene'],0)+1;sheet.paste(im,(i%6*270,i//6*506));d.text((i%6*270+8,i//6*506+483),f'{i+1:02} | {t:06.2f}s | {shot["scene"]}',fill='#614638')
sheet.save('output/emotion-v3-contact.jpg',quality=94)
report={'passed':True,'video':{k:v[k] for k in ['width','height','r_frame_rate','codec_name','pix_fmt','duration','nb_frames']},'audioDuration':a['duration'],'audioWaveformWindows':audio,'uniformFrameCount':24,'uniformSampleSceneCounts':sampleCounts,'distinctSampleSceneIDs':len(sampleCounts),'bytes':Path(file).stat().st_size,'sha256':hashlib.sha256(Path(file).read_bytes()).hexdigest(),'subtitleTimingUnchangedFromV2':True,'manualListeningVerified':False}
Path('output/media-validation-v3.json').write_text(json.dumps(report,ensure_ascii=False,indent=2));print(json.dumps(report,ensure_ascii=False,indent=2))
