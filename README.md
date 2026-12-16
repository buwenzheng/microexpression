# 微表情解析 · Unmasking the Face 系统学习与训练平台

基于保罗·艾克曼（Paul Ekman）与华莱士·V. 弗里森（Wallace V. Friesen）经典著作《微表情解析（Unmasking the Face）》构建的交互式学习与微表情训练 Web 应用。

---

## 在线访问与仓库信息

| 项目信息 | 说明 / 地址 |
| :--- | :--- |
| **在线访问域名（GitHub Pages）** | https://buwenzheng.github.io/microexpression/ |
| **GitHub 仓库地址** | https://github.com/buwenzheng/microexpression |
| **Git Clone 地址** | `https://github.com/buwenzheng/microexpression.git` |
| **默认分支** | `main` |
| **当前已发布版本 Tag** | `v1.0.0`、`v1.0.1`、`v1.1.0`、`v1.2.0` |

### 页面直达路由（HashRouter）

- 学习总览工作台：https://buwenzheng.github.io/microexpression/#/
- 章节精学（示例第 4 章）：https://buwenzheng.github.io/microexpression/#/learn/ch4
- 微表情快闪训练器：https://buwenzheng.github.io/microexpression/#/trainer
- 三区拼合实验室：https://buwenzheng.github.io/microexpression/#/puzzle
- 混合矩阵与图库：https://buwenzheng.github.io/microexpression/#/matrix
- 表情自检工作台：https://buwenzheng.github.io/microexpression/#/self-check
- Obsidian 笔记中心：https://buwenzheng.github.io/microexpression/#/notes
- 训练诊断分析：https://buwenzheng.github.io/microexpression/#/analytics

### GitHub 仓库 About 建议配置

可在 GitHub 仓库右侧 **About → ⚙️（Edit repository details）** 中直接填入以下信息，便于项目检索与直达访问：

- **Description（中文）**
  > 《微表情解析（Unmasking the Face）》交互式学习与微表情训练平台：涵盖全书知识体系、三区面部蓝图、40ms-500ms METT 快闪训练、三区拼图实验与 Obsidian 笔记一键迁移导出。
- **Description（English）**
  > Interactive microexpression learning & training platform based on Paul Ekman & Wallace V. Friesen's "Unmasking the Face", featuring 3-zone facial blueprints, METT flash training, puzzle studio, and Obsidian vault export.
- **Website**
  > `https://buwenzheng.github.io/microexpression/`
- **Topics**
  > `microexpression` `facial-expression` `paul-ekman` `unmasking-the-face` `facs` `psychology` `obsidian` `react` `typescript` `tailwindcss` `vite` `github-pages`

---

## 核心功能体系

1. **全书知识体系（导读 + 第 1–9 章 + 结语与附录 1）**
   - 系统整理三类面部信号（静态 / 慢速 / 快速）、达尔文跨文化普遍性研究、6 种基本情绪的诱因与感受、社交表情掌控三法（修饰 / 调节 / 变换）以及识破“泄露与欺骗”的 4 大要素。
2. **三区面部蓝图交互解构器**
   - 针对惊讶、恐惧、厌恶（含轻蔑）、愤怒、快乐、悲伤六大基本情绪，提供「① 前额与眉毛 / ② 眼睛与眼睑 / ③ 下面部」三区高亮定位，附带可折叠的 FACS 动作单元（AU）科学延伸对照。
3. **章末微表情实战练习全覆盖**
   - 内嵌每章章末「实战练习」全区拆解、「表情制作」局部替换实验，以及第 4/6/8 章末《面部快闪练习·表情清单 1/2/3》。
4. **METT 范式微表情快闪与《识谎入门练习》**
   - 支持 `40ms / 100ms / 200ms / 500ms / 常驻` 多档曝光时长与常态基准遮罩，复刻《附录 2》54 张新面孔与《附录 3》双阶段判定流（一眨眼判断 → 二次判断 → 逐题对比解析）。
5. **数字化《附录 4》三区拼合实验室**
   - 自由拼合帕特丽夏 / 约翰的上、中、下面部区域，实时校验第 5 章厌恶肌肉协同冲突、第 6 章愤怒三区铁律等解剖学与语义规则。
6. **33 种混合情绪 6×6 矩阵与易混淆双图对比**
   - 一键对比「惊讶 vs 恐惧」「恐惧 vs 悲伤」「愤怒 vs 厌恶」「真笑 vs 假笑」等高频混淆对，支持全书原图图号检索。
7. **本地隐私《表情自检》工作台 & 混淆诊断报告**
   - 依据 8 种个性表情类型与 3 阶段自检法，支持本地浏览器摄像头抓拍/照片上传（零网络上传，上传图片自动 Canvas 压缩至 `≤480×640 JPEG`），自动统计一眨眼混淆矩阵并支持 JSON 学习档案导入/导出。
8. **随时随手笔记与 Obsidian Vault 一键迁移（`v1.1.0` 新增）**
   - **全局随手笔记抽屉**：在任意页面点击顶部 **「随手笔记」** 或按快捷键 `Alt + N` 呼出，自动关联当前章节与上下文，内置 Obsidian Callout 与三区观察模板。
   - **上下文一键摘录与错题复盘**：支持从章节小节（**「摘录到笔记」**）、快闪答案核对（**「记入错题/复盘笔记」**）、拼合实验判定（**「记录实验结论」**）直接将要点与原书图号写入笔记。
   - **三种迁移导出路径**：
     - 直接写入本地 Obsidian 仓库目录（基于浏览器 `showDirectoryPicker`）；
     - 打包下载 UTF-8 `.zip` 格式完整 Obsidian Vault（含 `00-微表情解析学习MOC.md`、个人随手笔记、可选附带全书章节知识体系卡片与 `01-快闪错题复盘.md`）；
     - 单篇笔记复制或导出为带 YAML Frontmatter 与 `[[双向链接]]` 的 `.md` 文件。
9. **大容量本地存储与无损旧数据迁移（`v1.2.0` 升级）**
   - 优先使用 **IndexedDB** 存储笔记、进度与自检照片（回退模式下兼容 `localStorage`），首次打开自动将旧版 `localStorage` 档案无损迁移并释放配额。
   - 不再静默忽略存储异常，写入失败时弹出顶部全局告警；可在 `#/analytics` 页面实时查看存储引擎状态、分项字节占用及浏览器同源配额。

---

## 技术栈与项目结构

- **前端框架**：React 19 + TypeScript 5.7 + React Router DOM 7（`HashRouter`）
- **样式与图标**：Tailwind CSS 4 + Lucide React
- **构建与测试**：Vite 6 + Vitest 3（`jsdom`）

```text
.
├── .github/workflows/deploy.yml       # GitHub Actions Tag 自动构建与 Pages 部署流水线
├── public/                            # 静态图片资源（原书图号与练习卡片，已随构建打包）
├── src/
│   ├── App.tsx                        # HashRouter 路由定义
│   ├── components/
│   │   ├── BlueprintInspector.tsx     # 三区面部蓝图交互解构器
│   │   ├── FlashStimulusEngine.tsx    # 快闪刺激引擎（多档曝光与双阶段作答）
│   │   ├── Layout.tsx                 # 全局导航与随手笔记入口
│   │   └── QuickNoteDrawer.tsx        # Alt+N 全局随手笔记抽屉
│   ├── data/                          # 原书章节、基本情绪、混合矩阵、图库、拼图与练习数据
│   ├── pages/                         # 各业务页面（总览/章节/快闪/矩阵/拼图/自检/笔记/诊断）
│   ├── store/                         # IndexedDB/localStorage 持久化迁移引擎、统计分析与单元测试
│   ├── types/microexpression.ts       # 核心领域模型与 StudyNote 类型定义
│   └── utils/                         # Obsidian 导出、纯 TS ZIP 生成与图片压缩工具及单元测试
├── index.html
├── package.json
└── vite.config.ts                     # 默认 base: '/microexpression/'（支持 VITE_BASE_PATH 覆盖）
```

---

## 本地开发与校验

```bash
npm install
npm run dev          # 启动本地开发服务器
npm run typecheck    # TypeScript 类型检查 (tsc --noEmit)
npm test -- --run    # 运行单元测试与数据完整性校验 (Vitest)
npm run build        # 类型检查并构建静态产物至 dist/
npm run preview      # 本地预览 dist/ 构建产物（路径前缀 /microexpression/）
```

如部署在独立根目录域名而非 `/microexpression/` 子路径，可在构建时指定 `VITE_BASE_PATH=/`：

```bash
VITE_BASE_PATH=/ npm run build
```

---

## GitHub Actions 版本化发布（Tag 触发）

本仓库通过 [.github/workflows/deploy.yml](.github/workflows/deploy.yml) 发布至 GitHub Pages：

- **触发条件**：仅推送 `v*` 格式版本 Tag（例如 `v1.1.0`），或在 GitHub Actions 页面手动触发 `workflow_dispatch`。
- **流水线步骤**：Node.js 22 环境下依次执行 `npm ci` → `npm run typecheck` → `npm test -- --run` → `npm run build` → 上传并部署 `dist/` 至 `github-pages` 环境。
- **仓库前置设置参考**：
  1. `Settings → Pages` 中 **Build and deployment → Source** 选择 **`GitHub Actions`**；
  2. `Settings → Environments → github-pages` 的 **Deployment branches and tags** 规则需添加允许的 Tag 模式（如 `v*`），否则带 Tag 的部署会被环境保护规则拦截。

### 发布新版本步骤

```bash
git add -A
git commit -m "docs/feat: ..."
git push origin main
git tag v1.1.1
git push origin v1.1.1
```

> **版权声明**：本项目仅用于个人学习与研究原著《微表情解析》知识体系之目的，不包含任何商业用途。原始 PDF 文件及中间处理目录已通过 `.gitignore` 排除，不会提交至远程仓库。
