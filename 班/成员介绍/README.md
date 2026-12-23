# 成员介绍

> 每位成员一页，由本人自行维护，便于同学互相了解，也便于向用人单位推荐。完整名单与链接见[班级成员](../班级成员.md)。

## 交给 AI Agent（推荐）

1. 准备一份 `.md` 或 `.docx` 素材文件。
2. 图片单独放在同一个文件夹。
3. 把素材和下面的提示词一起交给豆包、DeepSeek、ZCode、Codex 或 Claude Code。
   提示词如下：

```text
请帮我提交成员介绍。
先读取 https://github.com/dujh22/THUCS53/blob/main/班/成员介绍/README.md 。
按其中的指引找到并读取 SKILL.md，再处理我上传的素材。
默认 dry-run：生成拟修改的文件、隐私检查结果和构建校验结果，先不要提交或推送。
未经我确认，不要推送或创建 PR。
```

SKILL.md：[GitHub 查看](https://github.com/dujh22/THUCS53/blob/main/.agents/skills/member-intro-submit/SKILL.md) · [raw 原文](https://raw.githubusercontent.com/dujh22/THUCS53/main/.agents/skills/member-intro-submit/SKILL.md)

如果 Agent 打不开链接，可以把 SKILL.md 的内容粘贴给它。

纯聊天 Agent 无法操作仓库时，至少应输出最终 Markdown、文件清单和手动提交步骤。

## 手动提交（不用 AI）

1. 在 GitHub 打开 [dujh22/THUCS53](https://github.com/dujh22/THUCS53)，点击 **Fork**。
   把仓库复制到自己的账号。
2. 在自己的 Fork 中新建或编辑 `班/成员介绍/<中文全名>.md`。
   第一行写 `# <中文全名>`。
3. 图片放在同一目录。
   命名为 `<中文全名>-xxx.png`，用相对路径引用，例如 `![说明](杜晋华-xxx.png)`。
4. 可选：更新 [班级成员](../班级成员.md) 中自己的主页链接。
5. 提交到自己的 Fork。
   然后点击 **Compare & pull request**。
6. 确认 **base repository** 为 `dujh22/THUCS53`、**base** 为 `main`。
   再创建 PR；合并后网站会在 1～2 分钟内自动更新。

## 隐私提醒

仓库和网站都是公开的。
请不要提交身份证号、手机号、宿舍地址等敏感信息。
联系方式建议只留工作邮箱。
