import json,subprocess,concurrent.futures,hashlib
from pathlib import Path
import numpy as np
from PIL import Image,ImageDraw
file='output/emotion-v4-full.mp4';meta=json.load(open('src/video-v4.json'));duration=meta['duration']
p=json.loads(subprocess.check_output(['ffprobe','-v','error','-show_streams','-show_format','-of','json',file]));v=next(s for s in p['streams'] if s['codec_type']=='video');a=next(s for s in p['streams'] if s['codec_type']=='audio')
assert(v['width'],v['height'],v['r_frame_rate'],v['codec_name'],v['pix_fmt'],v['sample_aspect_ratio'],v['display_aspect_ratio'])==(1080,1920,'30/1','h264','yuv420p','1:1','9:16')
assert int(v['nb_frames'])==meta['frames'] and abs(float(p['format']['duration'])-duration)<.034 and abs(float(a['duration'])-duration)<.025
# Ignore ordinary bottom-caption and footer regions in static-frame analysis.
raw=subprocess.check_output(['ffmpeg','-v','error','-i',file,'-vf','fps=1,scale=160:-1,crop=160:205:0:20,format=gray','-f','rawvideo','pipe:1']);images=np.frombuffer(raw,np.uint8).reshape((-1,205,160));diff=np.abs(np.diff(images.astype(np.float32),axis=0)).mean(axis=(1,2));run=0;runs=[]
for i,d in enumerate(diff):
 if d<.35:run+=1
 else:
  if run>=4:runs.append({'start':i-run,'end':i,'meanDifferenceThreshold':.35})
  run=0
if run>=4:runs.append({'start':len(diff)-run,'end':len(diff),'meanDifferenceThreshold':.35})
def pcm(path,t):return np.frombuffer(subprocess.check_output(['ffmpeg','-v','error','-ss',str(t),'-i',path,'-t','5','-ar','8000','-ac','1','-f','f32le','pipe:1']),dtype=np.float32)
audio=[]
for t in [1,duration/2,duration-8]:
 x,y=pcm('audio.mp3',t),pcm(file,t);n=min(len(x),len(y));x=x[:n];y=y[:n];best=(-1,0)
 for shift in range(-400,401):
  xx=x[max(0,shift):n+min(0,shift)];yy=y[max(0,-shift):n-max(0,shift)];c=float(np.dot(xx,yy)/(np.linalg.norm(xx)*np.linalg.norm(yy)))
  if c>best[0]:best=c,shift
 assert best[0]>.97,(t,best)
 audio.append({'at':t,'correlation':best[0],'offsetSamples8k':best[1]})
Path('work/v4-final-frames').mkdir(exist_ok=True)
def extract(i):
 t=duration*(i+.5)/24;path=f'work/v4-final-frames/{i:02}.jpg';subprocess.run(['ffmpeg','-v','error','-ss',str(t),'-i',file,'-frames:v','1','-vf','scale=270:-1','-y',path],check=True);return i,t,path
sheet=Image.new('RGB',(1620,2024),'#f4ebdd');draw=ImageDraw.Draw(sheet)
for i,t,path in sorted(concurrent.futures.ThreadPoolExecutor(3).map(extract,range(24))):
 im=Image.open(path).convert('RGB');assert np.asarray(im).std()>10;sheet.paste(im,(i%6*270,i//6*506));draw.text((i%6*270+7,i//6*506+484),f'{i+1:02} | {t:.2f}s',fill='#614638')
sheet.save('output/emotion-v4-contact.jpg',quality=94)
report={'mediaPassed':True,'video':{k:v[k] for k in ['width','height','sample_aspect_ratio','display_aspect_ratio','r_frame_rate','codec_name','pix_fmt','duration','nb_frames']},'audioDuration':a['duration'],'audioWindows':audio,'staticAnalysis':{'captionRegionExcluded':True,'fps':1,'pixelDifferenceMean':float(np.mean(diff)),'candidateLowChangeSpans':runs,'note':'Pixel motion is a screening heuristic; not proof of semantic value. Continuous playback review recorded separately.'},'inputHashes':meta['inputHashes'],'bytes':Path(file).stat().st_size,'sha256':hashlib.sha256(Path(file).read_bytes()).hexdigest()}
Path('output/media-validation-v4.json').write_text(json.dumps(report,ensure_ascii=False,indent=2));print(json.dumps(report,ensure_ascii=False,indent=2))
