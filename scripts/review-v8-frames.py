import json, subprocess
from pathlib import Path
from PIL import Image, ImageDraw
ROOT=Path(__file__).resolve().parents[1]
shots=json.loads((ROOT/'output/storyboard-v8.json').read_text())
indices=[0,5,9,15,20,28,33,39,45,50]
selected=[shots[i] for i in indices]
out_dir=ROOT/'reports/v8/production-review';out_dir.mkdir(parents=True,exist_ok=True)
cli=ROOT/'node_modules/@remotion/cli/remotion-cli.js'
ims=[]
for shot in selected:
    frame=min(10923,int(shot['start']*30+45))
    path=out_dir/f"frame-{frame:05d}.png"
    subprocess.run(['node',str(cli),'still','src/index-v8.ts','V8Visual',str(path),f'--frame={frame}','--browser-executable=/usr/bin/chromium'],cwd=ROOT,check=True)
    im=Image.open(path).convert('RGB').resize((270,480))
    ims.append((shot,im))
canvas=Image.new('RGB',(5*286,2*516),(39,31,26));d=ImageDraw.Draw(canvas)
for j,(shot,im) in enumerate(ims):
    x=8+(j%5)*286;y=28+(j//5)*516
    canvas.paste(im,(x,y));d.text((x+2,y-18),f"{shot['id']} {shot['start']:.1f}s {shot['scene']} / {shot['semanticClaim'][:12]}",fill=(255,246,232))
canvas.save(out_dir/'contact.jpg',quality=92)
print(out_dir/'contact.jpg')
