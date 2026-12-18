# 🪪 成员介绍

> 每位成员一页，由本人自行维护，便于同学互相了解，也便于向用人单位推荐。完整名单与链接见[班级成员](../班级成员.md)。

## 🧭 你需要做什么

1. **写介绍页**：编辑本目录下以自己姓名命名的文件 `班/成员介绍/姓名.md`（如 `杜晋华.md`）。内容、结构和风格都由你自己决定，可以写成简历、研究自述、作品集或任何你喜欢的形式。
2. **填主页链接**（可选）：在 `班/班级成员.md` 里，把自己所在行的「个人主页」「实验室主页」两列从 `—` 改成 `[主页](https://...)`。
3. **给仓库点个 ⭐ Star**：打开 [github.com/dujh22/THUCS53](https://github.com/dujh22/THUCS53)，点击右上角 **Star**。

修改合入 `main` 分支后，网站会在 1～2 分钟内自动更新，不需要你做任何部署。

## 🚀 方式一：在 GitHub 网页上直接改（推荐，无需安装任何东西）

适合绝大多数同学。只需要一个 GitHub 账号（没有的话在 [github.com/signup](https://github.com/signup) 注册），**不需要事先 Fork，也不需要申请权限**。

1. 登录 GitHub，打开自己的介绍页编辑链接（把最后的姓名换成你自己的）：
   `https://github.com/dujh22/THUCS53/edit/main/班/成员介绍/杜晋华.md`
   也可以进入 [班/成员介绍 目录](https://github.com/dujh22/THUCS53/tree/main/班/成员介绍)，点开自己的文件，再点右上角的 ✏️ 铅笔图标。
2. 第一次编辑时 GitHub 会提示 *"You need to fork this repository"*，点击 **Fork this repository**。GitHub 会自动在你的账号下复制一份仓库，你不需要手动操作 Fork。
3. 在编辑框里写内容，可以切到 **Preview** 预览效果。
4. 点击右上角绿色的 **Commit changes…**，简单写一句说明（如“更新杜晋华介绍页”），然后点 **Propose changes**。
5. 在接下来的页面点击 **Create pull request**（简称 PR），确认提交。
6. 等待管理员审核合并。合并后网站自动更新，你会在 GitHub 收到通知。

**修改主页链接**时同理，打开 [`班/班级成员.md` 的编辑页](https://github.com/dujh22/THUCS53/edit/main/班/班级成员.md)，用 `Ctrl/Cmd + F` 搜自己的名字，改掉对应行的 `—` 即可。

**上传图片**：进入 [班/成员介绍 目录](https://github.com/dujh22/THUCS53/tree/main/班/成员介绍)，点击 **Add file → Upload files**，把图片拖进去（建议命名为 `姓名-xxx.png`），同样走 Propose changes → Create pull request。然后在介绍页中用 `![说明](姓名-xxx.png)` 引用。

**如果名单里没有你**：在 [班/成员介绍 目录](https://github.com/dujh22/THUCS53/tree/main/班/成员介绍) 点 **Add file → Create new file**，文件名填 `姓名.md`，后续步骤同上。

## 💻 方式二：在本地用 Git 修改（熟悉 Git 的同学）

适合想在本地编辑器里写、或想先在本地预览网站效果的同学。

```bash
# 1. 在 GitHub 页面右上角点 Fork，复制仓库到自己账号下，然后克隆你的 Fork
git clone https://github.com/<你的用户名>/THUCS53.git
cd THUCS53

# 2. 新建分支并修改
git checkout -b intro-<姓名拼音>
# 编辑 班/成员介绍/<姓名>.md

# 3.（可选）本地预览网站，浏览器打开 http://127.0.0.1:8000/THUCS53/
pip install -r requirements.txt
scripts/build-site.sh serve

# 4. 提交并推送到你自己的 Fork
git add 班/成员介绍/
git commit -m "更新<姓名>介绍页"
git push origin intro-<姓名拼音>
```

推送后打开你 Fork 的 GitHub 页面，点击 **Compare & pull request → Create pull request** 即可。

之后再次修改前，先同步最新内容：在你 Fork 的 GitHub 页面点 **Sync fork → Update branch**，然后在本地执行 `git checkout main && git pull`。

## 🔑 方式三：成为协作者，直接推送（班委 / 长期维护者）

经常维护站点其他栏目的同学（如班委、支委），可以联系支书**杜晋华**，提供自己的 GitHub 用户名，申请加为仓库协作者（Collaborator）。接受邮件邀请后即可直接 `git clone https://github.com/dujh22/THUCS53.git` 并推送，不需要 Fork 和 PR。

!!! note "协作者注意"
    直接推送到 `main` 会立即触发网站重新部署，推送前请确认内容无误。建议推送前在本地运行 `scripts/build-site.sh build` 检查构建是否通过。

只修改自己介绍页的同学**不需要**申请协作者，用方式一即可。

## ❓ 常见问题

- **我不会写 Markdown？** 直接写纯文字也可以。常用语法：`## 小标题`、`- 列表`、`**加粗**`、`[链接文字](https://...)`。
- **提交后多久能看到？** PR 被合并后约 1～2 分钟网站自动更新。如果没看到变化，可以强制刷新页面（`Ctrl/Cmd + Shift + R`）。
- **能改别人的介绍页吗？** 请只修改自己的页面。如果发现别人的信息有误，可以提 [Issue](https://github.com/dujh22/THUCS53/issues) 或告诉本人。
- **不想用 GitHub？** 把写好的内容（Word、Markdown 或纯文字都行）发给支书代为更新。

!!! warning "注意隐私"
    本站和仓库都是公开的，任何人都能看到。介绍页里请不要填写身份证号、手机号、宿舍地址等敏感信息，联系方式建议只留工作邮箱。

## 📄 参考模板

不知道写什么的话，可以参考下面的结构。**这只是参考，不是必须遵循的格式**，按需增删即可。

```markdown
# 姓名

## 基本信息

- **年级 / 学位 / 专业**：
- **导师**：
- **研究方向**：
- **个人主页**：
- **实验室主页**：
- **联系邮箱**：

## 个人简介

## 代表性成果

## 求职意向
```
