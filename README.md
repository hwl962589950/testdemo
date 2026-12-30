# 明史闻 · 多剧集自动化历史视频生产工程

基于 `Remotion 4 + TypeScript + 模块化 SVG 战棋与立牌棋子引擎 + 豆包 seed-audio-1.0` 构建的 `1920×1080 (16:9)` 历史赛道视频生产基地。

## 一、 工程目录架构（公共底座 + 一剧一文件夹隔离）

```text
D:\antigravity\历史Video\
├── AGENTS.md                        # 工作区级 AI 常驻制作规范（双阶段闭环铁律，新开对话自动加载）
├── .agents/skills/
│   ├── ming-history-scriptwriter/   # 【阶段一技能】文案分镜撰写 + 正史出处标注 + 联网搜索核验与真实性评分
│   └── ming-history-episode/        # 【阶段二技能】豆包配音合成 + 时间轴对齐 + Remotion 渲染与抽帧质检
├── 剧集/                             # 【核心产出区】一剧一独立文件夹，互不干扰！
│   ├── 【朱元璋发家史】/               # 第 1 期完整归档（源码/剧本/配音/成片/质检图）
│   │   ├── 文案分镜策划案.md          # (新剧集标配) 含史料出处、联网核查日志与 100 分制真实性评分
│   │   ├── episode.meta.json
│   │   ├── script.json
│   │   ├── timeline.json
│   │   ├── EpisodeScene.tsx
│   │   ├── audio/                   # 本集专属旁白母带与 BGM
│   │   └── 成片输出/                 # 本集最终 1080p MP4 与抽帧质检图
│   └── _剧集模板/                    # 新剧集标准脚手架模板
├── src/                             # 【公共引擎与共享资产库】
│   ├── data/characters.ts           # 百人级明史角色注册表（朱元璋/徐达多阶段皮肤、淮西群雄、王保保等）
│   ├── data/hexMapData.ts           # 六边形历史战棋沙盘坐标与地标库
│   ├── components/                  # 明史闻印章牌匾、立牌棋子、多人焦点站位、史料卡、画卷/水墨转场
│   └── episodesRegistry.ts          # 全局剧集 Composition 注册表
└── public/
    ├── fonts/                       # 华文行楷、楷体、隶书、细黑本地封装字库
    └── audio/sfx/                   # 全局共享标准音效库（翻页/拔剑/击剑/落子/盖印/卷轴/战鼓）
```

## 二、 标准剧集管理 CLI 命令

```powershell
# 1. 查看当前所有已归档/在制剧集状态
npm run ep:list

# 2. 一键初始化新剧集独立文件夹（例如下次制作【徐达的一生】）
npm run ep:new -- "【徐达的一生】" Ep02-XuDaLife

# 3. 为指定剧集调用豆包 seed-audio-1.0 合成旁白与古风配乐
npm run ep:tts -- "【徐达的一生】"

# 4. 渲染指定剧集 1080p MP4 至该剧集「成片输出」目录，并自动抽取 5 张关键帧质检图
npm run ep:render -- "【朱元璋发家史】"

# 5. 打开浏览器可视化时间轴预览所有已注册剧集
npm run studio
```
