import json, subprocess, hashlib
from pathlib import Path
from PIL import Image, ImageDraw
import numpy as np
file='output/emotion-v5-full.mp4';meta=json.load(open('src/video-v5.json'))
p=json.loads(subprocess.check_output(['ffprobe','-v','error','-show_streams','-show_format','-of','json',file]));v=next(s for s in p['streams'] if s['codec_type']=='video');a=next(s for s in p['streams'] if s['codec_type']=='audio')
assert (v['width'],v['height'],v['r_frame_rate'],v['codec_name'],v['pix_fmt'],v['sample_aspect_ratio'],v['display_aspect_ratio'])==(1080,1920,'30/1','h264','yuv420p','1:1','9:16')
assert int(v['nb_frames'])==meta['frames'] and abs(float(p['format']['duration'])-meta['duration'])<.034 and abs(float(a['duration'])-meta['duration'])<.025
for key,expected in meta['inputHashes'].items():assert hashlib.sha256(Path(key).read_bytes()).hexdigest()==expected,(key,'stale input')
def pcm(path,t):return np.frombuffer(subprocess.check_output(['ffmpeg','-v','error','-ss',str(t),'-i',path,'-t','5','-ar','8000','-ac','1','-f','f32le','pipe:1']),dtype=np.float32)
audio=[]
for t in [1,meta['duration']/2,meta['duration']-8]:
 x,y=pcm('audio.mp3',t),pcm(file,t);n=min(len(x),len(y));x=x[:n];y=y[:n];best=(-1,0)
 for shift in range(-400,401):
  xx=x[max(0,shift):n+min(0,shift)];yy=y[max(0,-shift):n-max(0,shift)];c=float(np.dot(xx,yy)/(np.linalg.norm(xx)*np.linalg.norm(yy)))
  if c>best[0]:best=c,shift
 assert best[0]>.97,(t,best)
 audio.append({'at':t,'correlation':best[0],'offsetSamples8k':best[1]})
thumbs=[]
for i in range(24):
 t=meta['duration']*(i+.5)/24;raw=subprocess.check_output(['ffmpeg','-v','error','-ss',str(t),'-i',file,'-frames:v','1','-vf','scale=270:-1','-f','image2pipe','-vcodec','mjpeg','pipe:1']);thumbs.append((t,Image.open(__import__('io').BytesIO(raw)).convert('RGB')))
sheet=Image.new('RGB',(1620,2024),'#f4ebdd');draw=ImageDraw.Draw(sheet)
for i,(t,im) in enumerate(thumbs):
 sheet.paste(im,(i%6*270,i//6*506));draw.text((i%6*270+7,i//6*506+484),f'{i+1:02} | {t:.2f}s',fill='#614638')
sheet.save('output/emotion-v5-contact.jpg',quality=94)
report={'mediaPassed':True,'video':{k:v[k] for k in ['width','height','sample_aspect_ratio','display_aspect_ratio','r_frame_rate','codec_name','pix_fmt','duration','nb_frames']},'audioDuration':a['duration'],'audioWindows':audio,'inputHashes':meta['inputHashes'],'bytes':Path(file).stat().st_size,'sha256':hashlib.sha256(Path(file).read_bytes()).hexdigest(),'contactSheet':'output/emotion-v5-contact.jpg','segmentRecords':json.load(open('output/render-v5-manifest.json'))['records']}
Path('output/media-validation-v5.json').write_text(json.dumps(report,ensure_ascii=False,indent=2));print(json.dumps(report,ensure_ascii=False,indent=2))
