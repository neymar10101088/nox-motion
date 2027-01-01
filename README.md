# 夜喵动效 · Nox Motion

[MIT · 代码 / Code](LICENSE) · [品牌与素材 / Brand & media](BRAND-RIGHTS.md)

本仓库提供源码。首次使用请按下方源码步骤启动，安装包和本地数据不在仓库中。

[English guide](./README.en.md)　·　[打开本地工作台](http://127.0.0.1:3211/)　·　[查看中文样片分镜](./docs/notes-zh.jpg)　·　[竖屏版](./docs/notes-zh-vertical.jpg)

用一份 [script.json](./script.json) 编排中英文信息短片。Remotion 4 + React 19 + TypeScript + Tailwind CSS 4，固定 **60 fps**。横屏为 **1920 × 1080**，竖屏为 **1080 × 1920**。切换画幅时，主视觉、对比卡、图表和时间轴会分别重新排版。

![夜喵动效开场，黑猫戴着紫色耳机，标题为让画面跟上节奏](./docs/nox.jpg)

工作台默认显示**简体中文**。点右上角的 **EN** 切换英文，点 **中文** 切回，浏览器会记住选择。内置《夜喵的动效手记》提供中英文两版标题、图表、字幕和片尾。切换语言保留播放位置、画幅和主题。改过标题、频道名、分镜或字幕的作品会保留原文。切换界面不会翻译自写文案或重新合成旁白。

## 先看成片

使用完整版时，请先完整解压 **Nox-Motion.zip**，双击根目录的 **Nox-Preview.html** 即可离线观看。无需安装 Node.js。页面支持切换中文和英文、横屏和竖屏、选择剧集、全屏播放及另存 MP4 / SRT。请保留页面旁边的 `docs/`、`public/` 与 `out/` 文件夹。精简源码包不含已渲染的视频。

| Studio 合成 | 剧本 | 长度 | 默认画面与声音 |
| --- | --- | ---: | --- |
| `Film` | [当前稿](./script.json) | 随稿件 | 初始为中文版《夜喵的动效手记》 |
| `NoxChinese` | [夜喵的动效手记](./presets/nox.zh.json) | 30 秒 | 夜喵紫，音乐、提示音、中文字幕 |
| `NoxEnglish` | [Nox’s Motion Notes](./presets/nox.en.json) | 30 秒 | 夜喵紫，音乐、提示音、英文字幕 |
| `Inference` | [大模型推理，便宜了多少？](./examples/inference.json) | 38 秒 | 深空横屏、分层芯片、普通话解说 |
| `SideJob` | [AI 副业，接一单赚多少？](./examples/side-job.json) | 38 秒 | 暖白竖屏、金属硬币、普通话解说 |
| `QuickStart` | [一份剧本，两种画幅](./starter.json) | 30 秒 | 冷白网格、轨道线稿、纯音乐与音效、自动字幕 |
| `CyberClean` | 科技篇的另一版 | 38 秒 | 亮蓝竖屏，保留解说 |

两支带解说的示例使用同一个合成普通话音色。结尾的“关注夜喵”与原解说分句录制、对齐后合并。音乐与人声分轨存放。`examples/`、`presets/` 及 `starter.json` 是独立的模板，日常修改 `script.json` 不会改动模板。

## 安装和预览

1. 从 [Node.js 官网](https://nodejs.org/en/download/) 安装 Node.js 24 LTS，保留 npm 和 PATH 选项。工程要求 Node.js 22.14 或更高版本。安装后重新打开终端。
2. 解压源码，进入能看到 `package.json` 的目录。不要在压缩包里运行命令。
3. 首次在该目录执行以下命令。当前工作区已安装依赖时，日常只需最后一行。

```sh
node --version
npm --version
npm ci
npm run dev
```

打开 [夜喵工作台](http://127.0.0.1:3211/)，按空格播放。Windows 安装依赖后可直接双击 [Nox-Motion.cmd](./Nox-Motion.cmd)，它会打开默认浏览器。重复双击会复用同一目录的服务。PowerShell 若阻止 `npm.ps1`，可用 `npm.cmd run dev`，下文的 `npm` 也可替换为 `npm.cmd`。服务仅监听本机。如需改端口，可在 PowerShell 中先运行 `$env:NOX_PORT=3212`。完成导出后，在启动它的终端按 Ctrl+C 停止。

### 在工作台完成一支片子

1. **选剧本**　左上角点项目名，可载入五份模板、导入本地 JSON 或重读磁盘上的 `script.json`。载入模板后可撤销。
2. **编排**　左侧点分镜定位，双击进入文案。用分镜旁的 `…` 移动、复制或删除，点 `+` 在当前镜头后插入新镜头。底部时间轴支持拖动、缩放及查看实际音轨波形。窄屏可切换“分镜”和“编辑”。
3. **改画面**　在“画面”切换画幅、主题、字幕和品牌标识。“文案”可调整镜头时长、标题、图表、字幕和片尾按钮。离开输入框后生效。到“项目与品牌”可改项目名、频道名、系列、期数及图标。选择第一镜的“主视觉”可换掉耳机黑猫。
4. **配音频**　将 WAV 或 MP3 放到 `public/audio/` 后刷新。在“音频”选择配乐、旁白，设定音量、淡入淡出、循环及旁白起点。如要手动编辑全片时间码或添加更多图表项，可点“编辑 JSON 剧本”。
5. **保存**　未保存的草稿保存在当前浏览器，按工程目录区分。点“保存”可下载 JSON 副本，点“确认保存”才会改写 `script.json`，旧稿备份至 `.cache/nox-history/`。直接用代码编辑器改文件时，无草稿的页面会自动刷新。若出现“磁盘版已更新”，先下载草稿再从项目菜单重读磁盘，避免覆盖他人的修改。
6. **导出**　点“导出视频”可选横屏、竖屏、横竖双版、全高清或半尺寸预审。预览右上角相机按钮可截取当前帧 PNG。工作台按当前画面建立独立快照，导出时可继续编辑。文件保存在 `out/nox/<任务目录>/`。有字幕的稿件会同时得到 SRT，取消“在画面中显示字幕”即可得到干净视频和外挂字幕。渲染期间请保持服务运行。

时间轴聚焦时，`←` 和 `→` 逐帧移动，按住 `Shift` 改为每次一秒。`Ctrl+Z` 和 `Ctrl+Y` 撤销及重做，`Ctrl+S` 打开保存窗口。macOS 使用 `⌘`。

### 使用 Remotion Studio

运行 `npm run studio`，在 [原生 Studio](http://localhost:3210/Film) 中选择 **Film**。它与夜喵工作台共用同一套画面和音频代码，读取磁盘上已保存的稿件。原生 Studio 保持 Remotion 自带的界面语言。`NoxMotion` 文件夹下可以随时打开两份独立的中英文样片。

- **切画幅**　在左栏 `Formats` 选择 `Vertical` 或 `Horizontal`，两者都读取当前 `script.json`。也可在右侧 Props 面板改 `format`。
- **换主题**　在 Props 面板切换 `theme`。`format` 和 `theme` 选 `script` 时跟随 JSON。若在 Studio 保存过覆盖值，恢复为 `script` 即可。
- **分轨试听**　用 `voiceover`、`music`、`sfx` 和 `subtitles` 临时关闭对应层。文件里已禁用的层须先在 JSON 中恢复。下方的命令行导出直接读取剧本和命令参数，不依赖 Studio 的临时设置。

## 一键导出

在项目目录另开一个终端。**当前剧本的横竖双版**可直接运行

```sh
npm run render:both
```

| 目的 | 命令 |
| --- | --- |
| 按剧本设定输出一版 | `npm run render` |
| 固定竖屏或横屏 | `npm run render:vertical` 或 `npm run render:horizontal` |
| 中英夜喵样片各导出两种画幅 | `npm run render:nox` |
| 两个普通话示例各导出两种画幅 | `npm run render:examples` |
| 导出 30 秒无旁白入门模板双版 | `npm run render:starter` |
| 试用冷白蓝主题并导出两版 | `npm run render -- --theme cyber-clean --format both` |
| 取第 2.4 秒双版封面，不带字幕 | `npm run still -- --at 2.4 --format both --no-subtitles` |
| 半分辨率预审，保留 60 fps | `npm run render -- --draft --no-voice` |
| 无烧录字幕的画面和独立 SRT | `npm run render -- --no-subtitles` |
| 先检查格式、时间边界、音频路径 | `npm run validate` |
| 查看所有参数 | `npm run render -- --help` |

命令行读取磁盘上的剧本。默认写入 `out/`，`render:examples` 和 `render:starter` 写入 `out/episodes/`。文件名由剧本、主题、画幅与可选标记组成，例如 `script-nox-violet-vertical.mp4`。视频使用 H.264、yuv420p、BT.709，默认带 48 kHz AAC 音频。有字幕时同时写入同名 UTF-8 SRT。重复执行会覆盖同名输出，可用 `--out out/v2` 分版。Studio 自带 Render 按钮也能出片，需要独立 SRT 时可用工作台或命令行。

### 一次处理多期

将不同期的 JSON 放入同一个目录，例如 `season/01.json`、`season/02.json`。在子目录内可把 `$schema` 改为 `../script.schema.json`，音频路径仍相对项目的 `public/`。先校验再批量导出。

```sh
npm run validate -- --dir season
npm run render -- --dir season --format both --out out/season --concurrency 3
```

只读取指定目录第一层的 `.json` 文件，跳过 `*.schema.json`。批次先预检所有稿件，再打包一次并复用浏览器，按文件名排序依次渲染。`--script` 和 `--dir` 二选一。遇到内存不足，可将 `--concurrency` 调至 1 或 2。

## 只改一个文件做下一期

**推荐从 [starter.json](./starter.json) 起步。** 把文件内容复制到根目录的 `script.json`，换掉品牌、文案、图表数值和字幕，再设 `duration` 为 30、45 或 60。这个模板没有录好的旁白，也没有锁定镜头时间。若当前稿已做过编辑，请先保留副本。

下面是一份可直接粘贴的简短练习。完整的六镜结构请看起步模板。编辑器识别 [script.schema.json](./script.schema.json) 后，可以提示类型、必需字段和可选值。JSON 请用 UTF-8、半角双引号，不写注释或末尾逗号。

```json
{
  "$schema": "./script.schema.json",
  "title": "为什么要计时",
  "theme": "editorial-warm",
  "format": "vertical",
  "brand": "夜喵动效",
  "logo": "nox",
  "series": "工作笔记",
  "episode": "VOL. 04",
  "duration": 12,
  "scenes": [
    {
      "type": "title",
      "art": "nox",
      "lines": ["你的时间", "**值多少钱**？"],
      "captions": ["只记订单金额\n很难看清每小时的回报"]
    },
    {
      "type": "quote",
      "lines": ["先记下工时", "再算**每小时收入**"],
      "captions": ["把沟通和修改\n也算进总时间"]
    },
    {
      "type": "outro",
      "lines": ["下次接单", "**记得计时**"],
      "cta": "关注夜喵",
      "captions": ["从下一单开始试试"]
    }
  ]
}
```

### 画面和时长

- 根级 `title` 是项目名和视频元数据。屏幕上的大标题改第一镜的 `lines`。`brand`、`series`、`episode` 控制页眉。
- `logo` 可选 `nox`（默认耳机黑猫）、`iris`（光圈）、`none`（隐藏页眉与片尾图标）。片头主视觉、品牌图标和片尾 `cta` 是独立设置。原始角色图保存在 [public/brand/nox.png](./public/brand/nox.png)。[Nox.tsx](./src/art/Nox.tsx) 用 SVG 轮廓展示原图，并用代码驱动星芒和声波。[NoxMark.tsx](./src/art/NoxMark.tsx) 用简化线条绘制小尺寸图标。
- `theme` 默认为 `nox-violet`（夜紫、薰衣草紫和薄荷绿）。另有 `apple-dark`（深空黑、青紫极光）、`editorial-warm`（暖米纸纹、墨色衬线、砖红）、`cyber-clean`（冷白网格、亮蓝）。`format` 可取 `horizontal` 或 `vertical`。`both` 用于导出。
- `scenes` 按出现顺序播放，可以重复、删减、换序。根级 `duration` 是全片秒数。镜头设置 `duration` 即锁定该镜，剩余时间按镜头类型自动分配。每个未锁定镜头至少需 1.5 秒。若所有镜头都已锁定，总时长必须与它们的和相符。
- 不写根级 `duration` 时，各镜采用手填秒数或下表默认值。六种各用一次共 33 秒。转场重叠在镜头边界上，不额外占用片长。
- 在分镜 `lines` 或分镜标题 `title` 中用 `**关键词**` 高亮。片头默认自动分词，也可写 `"把|**时间**|算进去"` 手动分拍。`lines` 支持 1–3 行。每行尽量在 10 个汉字内，长文会自动缩小。`eyebrow` 可以给任意分镜添加短眉题。

### 六种分镜

![四套主题竖屏开场，依次为夜喵紫、深空黑、暖调杂志、科技蓝](./docs/themes.jpg)

![横屏成片截图，按行依次为标题、数据、对比、时间轴、金句和片尾](./docs/templates.jpg)

| type | 对应组件 | 默认秒数 | 主要字段 |
| --- | --- | ---: | --- |
| `title` | KineticTitleScene | 4.5 | `lines`，可选副题 `deck` 和插图 `art`（`nox` 耳机黑猫、`chip` 分层芯片、`coin` 硬币、`orbit` 轨道） |
| `stat` | StatCounterScene | 6 | `title`、目标 `value`、说明 `metric`、2–5 个 `bars`。可设 `from`、`prefix`、`suffix`、0–4 位 `decimals`、来源 `note` |
| `compare` | SplitCompareScene | 6 | `title`、`left` 与 `right`。每侧含 `title` 和 1–3 条 `items`。前者为叉号，后者为对勾 |
| `timeline` | TimelineScene | 7 | `title`、2–5 个 `nodes`。每个含 `label`、`detail`，可指定从本镜开始计的点亮秒数 `at` 和图标 `icon` |
| `quote` | QuoteCardScene | 5.5 | `lines`，可选署名、公式或来源 `attribution` |
| `outro` | OutroCTAScene | 4 | `lines` 和按钮文案 `cta` |

图表的 `bars` 使用 `{"label":"本期","value":70,"display":"70 元","highlight":true}`。`value` 决定相对长度，取非负数，`display` 控制显示文字。若均未高亮，默认强调末条。主计数器的数值独立填写，适合用降幅搭配两期原始价格。节点图标可用 `test`、`target`、`price`、`brief`、`image`、`send`。省略 `at` 会自动配时，手写时请按镜内时间递增。

## 配乐、旁白和字幕

把自己的音频放在 `public/audio/`，例如 `public/audio/my-voice.wav`。只写相对 `public/` 的路径，使用正斜杠。以下是可放进剧本根对象的 `audio` 字段示意，引用的是已有样片素材。

```json
{
  "audio": {
    "music": {
      "src": "audio/prism.mp3",
      "volume": 0.21,
      "fadeIn": 0.65,
      "fadeOut": 1.6,
      "loop": true
    },
    "voiceover": { "src": "audio/nox-inference.wav", "volume": 1, "start": 0 },
    "sfx": 0.32
  }
}
```

- 音量在 0–1 之间，时间单位为秒。音乐默认循环，淡入淡出跟随整片。两条示例配乐分别是 `prism.mp3` 和 `folio.mp3`。不需要某轨就将它设为 `null` 或删除。
- **示例解说是预录音频。** 修改文字不会自动合成新语音。做新片时将 `voiceover` 设为 `null`，或换成与新稿匹配的 WAV / MP3。`start` 是人声在影片中的起点。声音不会自动拉伸，超出片尾会截断，短于影片会自然结束。
- 转场默认为轻扫音，节点和收尾使用轻点音。`audio.sfx` 控制总音量，设为 0 可关闭。在单个分镜上用 `"sfx":"pop"`、`"sfx":"whoosh"` 或 `"sfx":"none"` 指定。内置 WAV 由程序合成，可运行 `npm run audio` 重新生成。
- 新增素材后刷新工作台。若原生 Studio 暂未发现文件，重新启动 `npm run studio`。只把适合随项目打包的文件放进 `public/`。

### 三种字幕写法

**自动分配。** 在分镜中写字符串数组，按有效文字量分配镜内时间。`\n` 强制换行，长句也会自动折为两行。建议每行 8–16 个汉字。

```json
{ "captions": ["同样一张海报\n用了多少时间？", "沟通和改稿\n也要计入总工时"] }
```

**配好声音后逐句对齐。** 在分镜中填下列时间，`start` 与 `end` 以本镜开始为零点。调整前面镜头的长度后，字幕会随本镜移动。

```json
{
  "captions": [
    { "start": 0.15, "end": 2.4, "text": "用 30 秒\n讲清一个问题" },
    { "start": 2.5, "end": 4.2, "text": "先给出答案" }
  ]
}
```

**全片精确时间轴。** 把同样的带时间对象数组放到剧本根级 `captions`。此时时间相对全片起点，可跨分镜，覆盖所有镜内字幕。时间段按先后排列、互不重叠、结束点不含在内。旁白的 `start` 不会再次平移字幕。引擎按时间码同步，不包含语音识别。根级 `"subtitles":false` 可关掉画面中的字幕。

## 工程检查和维护

```sh
npm run typecheck
npm run check
npm run build
```

`check` 依次运行严格类型检查、测试和剧本预检，默认覆盖当前稿、入门模板、`examples/` 及 `presets/`。`build` 将工作台编译到 `workbench-dist/`，把 Remotion 渲染包生成到 `build/`。修改工作台源码后运行 `npm run build:ui` 并刷新页面。改动服务端代码需重启本地服务。导出 MP4 用 `render` 系列命令即可。

- `src/engine/schema.ts` 定义严格的 Zod 剧本格式。改动结构后运行 `npm run schema` 更新编辑器提示。错误信息中的 `scenes.2` 指第三镜。
- `workbench/` 提供中英双语界面，使用 [Remotion Player](https://www.remotion.dev/docs/player/player) 播放，[Thumbnail](https://www.remotion.dev/docs/player/thumbnail) 生成分镜缩略图。`tools/workbench-server.ts` 负责本地读写与导出，渲染日志在 `.cache/nox-exports/`。
- `src/engine/timeline.ts` 负责配时、帧边界、节点、淡入淡出和 SRT。`src/engine/motion.ts` 基于 Remotion `spring()` 驱动入场、转场和数字滚动，拖动时间轴可复现任意一帧。
- `src/scenes/` 放六个分镜，`src/art/` 放参数化 SVG 插图，`src/ui/` 放字幕、字形加载、音频和页眉。主题颜色和字体见 `src/engine/theme.ts`。`npm run grain` 可重新生成纸纹素材。
- `tools/render.ts` 提供单片、批量和静帧导出。Windows 优先寻找已装的 Chrome 或 Edge，其他情况由 Remotion 准备浏览器。首次安装和下载浏览器需要网络。也可将环境变量 `REMOTION_BROWSER_EXECUTABLE` 设为本机 Chromium 系浏览器的可执行文件绝对路径。
- 字体通过 Fontsource 的 Inter Tight、Noto Sans SC 和 Noto Serif SC 在本地按字形加载。工程使用 [Remotion 的 Tailwind CSS 集成](https://www.remotion.dev/docs/tailwind) 和 [Audio 组件](https://www.remotion.dev/docs/media/audio)。团队使用前请按实际情况核对 [Remotion 许可条款](https://www.remotion.dev/license) 和自行添加素材的授权。

## 示例数据说明

**科技篇**使用斯坦福 [AI Index 2025 第 1 章](https://hai.stanford.edu/ai-index/2025-ai-index-report/research-and-development) 的历史推理价格比较。在 MMLU 达到 64.8 分这一基准下，2022 年 11 月为每百万词元 20 美元，2024 年 10 月为 0.07 美元。按 `(1 − 0.07 ÷ 20) × 100%` 得到 99.65%。所用价格按输入与输出词元 3∶1 加权，详见[报告原文](https://hai.stanford.edu/assets/files/hai_ai_index_report_2025.pdf#page=65)。这组数字只描述该基准和时段下的推理价格，不能外推为训练成本或所有任务的降幅。

**商业篇**采用假设订单。收入 300 元，扣除软件分摊 30 元与素材 60 元，余额 210 元。沟通 1 小时、出图 10 分钟、修改与交付 1 小时 50 分钟，共 3 小时。每小时余额为 70 元，未计税费和其他支出。

## NOX 个人品牌与版权声明

点击工作台左上角的黑猫标志或「夜喵动效」，即可在「关于夜喵动效」中查看本声明。

© 2026–2027 NOX 原创出品，归属 NOX 个人品牌系列作品，未经授权禁止冒用名义二次打包或商业分发。


以上品牌声明仅适用于品牌和相关素材；原创代码可依 [MIT](LICENSE) 用于商业项目。详见[授权范围](BRAND-RIGHTS.md)。
