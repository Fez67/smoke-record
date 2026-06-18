# 烟量记录

一个手机优先、仅在浏览器本地保存数据的个人烟量记录 PWA。项目用于记录每次抽烟的时间、原因、香烟类别、包装标称焦油量和备注，并通过今日状态、统计图表、日历与热力图辅助个人复盘。

> 本项目不是医学诊断工具，不提供烟草商品推荐，也不存在安全吸烟量。

## 功能

- 新增、编辑、删除和撤销最近新增记录
- 每日限额、超限提醒和超限日期标记
- 日 / 周 / 月 / 年统计
- 吸烟数量与包装标称焦油量双维度图表
- 月历、日期详情和近 365 天热力图
- 默认原因、自定义原因和最近输入历史
- JSON 完整备份与恢复、CSV 导出
- 明亮 / 暗色外观
- PWA 安装、更新提示和基础离线使用

## 技术栈

- Vite 7
- React 19
- TypeScript
- Tailwind CSS
- Recharts
- GSAP
- Vitest
- vite-plugin-pwa

## 本地运行

环境要求：Node.js 20.19 或更高版本，推荐使用当前 LTS 版本。

```bash
npm install
npm run dev
```

浏览器打开终端显示的本地地址。

## 质量检查

```bash
npm test
npm run lint
npm run build
```

生产构建输出到 `dist/`：

```bash
npm run preview
```

## 数据与隐私

- 记录默认保存在当前浏览器的 `localStorage`。
- Vercel 或其他静态托管服务只保存网站代码，不保存烟量记录。
- 不同浏览器、设备和域名之间不会自动同步数据。
- 清理浏览器数据、卸载浏览器或更换设备可能导致数据丢失。
- 建议定期在“我的 → 数据备份”中导出 JSON。

## 文档

- [产品需求与当前实现](docs/nicotine-counter-prd.md)
- [Vercel 部署指南](docs/vercel-deployment-guide.md)
- [V1 上线加固设计](docs/superpowers/specs/2026-06-18-v1-production-hardening-design.md)

## 部署

项目适合通过 GitHub 连接 Vercel 部署。当前配置不需要环境变量和后端服务：

- Framework Preset：Vite
- Build Command：`npm run build`
- Output Directory：`dist`
- Install Command：自动检测或 `npm install`

完整操作步骤见 [Vercel 部署指南](docs/vercel-deployment-guide.md)。
