# V7 稳定视频生产系统

当前稳定版本标签：`v7.0.0`。日常生产入口为 `npm run produce:v7`：对当前输入做哈希验证、按需本地 Whisper 对齐、编译本条 job 的导演分镜、检查、完整分段渲染、合并和验收。

开始前先根据完整文案，按 [`production/GPT6-LUNA.md`](production/GPT6-LUNA.md) 为该输入哈希创建 `production/jobs/<jobKey>/director-plan.json`；通用角色、场景与动画组件位于 `src/`，资产与语义枚举见 `production/asset-registry.json`。详细操作和回退方式见 [`PRODUCTION.md`](PRODUCTION.md)。

```bash
npm run inspect-input:v7
npm run produce:v7
```

日常生产只替换根目录 `audio.mp3` 和 `script.txt`，不提交原始输入。生产产物写入 `output/`；逐 job 的导演数据与分镜保存在 `production/jobs/<jobKey>/`。V1–V6 说明保留作历史记录，不用于日常生产。

---

# V4：场景内随配音持续更新

当前生产入口：`npm run prepare:v4`（当前音频全新本地识别和对齐）→ `npm run render:v4`（自动语义阶段编排、分段渲染和合成）→ `npm run verify:v4`（比例、原声波形、低变化扫描和抽帧）。`npm run studio:v4` 打开本轮时间轴。

输出：`output/emotion-v4-full.mp4`、`output/storyboard-v4.json`、`output/scene-usage-v4.json`、`output/alignment-v4.json`、`output/media-validation-v4.json`。详见 `docs/V4.md`。输入、时长和源码均参与防缓存校验，不使用 V3 的本篇硬编码导演表。人物和暖色风格延续 V3。

以下历史版本说明保留作项目文档。请使用上面的 V4 命令制作最新输入。

---

# V3：暖色 MG 情感叙事引擎

当前版本：`npm run studio:v3` 预览；`npm run render:v3` 先执行分镜验收再渲染完整视频；`npm run verify:v3` 校验成片并提取 24 张均匀抽帧。

主要输出：`output/emotion-v3-full.mp4`、`output/storyboard-v3.json`、`output/scene-usage-report.json`、`output/emotion-v3-contact.jpg`。新版本说明与 V2 根因分析见 `docs/V3.md`。

当前文案采用逐段审阅的语义导演表；更换文案后必须重新指定叙事镜头，脚本哈希不符会停止渲染，避免未知内容统一回退客厅。统计同时给出场景 ID 和共享视觉家族，不以随机切换凑数量。人物暖色造型、原声及字幕时间轴沿用 V2。

以下保留前期项目的安装和组件说明；V1/V2 入口仍可使用，默认 `npm run render` 为旧 30 秒示例，完整 V3 请使用上述专用命令。

---

# 情感 MG 动画生成系统

本地 Remotion / React / SVG / Lottie 视频项目。当前交付为原始 `audio.mp3` 前 30 秒、1080×1920、30 fps、H.264 MP4；原音正常速度播放，无音效覆盖、无变速。完整配音约 155.38 秒，本阶段不渲染完整版。

## 快速开始

需要 Node.js 22+、Python 3.10+、FFmpeg、Chromium、Noto Sans CJK 字体。Linux 中浏览器默认 `/usr/bin/chromium`，可用 `CHROME_PATH` 覆盖。所有命令在本仓库根目录执行。

```bash
npm ci --cache ./work/npm-cache
mkdir -p work
python -m venv work/venv
work/venv/bin/pip install -r requirements.txt
cp audio.mp3 public/audio.mp3
npm run studio
npm run typecheck
npm run render
npm run verify
```

`output/emotion-30s.mp4` 是 30 秒成片；`npm run gallery` 可渲染 42 秒的 14 类场景演示，并非原文完整版。Studio 内选择 `Emotion30` 或 `SceneLibrary`。渲染脚本自动建立可写浏览器缓存、拷贝音频，以避免受限环境默认家目录不可写。

## 换配音 / 重新对齐

将新输入放在仓库根目录 `audio.mp3` 和 `script.txt`，保留简体中文原文。所有推理在本机完成，只有首次下载公开 Whisper 模型会联网，已缓存后不再需要联网推理。

```bash
work/venv/bin/python scripts/transcribe.py
python scripts/align.py
python scripts/storyboard.py
npm run typecheck
npm run render
```

当前转写脚本只处理前约 42 秒以覆盖 30 秒测试的尾部，并使用 12 秒窗口、10 秒步长和中心区间取词，减轻窗口边缘漏字。Whisper base CPU int8 免费本地推理；PyAV 固定 16.0.1，避免 19.x 与 faster-whisper 的 metadata_errors 参数兼容问题。不要把模型缓存或中间 WAV 提交 Git。

`align.py` 将 Whisper 词级时间戳与文案做字符序列匹配，字幕文字以 script.txt 为准；漏识别字符在相邻可靠时间点间插值，多字词内部也插值。这不是音素级强制对齐。核查报告在 `docs/alignment-report.json`，字幕为 `docs/subtitles.srt`。未进行人工逐句听审，正式发布前应在 Studio 中核听时间轴。

## 组件与数据

- `src/Character.tsx`：男女两名一致人物；unDraw 路径复用，关节驱动手臂、腿、头；眨眼、口型、眼泪、手机、护盾。通过 gender / pose / frame / x / y / scale / flip 复用。
- `src/Scene.tsx`：夜景城市、窗雨、落地灯、相框、时钟、沙发、约会桌与对话/思考气泡，人物与道具分层。
- `src/Root.tsx`：30 秒片、场景库、原声、同步字幕与重点词。
- `src/connection-heart.json`：原创 Lottie 心形；官方 @remotion/lottie 按 Remotion 帧渲染。
- `src/storyboard.json`：可编辑分镜数据，start/end 单位为秒。修改 scene / title / accent / warm 即可换演绎方式。
- `scripts/storyboard.py`：中文关键词规则匹配情境并聚合音频字幕区间；无付费模型，规则可扩充，存在同一段多语义时选择不够细的局限。

场景枚举：`chat date hug argument cold breakup phone wait anxious sad think defense chase repair walk`。`SceneLibrary` 展示前 14 种；walk 用于主片同行段落。所有姿态为有动作的复用模板，复杂遮挡和情景细节仍可继续打磨。

## 分析、许可和质量记录

见 `docs/REFERENCE_ANALYSIS.md`、`docs/ASSET_SOURCES.md`、`docs/VALIDATION.md`。下载 SVG 及许可页位于 `public/assets/`。原输入保留原位；不会上传第三方服务。Remotion 对公司规模有许可限制，不是所有商用场景都永久免费，见所附锁定版许可；本次未使用付费服务。

源码包包含项目源码、锁文件、素材、原音、文案、参考视频、分析报告和输出；不包含 node_modules、Python 虚拟环境和模型缓存。可通过上述命令重建。
# V5 asset-based production

V5 keeps the V3/V4 warm palette, scene logic, character motion and speech-aligned text, while using two official CC0 Open Peeps SVG portraits in semantically matched messaging scenes. Licensing and provenance are in `docs/V5.md` and `src/assets-v5.json`.

```sh
npm run prepare:v5
npm run render:v5
npm run verify:v5
```

The renderer reuses verified V4 chunks unaffected by V5 portrait overlays and renders only affected 45-second chunks. See [`output/emotion-v5-full.mp4`](output/emotion-v5-full.mp4) after production.

# V6 semantic direction

V6 reads the full script into 47 authored semantic direction sections before using fresh local Whisper timings to place them. It separates captions, concepts and scene events; checks scene/action/effect coverage before rendering; and keys chunk caches to the current inputs and render sources. It reuses the V3 warm palette and articulated characters.

```sh
npm run prepare:v6
npm run typecheck
npm run render:v6
npm run verify:v6
```

The V6 deliverables are `output/emotion-v6-full.mp4`, `output/storyboard-v6.json`, `output/semantic-analysis-v6.json`, `output/input-verification-v6.json`, `output/scene-usage-report-v6.json`, `output/quality-report-v6.json`, and `output/emotion-v6-frames.jpg`. The verification report notes that player UI playback was unavailable in this render environment; continuous excerpts were decoded and inspected as sequential frames and checked at 5 fps for low-motion runs.
