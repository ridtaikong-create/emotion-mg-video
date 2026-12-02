# 素材筛选、来源与授权

核查/下载日期：2026-12-02。请求仅涉及公开素材与模型下载，没有向外部服务发送用户音频、文案、视频。未购买素材，未使用付费 API。

| 资源 | 来源与作者 | 授权与整合情况 |
|---|---|---|
| Couple SVG | https://undraw.co/illustration/couple_vg5l / Katerina Limpitsouni；原文件 https://cdn.undraw.co/illustrations/couple_vg5l.svg | unDraw License：https://undraw.co/license 。允许免费商用、修改及在项目中使用，无需署名。不可打包为竞品素材站/素材包售卖；不要用于训练模型。原始下载保存在 public/assets/couple.svg，许可页快照同目录。提取头部、头发、躯干、坐姿腿与鞋到 src/character-paths.json，修改配色，另加可动关节、站姿下肢、表情。项目的角色库属于视频项目集成，不是独立转售 unDraw 素材库。 |
| Open Doodles（筛选，未纳入） | https://www.opendoodles.com/about / Pablo Stanley | 官方声明 CC0，可商用。但粗手绘线条与参考细长扁平角色不一致，未混入人物系统。 |
| LottieFiles（筛选，未纳入） | https://lottiefiles.com/page/license | 各具体文件仍需核查作者和下载许可；为避免画风杂糅与无法核实的授权，没有批量下载匿名 JSON。 |
| 心形 Lottie | public/assets/connection-heart.json / 本项目自制 | 原创形状文件，无第三方图形；由 @remotion/lottie 实际渲染，外层按视频帧进行心跳脉冲。可随本项目使用与修改。 |
| @remotion/lottie、Remotion | https://www.remotion.dev/docs/lottie / https://github.com/remotion-dev/remotion | 已安装 4.0.384，官方按帧动画组件。Remotion 并非通用 MIT 开源许可。个人、最多 3 名员工的营利组织及符合条款的非营利/评估可免费使用；其他商用组织可能需要公司许可。本次是评估测试，未购买许可。锁定版许可见 docs/remotion-v4-license.md，后续商业部署需按自身资格判断。 |
| React | https://github.com/facebook/react | MIT，作为 UI/矢量组件框架。依赖保留各自版权声明。 |
| lottie-web | https://github.com/airbnb/lottie-web | MIT；只使用播放器，不把所有示例资产视为 MIT。 |
| faster-whisper / CTranslate2 | https://github.com/SYSTRAN/faster-whisper / https://github.com/OpenNMT/CTranslate2 | MIT；本地 CPU int8 推理。模型 Systran/faster-whisper-base，下载自 Hugging Face，不使用在线识别 API。 |
| Noto Sans CJK（环境字体） | https://github.com/notofonts/noto-cjk | SIL OFL 1.1，环境已安装；源码包不附字体二进制，运行说明给出安装要求。 |
| Open Peeps bust SVG（V5） | https://openpeeps.com/ / Pablo Stanley，官方包中的 `Templates/Bust/peep-11.svg`（女）与 `peep-4.svg`（男） | 官方声明 CC0 1.0，允许商业使用、修改及分发；将黑/白主色转为暖棕 `#614638` / 米白 `#f4ebdd`。缓存的可用文件为 `public/assets/open-peeps/{woman-11,man-4}.svg`，来源、源文件名、角色语义标签及文件 SHA-256 在 `src/assets-v5.json`。仅在匹配的聊天/未回复手机镜头内作为对话头像，未将它们包装成独立素材库售卖。官方授权页：https://creativecommons.org/publicdomain/zero/1.0/ 。|

外部网站中的「免费」不等于任意素材可商用。本项目只整合上表已确认来源的 SVG，不下载收费模板或依赖账户登录的素材。
