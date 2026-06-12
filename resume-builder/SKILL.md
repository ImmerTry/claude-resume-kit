---
name: resume-builder
description: 把结构化简历数据(profile.json + 项目经历)填充进可选的 HTML 模板，用 Playwright 导出为 PDF/PNG 简历。当用户想生成/导出简历、做简历PDF、套用简历模板、把项目经历做成正式简历时使用。触发词：生成简历、导出简历PDF/PNG、简历模板、resume builder、make resume。可与 /resume-from-git 衔接(后者产出项目经历)。
argument-hint: [模板名(默认 11fresh)]
allowed-tools: Bash(node:*)
---

# 简历生成器（数据 → 模板 → PDF/PNG）

数据流：`profile.json`（个人/技能/工作/教育）+ `projects.json`（项目经历，来自 /resume-from-git）→ `build.js` 合成自包含 `dist/resume.html` → Playwright 导出 `dist/resume.pdf` 与 `dist/resume.png`。

## 数据契约

**profile.json**（用户固定信息，见 `profile.example.json`）：
`theme{primary,textColor,fontSize,lineHeight}`、`basics{name,title,meta[],phone,email,github,website,location,avatar}`、`skills[]`、`openSource[{name,period,desc}]`、`work[{company,period,bullets[]}]`、`education[{school,tags[],period,detail}]`。

**projects.json**（项目经历，数组）：`[{name, role, period, background, bullets[]}]`。bullets/background/skills 支持 `**粗体**`（渲染为主色加粗）。

## 步骤

1. **备好 profile.json**：若 `<skill>/profile.json` 不存在，复制 `profile.example.json` 为 `profile.json`；逐项与用户确认缺失/占位字段（姓名、电话、邮箱、教育、工作单位等 git 无法提供的信息），按用户回答补全后写回。**真实信息以用户为准，占位值(you@example.com 等)必须替换或询问。**

2. **备好 projects.json**：若用户想从 git 总结，先运行 `/resume-from-git <作者>` 得到项目经历，再按上面的 projects 契约转成 `projects.json` 写入 `<skill>/projects.json`（每个项目 → 一个对象，STAR 要点 → bullets[]）。已有则直接用。

3. **合成 HTML**：运行
   `node ${CLAUDE_SKILL_DIR}/scripts/build.js --template $ARGUMENTS`
   （`$ARGUMENTS` 为空时默认 `11fresh`）。可加 `--profile <path> --projects <path> --out <path>` 覆盖默认。输出 `dist/resume.html`。

4. **导出 PDF/PNG**（用本会话已连接的 Playwright MCP 浏览器工具）：
   - 用 **navigate** 打开 `file://${CLAUDE_SKILL_DIR}/dist/resume.html`（headless，宽 800，`waitUntil=networkidle` 以等头像等外链图片加载完）。
   - 用 **save_as_pdf** 导出：`format=A4, printBackground=true, margin=0`，输出 `dist/resume.pdf`（PDF 自动按 A4 分页，内容完整）。
   - 用 **screenshot** 导出 PNG：**先** evaluate 执行 `document.body.style.cssText='margin:0;padding:0;background:#fff'` 去掉预览灰底，**再**用 `fullPage=true, savePng=true` 截图。⚠️ **必须用 fullPage**——简历高度常达 2500–3500px、远超视口，用 `selector=".resume"` 截元素会被视口高度截断、丢失底部内容。
   - 默认两者都出（PDF 优先）；用户只要其一则按需。
   - 导出后**务必读取生成的 PNG 自检**：确认从头部一直到最后一个区块（教育背景）完整、头像正常显示。

## 模板扩展
新增风格 = 新建 `templates/<名字>/`，内含 `template.js`（导出 `render(data)→body HTML`）与 `style.css`（用 `var(--primary/--text/--fs/--lh)`，主题由 build 注入）。数据契约不变，渲染逻辑各自实现。已内置：`11fresh`（清新单栏，主色 #790FAE）。

## 约定
- 文件 UTF-8 无 BOM；不编造业务数据，量化指标缺失就询问或留空。
- `profile.json` / `projects.json` / `dist/` 为用户数据，随用随改。
