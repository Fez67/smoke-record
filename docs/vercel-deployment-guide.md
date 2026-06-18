# 烟量记录 Vercel 部署指南

最后更新：2026-06-19

本文面向第一次使用 Vercel 的用户，目标是把 GitHub 仓库 `Fez67/smoke-record` 部署成可以在手机浏览器打开并添加到主屏幕的 PWA。

## 1. 先理解部署后的形态

部署后会得到一个类似下面的 HTTPS 地址：

```text
https://smoke-record-xxxx.vercel.app
```

Vercel 托管的是 HTML、CSS、JavaScript、图标和 Service Worker。烟量记录仍保存在打开网站的浏览器本地，不会因为部署自动上传到 Vercel。

需要特别注意：

- 本地开发地址、Vercel Preview 地址和 Production 地址属于不同网站来源，数据彼此不共享。
- iPhone Safari、微信内置浏览器和电脑 Chrome 的数据也不共享。
- 正式开始长期记录前，应先确定 Production 地址。
- 从旧地址迁移数据时，使用应用内的 JSON 导出和导入。

## 2. 本项目需要的 Vercel 配置

导入仓库后确认以下设置：

| 项目 | 设置 |
| --- | --- |
| Git Repository | `Fez67/smoke-record` |
| Framework Preset | Vite |
| Root Directory | `./`，保持默认 |
| Build Command | `npm run build` |
| Output Directory | `dist` |
| Install Command | 自动检测，或 `npm install` |
| Node.js Version | 24.x |
| Environment Variables | 不需要 |

项目使用 `package-lock.json`，Vercel 会自动识别 npm。

当前应用通过 URL hash 切换页面，例如 `/#today` 和 `/#calendar`。浏览器发给服务器的路径始终是 `/`，因此当前不需要额外创建 `vercel.json` 重写规则。

## 3. 第一次部署

### 第一步：登录 Vercel

1. 打开 <https://vercel.com/new>。
2. 选择使用 GitHub 登录。
3. 首次登录时，按页面提示授权 Vercel 访问 GitHub。
4. 如果页面询问使用个人账户还是团队，个人自用项目选择自己的 Hobby 账户即可。

Hobby 方案适合非商业个人项目。不要主动开始付费 Pro 订阅；本项目不需要付费功能。

### 第二步：导入 GitHub 仓库

1. 在 “Import Git Repository” 区域找到 `Fez67/smoke-record`。
2. 点击仓库右侧的 “Import”。
3. 如果找不到仓库，点击 GitHub 权限配置入口，让 Vercel GitHub App 获得该仓库的访问权限，然后返回刷新。

### 第三步：检查构建设置

在部署确认页检查：

1. Project Name 可以使用 `smoke-record`。
2. Framework Preset 应识别为 `Vite`。
3. Root Directory 保持仓库根目录。
4. 展开 Build and Output Settings：
   - Build Command：`npm run build`
   - Output Directory：`dist`
   - Install Command：保持自动检测
5. Environment Variables 保持为空。
6. Node.js Version 如果页面提供选择，使用 `24.x`。

确认后点击 “Deploy”。

### 第四步：等待构建

正常流程会经历：

```text
Queued → Building → Ready
```

构建成功后，Vercel 会给出访问地址。第一次部署通常会成为 Production Deployment。

如果构建失败：

1. 打开失败的 Deployment。
2. 展开 Build Logs。
3. 找到第一条明确的红色错误，而不是只看最后一行。
4. 保存错误文本，再回到项目修复。

## 4. 上线后的验收

不要看到首页能打开就结束。至少完成以下检查：

- 今日、日历、统计、我的四个页面都能打开。
- 新增一条测试记录，刷新后记录仍存在。
- 编辑和删除测试记录正常。
- 明亮 / 暗色切换正常。
- JSON 可以导出。
- 页面没有横向滚动。
- 关闭网络后重新打开已访问过的应用，基础页面仍能加载。
- 重新联网后，新版本提示可以正常刷新。

检查完成后，可以清空测试数据或导入正式备份。

## 5. 安装到 iPhone 主屏幕

1. 使用 Safari 打开 Production 地址。
2. 点击底部分享按钮。
3. 选择“添加到主屏幕”。
4. 如果系统显示“作为网页 App 打开”，保持开启。
5. 点击“添加”。
6. 从主屏幕启动“烟量记录”，确认它以独立窗口打开。

不要使用微信内置浏览器完成安装。需要从微信收到链接时，先选择“在 Safari 中打开”。

## 6. 后续更新方式

仓库与 Vercel 连接后：

- 推送到默认生产分支 `main`：自动创建新的 Production Deployment。
- 推送到其他分支：自动创建 Preview Deployment。
- 每次部署都有独立 URL，可以在 Vercel Dashboard 的 Deployments 页面查看。

建议更新流程：

1. 本地修改。
2. 运行 `npm test`、`npm run lint`、`npm run build`。
3. 推送 GitHub。
4. 等待 Vercel 构建为 Ready。
5. 用手机检查新版本。

## 7. 回滚

如果新版本出现问题：

1. 打开 Vercel 项目。
2. 进入 Deployments。
3. 找到上一个正常的 Ready 部署。
4. 打开部署右侧菜单。
5. 选择 “Promote to Production”。

这会重新把生产地址指向旧版本，不需要重新构建。

## 8. 费用和公开访问

- Vercel Hobby 是免费方案，但仅允许非商业个人用途。
- 默认 Production 地址通常可以被知道地址的人公开访问。
- 本项目没有账号和服务器数据库；访问者看到的是空白的本地数据空间，不会看到你手机里的记录。
- Hobby 方案可以保护 Preview Deployment，但 Production 域名的访问保护属于更高方案能力。

## 9. 官方资料

- [Vite on Vercel](https://vercel.com/docs/frameworks/frontend/vite)
- [部署 Git 仓库](https://vercel.com/docs/git)
- [Vercel for GitHub](https://vercel.com/docs/git/vercel-for-github)
- [支持的 Node.js 版本](https://vercel.com/docs/functions/runtimes/node-js/node-js-versions)
- [管理部署](https://vercel.com/docs/deployments/managing-deployments)
- [Hobby 方案](https://vercel.com/docs/plans/hobby)
