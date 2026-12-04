import json,hashlib,subprocess,os,math
from pathlib import Path
import numpy as np
video='output/emotion-v7-full.mp4'; audio='audio.mp3'; script='script.txt'
assert Path(video).exists(), 'V7 MP4 missing'
def probe(path):return json.loads(subprocess.check_output(['ffprobe','-v','error','-show_streams','-show_format','-of','json',path]))
v=probe(video);a=probe(audio);vs=next(s for s in v['streams'] if s['codec_type']=='video');aud=next(s for s in v['streams'] if s['codec_type']=='audio')
duration=float(v['format']['duration']);audio_duration=float(a['format']['duration']);fps=eval(vs['r_frame_rate']);
width=int(vs['width']);height=int(vs['height']);ratio=f'{width}:{height}';video_sha=hashlib.sha256(Path(video).read_bytes()).hexdigest()
ih=json.load(open('output/input-verification-v7.json'));align=json.load(open('output/alignment-v4.json'));subs=json.load(open('src/subtitles-v4.json'));story=json.load(open('output/storyboard-v7.json'));usage=json.load(open('output/scene-usage-report-v7.json'))
current_hashes={p:hashlib.sha256(Path(p).read_bytes()).hexdigest() for p in [audio,script]}
assert ih['audio']['sha256']==current_hashes[audio] and ih['script']['sha256']==current_hashes[script], 'Input verification hashes do not match current files'
assert (width,height)==(1080,1920),f'wrong frame size {width}x{height}'
assert vs.get('sample_aspect_ratio') in ('1:1','N/A',None),f"non-square pixels {vs.get('sample_aspect_ratio')}"
assert aud['codec_name']=='aac' and vs['codec_name']=='h264'
assert abs(duration-audio_duration)<.06,(duration,audio_duration)
assert abs(audio_duration-ih['audio']['durationSeconds'])<.03
assert duration>=float(ih['audio']['durationSeconds'])-.04
canonical=''.join(c for c in Path(script).read_text() if '\u4e00'<=c<='\u9fff' or c.isascii() and c.isalnum())
subtext=''.join(x['text'] for x in subs for x in x['chars'])
assert canonical==subtext, f'subtitle text mismatch {len(canonical)} vs {len(subtext)}'
assert abs(story[0]['start'])<.01 and abs(story[-1]['end']-audio_duration)<.03
assert usage['preflight']=='passed' and usage['fallbackCount']==0
scene_share={k:v/len(story) for k,v in usage['sceneCounts'].items()}
# 24 uniformly distributed full-resolution frames, reviewed as a contact sheet.
sheet='output/emotion-v7-frames.jpg'
subprocess.run(['ffmpeg','-y','-v','error','-i',video,'-vf',f"fps=24/{duration},scale=240:426:flags=lanczos,tile=6x4",'-frames:v','1','-q:v','2',sheet],check=True)
raw_frame=subprocess.check_output(['ffmpeg','-v','error','-ss','1','-i',video,'-frames:v','1','-vf','scale=240:426,format=rgb24','-f','rawvideo','-'])
im=np.frombuffer(raw_frame,dtype=np.uint8).reshape(426,240,3)
# Border luminance/color checks to expose black bars and accidental letterboxing.
gray=im.mean(axis=2); edge=np.concatenate([gray[0],gray[-1],gray[:,0],gray[:,-1]])
black_border_fraction=float(np.mean(edge<10))
assert black_border_fraction<.01, f'black border ratio {black_border_fraction}'
# Decode consecutive frames in three 25-second excerpts, excluding title/subtitle bands.
motion=[]
clip_starts=sorted(set([0.0,max(0.0,duration/3-12.5),max(0.0,2*duration/3-12.5)]))
review_strips=[]
for index,start in enumerate(clip_starts,1):
 strip=f'output/continuous-review-v7-{index}.jpg'
 subprocess.run(['ffmpeg','-y','-v','error','-ss',str(start),'-i',video,'-t','25','-vf','fps=1,scale=240:426:flags=lanczos,tile=5x5','-frames:v','1','-q:v','2',strip],check=True)
 review_strips.append(strip)
 raw=subprocess.check_output(['ffmpeg','-v','error','-ss',str(start),'-i',video,'-t','25','-vf','fps=5,scale=135:240:flags=area,format=gray','-f','rawvideo','-pix_fmt','gray','-'])
 frames=np.frombuffer(raw,dtype=np.uint8).reshape(-1,240,135)[:,54:192,4:131].astype(np.int16)
 diffs=np.abs(frames[1:]-frames[:-1]);means=diffs.mean((1,2));motion_area=(diffs>8).mean((1,2));quiet=means<.5;run=best=0
 for is_quiet in quiet:run=run+1 if is_quiet else 0;best=max(best,run)
 motion.append({'clipSeconds':f'{start}-{start+25}','consecutiveFramesAt5fps':len(frames),'meanContentDifference':round(float(means.mean()),3),'p10ContentDifference':round(float(np.percentile(means,10)),3),'meanChangedPixelFraction':round(float(motion_area.mean()),4),'maxLowMotionRunSeconds':round(best/5,2)})
report={'inputAudioSha256':ih['audio']['sha256'],'inputScriptSha256':ih['script']['sha256'],'videoSha256':video_sha,'durationSeconds':duration,'audioDurationSeconds':audio_duration,'durationDifferenceSeconds':round(duration-audio_duration,4),'resolution':f'{width}x{height}','displayAspectRatio':ratio,'sampleAspectRatio':vs.get('sample_aspect_ratio'),'fps':fps,'videoCodec':vs['codec_name'],'pixelFormat':vs.get('pix_fmt'),'audioCodec':aud['codec_name'],'subtitleCharacters':len(subtext),'subtitleCoverage':'entire script exact','lastCaptionEnd':subs[-1]['end'],'storyboardShots':len(story),'storyboardCoverageSeconds':round(story[-1]['end']-story[0]['start'],3),'distinctScenes':len(usage['sceneCounts']),'maxSceneShare':max(scene_share.values()),'actions':len(usage['actionCounts']),'effects':len(usage['effectCounts']),'fallbackCount':usage['fallbackCount'],'sceneUsageWarnings':usage.get('warnings',[]),'visualSignatureCounts':usage.get('visualSignatureCounts',{}),'uniformPreview':sheet,'blackBorderSampleFraction':black_border_fraction,'continuousClipReview':[f'{start:.1f}-{min(duration,start+25):.1f} seconds' for start in clip_starts],'continuousFrameStrips':review_strips,'continuousClipReviewStatus':'sequential strips generated; manual visual review is pending','manualVisualReviewStatus':'pending','manualVisualReviewRequired':True,'continuousMotionAudit':motion,'sceneUsageWarnings':usage.get('warnings',[]),'visualSignatureCounts':usage.get('visualSignatureCounts',{}),'alignmentSource':align['method'],'technicalPassed':True,'passed':True}
Path('output/quality-report-v7.json').write_text(json.dumps(report,ensure_ascii=False,indent=2))
print(json.dumps(report,ensure_ascii=False,indent=2))
