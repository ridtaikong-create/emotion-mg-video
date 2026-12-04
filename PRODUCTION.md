# V7 稳定生产流程

稳定基线：`v7.0.0`（V7暖色心理学手账画风、角色和渲染组件）。本说明区分日常生产与引擎开发；日常换片只改输入和当前 job 的导演数据，不改 `src/` 通用美术组件。

## 日常生产

1. 在仓库根目录放入当前片子的 `audio.mp3` 和 `script.txt`。不要把原始输入提交到公共仓库。
2. 让 GPT-6 Luna 按 [`production/GPT6-LUNA.md`](production/GPT6-LUNA.md) 完整读稿、核对输入，并为这组哈希创建 `production/jobs/<jobKey>/director-plan.json`。
3. 运行唯一生产入口：

   ```bash
   npm run produce:v7
   ```

4. 检查 `output/quality-report-v7.json`、`output/emotion-v7-frames.jpg` 和报告列出的连续片段预览。Luna 应记录视觉审片结论；自动化报告不能替代画面审片。

成片为 `output/emotion-v7-full.mp4`。同时生成分镜、语义分析、输入校验、场景使用报告、抽帧和质量报告。

## 生产入口做什么

`produce:v7` 顺序执行：输入与 job 计划哈希验证 → 新输入时本地 Whisper 对齐（仅输入哈希和字幕内容完全一致时复用对齐）→ 语义分镜编译和资产合法性检查 → TypeScript 检查 → 内容哈希分段渲染 → FFmpeg 合并 → FFprobe/字幕/时长/画面变化验收。

渲染缓存按音频、文案、字幕、分镜、组件源码和素材内容计算新键。任何输入或渲染源变化都会走不同的缓存目录；旧分镜与旧成片不会被当作新片内容。输入哈希相同且渲染源未变时，允许复用完全匹配的分段缓存。

## 开发模式与日常生产模式

| 模式 | 允许操作 | 常用命令 |
|---|---|---|
| 日常生产 | 更新输入、为该输入写新的 job 导演计划、运行 V7 生产入口 | `npm run inspect-input:v7`、`npm run produce:v7` |
| 引擎开发 | 修改共享角色、场景、动作、特效、数据验证或渲染代码；必须记录改动并更新稳定基线 | `npm run typecheck`；之后按需做完整生产验收 |

不改变 V7 配色、角色、风格或底层结构。不要重新分析参考视频、下载已缓存素材、复制上个 job 的导演计划，或为了数量强制切镜。若素材注册表没有能表达关键语义的能力，先做最小扩展并更新 `production/asset-registry.json` 和授权/变更记录。

## 单个 job 的数据结构

- `production/asset-registry.json`：可用场景、动作、效果、构图、转场、事件类型、组件映射和素材授权。
- `production/jobs/<jobKey>/director-plan.json`：只属于这一组输入的语义分析和导演选择。
- `production/jobs/<jobKey>/storyboard.json`：绑定新音频时长和字幕时钟后的分镜。
- `production/current/storyboard.json`：Remotion V7 当前编译入口；由导演编译器自动生成。
- `output/*-v7.*`：渲染交付和验收记录。

`jobKey` 和输入 SHA-256 由 `npm run inspect-input:v7` 给出。导演计划必须把完全相同的 `audio.mp3`、`script.txt` SHA 写入 `inputHashes`，否则编译器会停止。

## 一次性环境安装

沿用仓库已锁定的 npm、Python、Whisper、FFmpeg、Chromium 和 Noto CJK 依赖。仅首次设置环境时按项目已有 README 安装；日常换片不要重装依赖，也不要上传原始输入到第三方。授权信息见 `docs/ASSET_SOURCES.md`、`src/assets-v5.json` 和 `production/asset-registry.json`。

## 回退

V7 稳定源码固定在 Git 标签 `v7.0.0`。回退时检出该标签或对应提交；不要用旧的 job 分镜覆盖新输入。历史 V1–V6 文件保留作审计参考，日常制作统一使用 V7 入口。
