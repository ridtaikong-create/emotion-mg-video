#!/usr/bin/env python3
"""Technical and rendered-frame checks for the V8 object-level engine fixture."""
import json, subprocess, sys
from pathlib import Path
from PIL import Image, ImageOps, ImageDraw

ROOT = Path(__file__).resolve().parents[1]
VIDEO = ROOT / 'output/v8-renderer-test.mp4'
REPORT = ROOT / 'reports/v8/renderer-test.json'
CONTACT = ROOT / 'reports/v8/v8-renderer-test-contact.jpg'
SAMPLES = [0, 40, 60, 88, 120, 138, 160, 190]

def run(args):
    return subprocess.run(args, check=True, capture_output=True, text=True)

def dhash(image):
    image = image.convert('L').resize((9, 8))
    px = list(image.getdata())
    bits = 0
    for y in range(8):
        for x in range(8):
            bits = (bits << 1) | int(px[y * 9 + x] > px[y * 9 + x + 1])
    return bits

if not VIDEO.exists():
    raise SystemExit('Missing output/v8-renderer-test.mp4; run npm run render:v8-test first')
REPORT.parent.mkdir(parents=True, exist_ok=True)
meta = json.loads(run(['ffprobe', '-v', 'error', '-show_streams', '-show_format', '-of', 'json', str(VIDEO)]).stdout)
v = next(s for s in meta['streams'] if s['codec_type'] == 'video')
seconds = float(meta['format']['duration'])
if (v['width'], v['height'], v['r_frame_rate'], v['codec_name']) != (1080, 1920, '30/1', 'h264'):
    raise SystemExit(f'Unexpected rendered format: {v}')
if abs(seconds - 7.0) > .1:
    raise SystemExit(f'Unexpected fixture duration: {seconds}')

tiles, hashes = [], {}
for frame in SAMPLES:
    out = ROOT / 'reports/v8' / f'frame-{frame:03}.jpg'
    run(['ffmpeg', '-hide_banner', '-loglevel', 'error', '-i', str(VIDEO), '-vf', f"select='eq(n,{frame})',scale=270:480", '-vsync', '0', '-frames:v', '1', '-y', str(out)])
    im = Image.open(out).convert('RGB')
    hashes[str(frame)] = f'{dhash(im):016x}'
    tiles.append((frame, im.copy()))

canvas = Image.new('RGB', (4 * 270 + 5 * 8, 2 * 480 + 3 * 30), '#201b18')
draw = ImageDraw.Draw(canvas)
for i, (frame, im) in enumerate(tiles):
    x, y = 8 + (i % 4) * 278, 24 + (i // 4) * 510
    canvas.paste(im, (x, y))
    draw.text((x + 5, y - 17), f'frame {frame} / {frame/30:.2f}s', fill='#fff8eb')
canvas.save(CONTACT, quality=90)

def distance(a, b): return (int(a, 16) ^ int(b, 16)).bit_count()
distinct = len(set(hashes.values()))
wide_close = distance(hashes['40'], hashes['60'])
motion = distance(hashes['138'], hashes['160'])
if distinct < 5 or wide_close < 8 or motion < 4:
    raise SystemExit(f'Visual fixture did not show enough rendered change: distinct={distinct}, wide/close={wide_close}, motion={motion}')

report = {
  'engine': 'V8 object-level SceneGraph', 'fixtureFrames': SAMPLES, 'width': v['width'], 'height': v['height'],
  'fps': v['r_frame_rate'], 'videoCodec': v['codec_name'], 'durationSeconds': seconds,
  'distinctSampleDHashes': distinct, 'wideToPhoneCloseHamming': wide_close,
  'poseChangeHamming': motion, 'frameDHashes': hashes,
  'visualChecklist': {
    'sameRoomDifferentCameraCrop': 'rendered; wide frame 40 vs phone close frame 60 differs',
    'phoneHandAttachmentAndMessages': 'see rendered phone close crop and frame-strip; same phone node carries appended messages',
    'phoneDetachedAndReturnedToTable': 'timeline fixture assertions plus frames 120/138',
    'seatAnchorsAndZOrder': 'rendered wide frame 0; characters use furniture seat anchors',
    'sharedObjectTransition': 'rendered frames 40-60 and 88-120; same phone object ID spans adjacent shots',
    'differentDirectorLayouts': 'wide, phone macro crop, return wide, portrait crop; rendered frames 0-190',
  },
  'contactSheet': 'reports/v8/v8-renderer-test-contact.jpg',
  'limitations': ['2D cutout rig; no true 3D/back/profile view.', 'The fixture validates reusable engine behavior, not finished story direction.'],
}
REPORT.write_text(json.dumps(report, ensure_ascii=False, indent=2) + '\n')
print(json.dumps({'status':'passed','durationSeconds':seconds,'distinctSampleDHashes':distinct,'wideToPhoneCloseHamming':wide_close,'poseChangeHamming':motion,'contactSheet':str(CONTACT.relative_to(ROOT))}, ensure_ascii=False))
