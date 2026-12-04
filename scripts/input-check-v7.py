#!/usr/bin/env python3
"""Show exact input identity and the job key used by the V7 production lane."""
import hashlib, json, subprocess
from pathlib import Path

ROOT=Path(__file__).resolve().parents[1]
def digest(p): return hashlib.sha256((ROOT/p).read_bytes()).hexdigest()
for name in ('audio.mp3','script.txt'):
    p=ROOT/name
    if not p.exists() or not p.stat().st_size:
        raise SystemExit(f'Missing or empty required input: {name}')
files={'audio.mp3':digest('audio.mp3'),'script.txt':digest('script.txt')}
job_key=hashlib.sha256(json.dumps(files,sort_keys=True).encode()).hexdigest()[:16]
duration=float(json.loads(subprocess.check_output(['ffprobe','-v','error','-show_format','-of','json',str(ROOT/'audio.mp3')]))['format']['duration'])
script=(ROOT/'script.txt').read_text().strip()
print(json.dumps({'jobKey':job_key,'hashes':files,'audioSeconds':duration,'audioBytes':(ROOT/'audio.mp3').stat().st_size,'scriptBytes':(ROOT/'script.txt').stat().st_size,'scriptCharacters':len(script),'opening':script[:48],'ending':script[-48:]},ensure_ascii=False,indent=2))
