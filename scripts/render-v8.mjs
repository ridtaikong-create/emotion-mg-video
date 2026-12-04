import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import crypto from 'node:crypto';

const root = process.cwd();
const graph = JSON.parse(fs.readFileSync('production/current/scenegraph-v8.json', 'utf8'));
const inputs = JSON.parse(fs.readFileSync('output/input-verification-v8.json', 'utf8'));
const duration = inputs.files['audio.mp3'].durationSeconds;
const audioHash = crypto.createHash('sha256').update(fs.readFileSync('audio.mp3')).digest('hex');
const scriptHash = crypto.createHash('sha256').update(fs.readFileSync('script.txt')).digest('hex');
if (audioHash !== inputs.files['audio.mp3'].sha256 || scriptHash !== inputs.files['script.txt'].sha256) throw new Error('Input hash changed after direction; refusing stale render.');
if (graph.durationFrames !== Math.ceil(duration * graph.fps)) throw new Error('Scene graph duration does not match the current audio.');

fs.mkdirSync('public', { recursive: true });
fs.copyFileSync('audio.mp3', 'public/audio.mp3');
const out = 'output';
const segmentDir = path.join(out, 'v8-segments');
fs.mkdirSync(segmentDir, { recursive: true });
const cli = path.join(root, 'node_modules/@remotion/cli/remotion-cli.js');
const segmentFrames = 900; // 30 seconds at 30 fps
const segmentPaths = [];
for (let start = 0, index = 0; start < graph.durationFrames; start += segmentFrames, index++) {
  const end = Math.min(graph.durationFrames - 1, start + segmentFrames - 1);
  const filename = path.join(segmentDir, `segment-${String(index).padStart(3, '0')}.mp4`);
  console.log(`Rendering segment ${index + 1}: frames ${start}-${end}`);
  const args = [cli, 'render', 'src/index-v8.ts', 'V8Visual', filename,
    `--frames=${start}-${end}`, '--browser-executable=/usr/bin/chromium',
    '--concurrency=2', '--codec=h264', '--crf=19'];
  const result = spawnSync(process.execPath, args, { cwd: root, stdio: 'inherit' });
  if (result.status !== 0) throw new Error(`Remotion failed for segment ${index + 1} (status ${result.status}).`);
  segmentPaths.push(filename);
}
const listPath = path.join(segmentDir, 'concat.txt');
// Remotion's MP4 segments report a container duration ~58 ms longer than
// their exact frame count (last packet/B-frame padding). Tell concat the
// intended frame duration explicitly so those padding values do not add up
// across 13 segments and push the last frames outside the final -t range.
const concatEntries = segmentPaths.map((p, index) => {
  const start = index * segmentFrames;
  const frames = Math.min(segmentFrames, graph.durationFrames - start);
  return `file '${path.resolve(p)}'\nduration ${(frames / graph.fps).toFixed(9)}`;
});
fs.writeFileSync(listPath, concatEntries.join('\n') + '\n');
const silent = path.join(out, 'emotion-v8-visual-only.mp4');
let result = spawnSync('ffmpeg', ['-hide_banner','-loglevel','error','-y','-f','concat','-safe','0','-i',listPath,'-c','copy','-movflags','+faststart',silent], { cwd: root, stdio: 'inherit' });
if (result.status !== 0) throw new Error('FFmpeg could not join the rendered video segments.');
const finalPath = path.join(out, 'emotion-v8-full.mp4');
result = spawnSync('ffmpeg', ['-hide_banner','-loglevel','error','-y','-i',silent,'-i','audio.mp3','-map','0:v:0','-map','1:a:0','-c:v','copy','-c:a','aac','-b:a','192k','-t',String(duration),'-movflags','+faststart',finalPath], { cwd: root, stdio: 'inherit' });
if (result.status !== 0) throw new Error('FFmpeg could not mux the verified source audio.');
const probe = JSON.parse(spawnSync('ffprobe', ['-v','error','-show_streams','-show_format','-of','json',finalPath], { cwd: root, encoding: 'utf8' }).stdout);
const v = probe.streams.find(s => s.codec_type === 'video');
const a = probe.streams.find(s => s.codec_type === 'audio');
const finalDuration = Number(probe.format.duration);
if (v.width !== 1080 || v.height !== 1920 || v.r_frame_rate !== '30/1' || v.codec_name !== 'h264' || !a || Math.abs(finalDuration - duration) > 0.08) {
  throw new Error(`Final video validation failed: ${JSON.stringify({width:v.width,height:v.height,fps:v.r_frame_rate,videoCodec:v.codec_name,audioCodec:a?.codec_name,duration:finalDuration})}`);
}
const report = JSON.parse(fs.readFileSync('output/quality-report-v8.json','utf8'));
report.render = { file:'output/emotion-v8-full.mp4', width:v.width, height:v.height, fps:v.r_frame_rate, videoCodec:v.codec_name, audioCodec:a.codec_name, audioSourceSha256:audioHash, durationSeconds:finalDuration, sourceAudioSeconds:duration, durationDeltaSeconds:Number((finalDuration-duration).toFixed(4)), bytes:fs.statSync(finalPath).size, segmentedAtFrames:segmentFrames, segmentCount:segmentPaths.length };
report.render.status = 'passed';
fs.writeFileSync('output/quality-report-v8.json', JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify(report.render,null,2));
