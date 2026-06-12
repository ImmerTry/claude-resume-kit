# claude-resume-kit

一套用于 **Claude Code** 的简历工具集（Skills）：从 Git 提交自动总结项目经历，再渲染成可直接投递的 PDF / PNG 简历。

包含两个既可独立使用、也可串联的 Skill：

| Skill | 作用 |
|---|---|
| **`/resume-from-git`** | 分析指定目录下某作者的 Git 提交历史，提炼成简历用的项目经历（项目名 / 背景 / 角色职责 / 技术栈亮点） |
| **`/resume-builder`** | 把结构化简历数据（个人信息 + 项目经历）填入 HTML 模板，用 Playwright 导出为 PDF / PNG |

## 效果预览

> 使用脱敏示例数据（`profile.example.json` + `projects.example.json`）生成的 `11fresh` 模板效果：

![11fresh 模板效果预览](docs/demo.png)

## 流水线

```
某 git 仓库目录 ──/resume-from-git──▶ projects.json
                                          │
        个人信息 profile.json ────────────┤
                                          ▼
                              /resume-builder (build.js)
                                          ▼
              dist/resume.html ──Playwright──▶ resume.pdf / resume.png
```

## 安装

这两个是 Claude Code 的个人 Skill，复制到你的 skills 目录即可：

```bash
git clone https://github.com/ImmerTry/claude-resume-kit.git
cp -r claude-resume-kit/resume-from-git  ~/.claude/skills/
cp -r claude-resume-kit/resume-builder   ~/.claude/skills/
```

新开一个 Claude Code 会话后，`/resume-from-git`、`/resume-builder` 即可使用。

## 依赖

- **Node.js** — 运行 `build.js` 与 `collect.sh` 内的解析逻辑
- **Git** — `resume-from-git` 读取提交历史
- **Playwright MCP** — `resume-builder` 导出 PDF / PNG（使用 Claude Code 已连接的 Playwright 浏览器工具）

## 快速开始

```text
# 1) 从某目录的 git 提交总结项目经历（支持识别同一作者的多个邮箱别名）
/resume-from-git <你的 git 作者名> [目录，默认当前目录]

# 2) 准备个人信息
cp ~/.claude/skills/resume-builder/profile.example.json \
   ~/.claude/skills/resume-builder/profile.json
#   编辑 profile.json：姓名 / 联系方式 / 教育 / 工作经历
#   项目经历写入 projects.json（可参考 projects.example.json，或由上一步生成）

# 3) 生成并导出简历
/resume-builder            # 默认模板 11fresh，输出 dist/resume.pdf 与 resume.png
```

## 数据与隐私

- `profile.json`、`projects.json`、`projects.full.json`、`dist/` 等含**个人真实信息**的文件已被 `.gitignore` 排除，**不会进入版本库**。
- 仓库只提供脱敏示例：`profile.example.json`、`projects.example.json`。

## 模板扩展

新增风格 = 在 `resume-builder/templates/<名字>/` 下放：

- `template.js` — 导出 `render(data)`，返回简历 body 的 HTML 字符串
- `style.css` — 使用 `var(--primary / --text / --fs / --lh)` 主题变量，主题由 `build.js` 注入

数据契约不变，渲染逻辑各模板自行实现。内置模板：`11fresh`（清新单栏，主色 `#790FAE`）。

## 致谢

`11fresh` 模板的视觉风格参考自 [CodeCV](https://www.codecvcv.com) 的同名在线简历模板。

## License

[MIT](./LICENSE) © 2026 ImmerTry
