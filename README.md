# 叶多婷 · 个人网站（首版框架）

一个零构建依赖的交互式个人网站：暖纸色编辑式排版，搭配深色数据叙事、滚动动效与原生 JavaScript 交互。

## 本地预览

```bash
cd /Users/dora/Documents/deepseek-harness/default-workspace/duoting-portfolio
python3 -m http.server 4173
```

打开 `http://127.0.0.1:4173/`。当前会话里该本地服务已启动。

## 公网访问

**https://dora-ye666.github.io/duoting-portfolio/**

- GitHub 仓库：[dora-ye666/duoting-portfolio](https://github.com/dora-ye666/duoting-portfolio)
- 托管方式：GitHub Pages（`main` 分支根目录，纯静态，无需构建）；根目录已加 `.nojekyll`。
- 分享卡、`canonical`、Open Graph / Twitter Card、`robots.txt` 与 `sitemap.xml` 已按公网地址配置。
- 更新：本地修改后提交并 push 到 `main`，GitHub Pages 会自动重新发布。

## 简历二维码

- 默认白底 PNG：`exports/qr/duoting-portfolio-qr.png`
- 矢量 SVG：`exports/qr/duoting-portfolio-qr.svg`
- 透明底 / 暖纸底：`exports/qr/duoting-portfolio-qr-transparent.png` / `duoting-portfolio-qr-paper.png`
- 编码内容就是公网地址，采用 H 级纠错；使用说明与解码验证记录见 `exports/qr/README.md`。

## 当前框架

导航按你的要求暂时只保留 4 个区块：

| 导航 | 锚点 | 当前内容 |
| --- | --- | --- |
| 个人介绍 | `#about` | 姓名、教育概括、定位、个人照片、工作方式、联系方式、简历下载 |
| 实习经历 | `#experience` | 六段实习时间线（带公司 Logo），按时间倒序：快手、唯品会、网易、百度、小红书、得物 |
| 校园经历 | `#campus` | 华南理工大学 / 安徽大学、成绩、荣誉奖项、工具栈 |
| 实践经历 | `#practice` | 社团负责人（3 段视频 + 1 张海报 + 6 项成果）→ 1 项荣誉奖项「国家励志奖学金」→ 已收录 19 张的证书档案图集 |

内容来自你提供的单页 PDF 简历、证书压缩包，以及本次补充的社团负责人文字与影像素材。没有补造未提供的社团、科研或实习职责。简历里没有给出日期的奖项没有自行添加日期；简历里没有给出的细节也没有自行扩写数字。

页尾主标题下方新增短句：**和志同道合的人做很酷的事**。

**可继续补充的内容**：更多社团 / 学生工作经历、科研或课程项目、作品集链接、更多证书图片、更多实践细节。证书图集已经支持 20+ 张批量导入，并已收录 19 张获奖证书。

## 交互清单

- 顶部四栏导航 + 滚动时自动高亮当前区块
- 顶部滚动进度条，向右滑出的进度反馈
- 首屏标题 / 内容块的滚动显现（IntersectionObserver）
- 数据数字进入视口时计数动画
- 首屏卡片轻微的指针倾斜和光晕跟随（仅桌面精确指针设备）
- 首屏按钮的轻微磁吸位移
- 首屏内容与数据盘的轻量滚动视差（仅桌面）
- 工作方式卡片、联系面板、社团负责人面板和荣誉区的指针跟随柔光（仅桌面）
- 实习经历时间线：6 家公司、公司 Logo，按 `data-start` 自动按时间倒序；点击 / 方向键 / Home / End 切换
- 社团负责人模块：6 项成果数字、4 项职责、3 段可播放活动视频 + 海报长图灯箱
- 邮箱一键复制并显示 toast 提示
- 个人照片 / 证书图片点击打开灯箱：Esc 关闭、左右切换、放大还原、放大后拖拽查看
- 回到顶部按钮外圈带环形阅读进度
- 证书档案批量图集：19 张已导入；按国家级 / 省级 / 校级分类筛选、首批 8 张 +「显示全部 19 张」、当前显示结果内灯箱切换
- 移动端顶部常驻横向导航栏，四个导航项直接可见，不需要点击菜单展开
- 回到顶部按钮
- 键盘焦点样式、跳转主要内容链接
- 支持 `prefers-reduced-motion`
- 无 JavaScript 时仍可看到全部实习内容（通过 noscript 样式展开）
- 暖纸色编辑式主题：纸感底色 + 深色数据叙事 + 橙色强调
- 响应式覆盖至 320px 宽度

## 文件结构

```text
duoting-portfolio/
├── index.html                    # 页面内容与语义结构
├── styles.css                    # 设计系统、布局、响应式与动效
├── script.js                     # 原生 JS：导航、tabs、筛选、计数、复制、光效、视差
├── .nojekyll                     # GitHub Pages：关闭 Jekyll 处理
├── robots.txt                    # 公网站点索引规则
├── sitemap.xml                   # 公网 sitemap
├── plugins/
│   ├── image-lightbox.js         # 零依赖图片灯箱：缩放、拖拽、键盘、分组
│   └── image-lightbox.css
├── scripts/
│   ├── import_certificates.py    # 20+ 张证书批量导入：压缩、分类、生成清单
│   └── certificates.csv.example  # 证书标题 / 分类 / 年份的元数据模板
├── README.md
├── assets/
│   ├── 叶多婷-简历.pdf          # 原简历，用于“下载简历 PDF”
│   ├── 叶多婷-照片.jpg          # 个人照片（网页优化版，1000 × 1334）
│   ├── logos/
│   │   ├── netease.png  baidu.png  xiaohongshu.png
│   │   ├── kuaishou.png  vipshop.png  dewu.png
│   │   └── README.md             # 公司 Logo 来源与使用说明
│   ├── club/
│   │   ├── activity-video-01.mp4  / 02.mp4  / 03.mp4
│   │   ├── activity-video-0*-poster.jpg
│   │   ├── promotion-poster.jpg  # 22级优秀成员推免去向展示长图
│   │   └── README.md             # 社团视频 / 海报来源
│   ├── certificates/
│   │   ├── certificates.js       # 自动生成的证书清单（19 张）
│   │   ├── cert-*.jpg            # 19 张网页优化证书图片
│   │   ├── import-metadata.csv   # 本次导入的标题 / 级别 / 年份源数据
│   │   └── README.md             # 批量导入字段说明
│   ├── favicon.svg
│   ├── noise.png                 # 细微纸感粒子
│   ├── og-cover.jpg              # 公网分享卡（1200 × 630）
│   └── fonts/                    # 自托管拉丁字体 + OFL 许可
└── preview/
    ├── desktop-home.png          # 1440px 桌面首屏
    ├── desktop-full.png          # 1440px 整页（展开全部 19 张证书）
    ├── desktop-footer.png        # 页尾：新增“和志同道合的人做很酷的事”
    ├── desktop-profile.png       # 个人介绍与照片区域
    ├── desktop-experience.png    # 六段实习时间线 + 公司 Logo + 快手详情（默认）
    ├── desktop-experience-kuaishou.png  # 快手 5 项职责详情与短视频分析网页链接
    ├── desktop-club.png          # 社团负责人：6 项成果 + 4 项职责
    ├── desktop-club-media.png    # 3 段社团视频 + 宣传海报
    ├── desktop-club-poster-lightbox.png  # 社团宣传海报长图灯箱
    ├── desktop-honor.png         # 荣誉奖项 + 证书总数 19 + 证书档案开头
    ├── desktop-certificates.png  # 19 张证书档案图集（首批 8 张）
    ├── desktop-certificate-lightbox.png  # 证书灯箱
    ├── desktop-lightbox.png      # 个人照片灯箱预览
    ├── mobile-home.png           # 390px 手机首屏
    ├── mobile-footer.png         # 手机端页尾与短句
    ├── mobile-profile.png        # 手机端个人介绍与照片区域
    ├── mobile-experience.png     # 手机端六段实习时间线
    ├── mobile-club.png           # 手机端社团负责人模块
    ├── mobile-club-media.png     # 手机端活动视频与海报横向滑动
    ├── mobile-honor.png          # 手机端荣誉奖项区域
    ├── mobile-certificates.png   # 手机端证书档案图集
    ├── mobile-certificate-lightbox.png  # 手机端证书灯箱
    └── mobile-lightbox.png       # 手机端个人照片灯箱预览
```

## 实习经历：时间倒序 + 公司 Logo

- 六段入口：快手、唯品会、网易、百度、小红书、得物，每个入口带公司 Logo、岗位、日期。
- 时间线由 `data-start="YYYY-MM"` 排序；六段全部已确认，按 **2026 → 2024** 倒序排列。
- 快手 2026.06 — 2026.11（最新）：商业化策略运营 · 商业化生活消费业务部；覆盖 AI 爆品网页、短视频素材策略、存量经营、商家基建赋能与横向专项，并包含可跳转的 TOP10 短视频分析网页。
- 唯品会 2026.03 — 2026.06：AI 策略运营 · 供应链服务与治理体验部门；覆盖 AI 生图厂商选型、竞品监控、体验调研与 PRD、跨部门交付。
- 网易 2025.09 — 2026.03、百度 2025.05 — 2025.08、小红书 2024.10 — 2025.05、得物 2024.06 — 2024.09。
- 公司 Logo 在 `assets/logos/`，来源与使用说明见 `assets/logos/README.md`。图标只用于识别实习公司。

## 社团负责人：安徽大学企业竞争模拟协会

原来的 4 张竞赛奖项筛选卡已替换为社团负责人模块（19 张证书档案仍保留在下方）：

- 角色：安徽大学企业竞争模拟协会 · 负责人，2022.06 — 2024.06
- 成果数据：500+ 竞赛参与人数峰值、30% 参赛率提升、10+ 场大型赛事、20% 国奖获得率提升、2000+ 人的线上赛事社群、成员次年流失率 75% → 10%
- 四项职责：需求调研、活动策划、社群运营、招新管理（来源为用户本次提供的文字）
- 3 段竖版活动视频：H.264 MP4，保留音轨，点击播放；同一时间只播放一段，播放时中央 PLAY 封面自动淡出
- 1 张宣传海报：卡片中展示长图顶部，点击进入灯箱查看完整长图
- 移动端媒体区为横向滑动卡片（左右滑动查看）；`prefers-reduced-motion` 下不启用自动播放或额外动效

素材与处理说明见 `assets/club/README.md`。

## 批量导入证书图片（20+）

证书图集是数据驱动的，**不需要逐张复制 HTML**。把 20 多张证书图片放进同一个文件夹（或打包成 `.zip`），运行一次：

```bash
python3 scripts/import_certificates.py "/你的/证书文件夹"
```

脚本会批量压缩证书、修正手机照片方向、去掉 EXIF、把长边限制在 1600px，并重写 `assets/certificates/certificates.js`。页面会自动显示证书图集：**按分类筛选、首批展示 8 张、点击「显示全部 N 张」展开全部**，点击任意证书可打开支持缩放 / 拖拽 / 左右切换的灯箱。

证书标题默认取文件名，分类默认取所在子文件夹名；也可以在图片旁放一个 `certificates.csv`（字段：`file,title,category,year,issuer,description`）精确控制标题、分类、年份和说明。完整说明与示例见 `assets/certificates/README.md` 和 `scripts/certificates.csv.example`。

**本次导入**：`21物流叶多婷获奖证书.zip` 共 19 张图片，已全部接入；按证书内容分为国家级 6 张、省级 5 张、校级 8 张。两张同为「互联网+」铜奖的证书来自不同项目（友庆生工 / 碳纤维毡），标题已分别标注，不是重复文件。每次运行导入器会以本次 source 的图片重写清单；如果后续补证书，请把新旧图片放在一起再运行，或直接交给助手处理。

图片灯箱插件采用事件委托，自动绑定所有带 `data-lightbox` 的元素，还暴露 `window.PortfolioLightbox.open(trigger)` / `.close()`。个人照片目前也是由这个灯箱打开的。

## 快速修改

- **换简历 PDF**：覆盖 `assets/叶多婷-简历.pdf`，保持文件名不变，或在 `index.html` 的两处下载链接中同步改路径。
- **换照片**：覆盖 `assets/叶多婷-照片.jpg`（当前按 3:4 竖版构图裁切显示；图片会保留 1000 × 1334 的网页优化版本），或在 `index.html` 的 `.profile-portrait` 中改路径；换图后记得同步修改 `alt` 描述。
- **改内容**：编辑 `index.html`。各区块外层已标好 `<!-- 01 · HERO -->` 等注释。
- **改实习内容**：
  - 六个 tab 按钮 id 为 `tab-netease`、`tab-baidu`、`tab-xiaohongshu`、`tab-dewu`、`tab-kuaishou`、`tab-vipshop`；
  - 对应面板 id 为 `panel-netease`、`panel-baidu`、`panel-xiaohongshu`、`panel-dewu`、`panel-kuaishou`、`panel-vipshop`；
  - 每个面板的 `aria-controls` / `aria-labelledby` 需要保持对应；
  - 在 tab 上改 `data-start="YYYY-MM"` 即可调整时间倒序，脚本会自动重排并重新编号；
  - 公司 Logo 使用 `assets/logos/` 下的同名图片，tab 与 panel 各引用一次。
- **改社团负责人**：`index.html` 中 `.club-feature` 放负责人、6 项成果和日期；`.club-duties` 放四项职责；`.club-media` 放 3 个 `<video>` 和海报按钮。视频/海报文件在 `assets/club/`，替换同名文件或同步改 `src` / `poster` / `data-lightbox-*` 即可。四张竞赛奖项筛选卡已由这个模块替换，19 张证书仍保留在下方。
- **改新增荣誉**：实践区中 `.honor-feature` 当前使用简历已有的「国家励志奖学金」。替换标题、说明时改该区域即可；证书数量会自动从 `certificates.js` 读取，不用手写到统计数字里。
- **改配色**：`styles.css` 顶部 `:root` 中修改 `--paper`、`--ink`、`--accent`、`--accent-ink`、`--muted`。其中 `--accent-ink` 是浅底上的大号橙色文字，已按对比度单独处理。
- **改字体**：`@font-face` 和各选择器里的 `--font-editorial` / `--font-sans`。
- **部署**：整个目录是纯静态网站，可直接部署到 GitHub Pages、Cloudflare Pages、Vercel 或任意静态托管。

## 字体与素材

- Instrument Serif 与 Manrope 采用 SIL Open Font License，授权文本见 `assets/fonts/`。
- 六家实习公司的 Logo 取自官方 App Store 应用图标，仅用于实习经历中的公司识别，版权归各公司所有；来源说明见 `assets/logos/README.md`。
- 社团负责人的 3 段活动视频和 1 张宣传海报来自用户提供素材，已做网页压缩与方向校正，来源说明见 `assets/club/README.md`。
- 页面图形、图标和纸感粒子为本项目内生成或内联绘制，不依赖外部图片。
- 设计方向为原创，仅参考了编辑式作品集与交互展示站的排版手法，没有复制任何现有站点代码或素材。
