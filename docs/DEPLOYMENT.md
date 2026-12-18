# 部署说明

这个项目是纯静态输出：`npm run build` 生成 `dist/`，不需要 Node 服务、数据库或环境变量。当前线上使用的托管平台是 Vercel，仓库内已准备好 `vercel.json` 与 GitHub Actions CI。

## 上线前检查

```bash
npm ci
npm run build
npm run preview -- --host 127.0.0.1 --port 4321
# 另开一个终端
npm run verify
```

`npm run verify` 会启动本机 Chrome/Edge，对 5 个正式页面在 1440 / 768 / 390 / 320 四种宽度下检查：状态码、元数据、中文品牌、控制台、图片、横向溢出、内部链接、旧地址跳转、演示动图交互、FAQ、隐私目录和 axe 无障碍规则（含 WCAG 2.2 AA）。可用 `CHROME_PATH` 指定浏览器，用 `SITE_URL` 指向其他预览地址。

## Vercel

1. 把本仓库推送到你自己的 Git 远端（目前本地仓库没有配置新的 remote，也没有替你推送）。
2. 在 Vercel 新建项目并导入仓库。框架会自动识别为 Astro，也可沿用 `vercel.json` 中的 `npm run build` 与 `dist`。
3. Node.js 使用 22 或更高版本（`package.json` 要求 `>=22.12.0`），安装命令 `npm install` 或 `npm ci`。
4. 先部署到预览地址，逐页确认，再提升为 Production。
5. 域名与 HTTPS 在 Vercel Project → Settings → Domains 中管理，Cloudflare DNS 保持现有代理配置即可。

### 域名与 canonical 的一个注意点

代码里的站点 URL 沿用现有站的 `https://shaunx.me`（见 `astro.config.mjs`、canonical、站点地图和 JSON-LD）。实测线上 `shaunx.me` 目前会 308 跳转到 `www.shaunx.me`。上线时请在 Vercel 选定唯一主域名，让主域名直接返回 200，另一边做 301/308，避免 canonical 指向一个还要再跳转的地址：

- 如果主域名定为 `https://shaunx.me`：把 Vercel 的 www 域名设为跳转到 apex，保持当前 `site` 配置。
- 如果主域名定为 `https://www.shaunx.me`：把 `astro.config.mjs` 的 `site` 以及 `scripts/generate-og.mjs`、`src/layouts/BaseLayout.astro` 内写死的 `https://shaunx.me` URL 一并改成 `https://www.shaunx.me`，重新构建与测试。

`vercel.json` 设置了安全响应头，并给带内容哈希的 `/_astro/*` 与字体 `/fonts/*` 设置一年 immutable 缓存。HTML 保持平台默认的短缓存/重新验证策略，所以每次部署后首页与政策页会及时更新。

## 其他静态托管

`dist/` 可直接上传到 Cloudflare Pages、Netlify、对象存储 + CDN 或任意 Nginx：

- 构建命令：`npm run build`
- 输出目录：`dist`
- 404 文件：`dist/404.html`
- 目录式路由：`/support/` → `dist/support/index.html`，其他页面同理
- 旧的 `/about`、`/blog`、`/pricing`、`/contact` 由 Astro 生成跳转页；若平台支持服务端重定向，可在 CDN 将它们 301 到首页或支持页
- 建议像 `vercel.json` 一样给静态资源加长缓存、给 HTML 设置可重新验证

## 回滚

每次上线对应一个 Git 提交或 Vercel Deployment。出现问题时在托管平台 Promote 上一个正常部署，或在 Git 中 revert 对应提交后重新构建即可。`dist/` 与 `node_modules/` 不入库，任何一次部署都可以由提交和 lockfile 重建。
