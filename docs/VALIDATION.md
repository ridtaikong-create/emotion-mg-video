# 实际验证与交付限制

- 已实际使用 FFmpeg 抽帧并查看参考接触表、连续帧及局部细节，见 REFERENCE_ANALYSIS.md 与 reference/ 目录。
- npm 安装成功，版本锁定在 package-lock.json。TypeScript `npm run typecheck` 通过。
- 实际使用本机 Chromium 和 Remotion 渲染 900 帧，生成 output/emotion-30s.mp4。没有用静态图片轮播代替动画。
- 单独渲染并检查拥抱、争吵、手机、焦虑、伤心、防御、追逃、修复等 8 类库场景，接触表见 output/scene-library.jpg。
- 检查到 Remotion 输出存在约 43 毫秒 AAC 起始偏移，最终封装改为直接从原始 MP3 编码音轨。规范化到 YUV420P / BT.709 并启用 faststart；原速波形相关性 0.999401，测得偏移 0 采样点（8 kHz 对比），音视频均 30.000 秒。
- 最终 MP4 的 FFprobe、帧数、时长、编码和原速音频相关性检查由 scripts/verify.py 完成，结果见 media-validation.json。AAC 为正常有损编码；原始音频内容与速度保留，不要求压缩后的字节相同。
- 输出字幕为简体原文，不直接使用 ASR 错字。使用本地 Whisper base 的词级时间点和字符映射；未做人工逐句听审，不将其表述为音素级强制对齐。
- 转写首轮因过长提示和窗口边界出现幻觉，改为 12 秒重叠窗口、10 秒步长取中心词。音频原文件未修改。PyAV 19 参数不兼容已通过锁定 16.0.1 解决。

## 仍需完善

人物源于 unDraw，画风与参考的细长人物仍有差距；拥抱和复杂接触为基础关节模板，尚未达到手工绑定人物的精细遮挡质量。语义拆镜为本地关键词规则，复杂文本需要人工检查生成的 storyboard.json。此次仅渲染前 30 秒，不渲染完整版。

## 文件与预览

- `output/emotion-30s.mp4`：30 秒成片。
- `output/preview.html`：可离线打开的播放器与下载入口；与 MP4、JPG 和 ZIP 放在同一目录。
- `output/emotion-mg-project.zip`：完整可重建项目，含原输入与素材，不含依赖目录、模型缓存和虚拟环境。

当前 Cloud 只配置 SSH（22），没有 HTTP 预览端口，也没有可调用的 SSH 转发/文件上传交付工具。会话指定的 /codex/browser/.../output 路径在这台 Cloud 机器上不存在且不可创建（根目录权限限制），因此成片保存在仓库自身 output/，不能冒充有可点击下载 URL。

已在 Cloud 共享浏览器中打开 preview.html，实际点击播放并观察到播放器推进至 00:11 / 00:30，预览标签已保留。当前本地 3000 服务可供 Cloud 浏览器访问，但 localhost 不是用户设备的可访问 URL。

取出 output 目录后直接打开 preview.html 即可播放；若要在当前 Cloud 通过网页访问，可在环境设置中增加 HTTP Preview 端口 3000 并应用到当前聊天，再在仓库运行 `python -m http.server 3000 --bind 0.0.0.0 --directory output`。必须使用环境返回的已验证预览 URL，不能把 Cloud 的 localhost 当作用户可访问链接。本次没有上传任何原始输入或成片到外部站点。
