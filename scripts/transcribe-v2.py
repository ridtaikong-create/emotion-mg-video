import os,json,subprocess
from pathlib import Path
os.environ['HF_HOME']=str(Path('work/cache').resolve());os.environ['HF_HUB_DISABLE_XET']='1'
from faster_whisper import WhisperModel
m=WhisperModel('base',device='cpu',compute_type='int8',download_root='work/models',cpu_threads=4)
rows=[]
for offset in range(0,290,10):
 file=f'work/chunk-{offset}.wav'
 subprocess.run(['ffmpeg','-y','-hide_banner','-loglevel','error','-ss',str(offset),'-i','audio.mp3','-t','12','-ar','16000','-ac','1',file],check=True)
 segments,info=m.transcribe(file,language='zh',word_timestamps=True,beam_size=5,condition_on_previous_text=False,vad_filter=False,initial_prompt='简体中文。巴纳姆效应，情感关系。')
 for s in segments:
  row={'start':float(s.start+offset),'end':float(s.end+offset),'text':s.text,'words':[{'start':float(w.start+offset),'end':float(w.end+offset),'word':w.word,'probability':float(w.probability)} for w in s.words if (offset==0 or (w.start+w.end)/2>=1) and (offset==280 or (w.start+w.end)/2<11)]};rows.append(row);print(row['start'],row['end'],row['text'],flush=True)
Path('work/transcript-v2.json').write_text(json.dumps(rows,ensure_ascii=False,indent=2))
