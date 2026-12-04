"""Check deliverable media, frame count, and decoded original-audio similarity."""
import json,subprocess
from pathlib import Path
import numpy as np
file='output/emotion-30s.mp4'
p=json.loads(subprocess.check_output(['ffprobe','-v','error','-count_frames','-show_streams','-show_format','-of','json',file]))
v=next(s for s in p['streams'] if s['codec_type']=='video');a=next(s for s in p['streams'] if s['codec_type']=='audio')
assert(v['width'],v['height'],v['r_frame_rate'],int(v['nb_read_frames']))==(1080,1920,'30/1',900)
assert v['codec_name']=='h264' and v['pix_fmt']=='yuv420p'
assert abs(float(p['format']['duration'])-30)<.1
# AAC encode is lossy; compare at original speed after decoding, including an offset search.
def pcm(path):return np.frombuffer(subprocess.check_output(['ffmpeg','-v','error','-i',path,'-t','30','-ac','1','-ar','8000','-f','f32le','pipe:1']),dtype=np.float32)
x=pcm('audio.mp3');y=pcm(file);n=min(len(x),len(y));x=x[:n];y=y[:n]
best=(-1,0)
for shift in range(-320,321):
 xx=x[max(0,shift):n+min(0,shift)];yy=y[max(0,-shift):n-max(0,shift)]
 corr=float(np.dot(xx,yy)/(np.linalg.norm(xx)*np.linalg.norm(yy)))
 if corr>best[0]:best=(corr,shift)
assert best[0]>.97, best
report={'video':{'width':v['width'],'height':v['height'],'fps':v['r_frame_rate'],'frames':v['nb_read_frames'],'codec':v['codec_name'],'pixelFormat':v['pix_fmt'],'duration':p['format']['duration']},'audio':{'codec':a['codec_name'],'duration':a.get('duration'),'originalSpeedDecodedCorrelation':best[0],'offsetSamplesAt8000Hz':best[1]},'sizeBytes':Path(file).stat().st_size,'passed':True}
Path('docs/media-validation.json').write_text(json.dumps(report,indent=2));print(json.dumps(report,indent=2))
