# 银河几何科技 · 官网

银河几何科技（Shaun Software）的独立软件工作室官网，也是首款产品「命运之旅 DestinyFlight」的官方产品站。

设计语言来自 `D:\Dev\shaunxsoftwave\demo\shaunx.me`：奶油纸张底色、墨色描边与硬投影、琥珀黄高亮、像素字标和手绘感的像素场景。内容来自正在使用的 `D:\Dev\shaunxsoftwave`，保留了完整的真实产品介绍、截图、常见问题、隐私政策、数据许可与联系方式。新站独立放在本仓库，原目录未被改写。

## 页面

| 地址 | 说明 |
| --- | --- |
| `/` | 工作室主页：像素程序员桌面、双语标识、我们的应用、在意的事、来信 |
| `/destinyflight/` | 命运之旅产品站：双机界面、三步揭晓、六项功能、可点击播放的实机界面、数据说明 |
| `/support/` | 支持与联系：amber 联系卡、出品方信息、6 条常见问题、上架进度 |
| `/privacy/` | 隐私政策：10 个章节、目录、生效日期与完整政策正文 |
| `/data/` | 数据来源与许可：4 类来源、版本表、处理方式、ODbL、署名 |
| `/404.html` | 定制的「这一站不停车」404 页面 |

旧模板地址 `/about`、`/blog`、`/pricing` 跳转到首页，`/contact` 跳转到支持页。原首页里的命运之旅内容已迁移到独立的 `/destinyflight/`，主页应用卡的「了解更多」直接指向它，不再跳回自己。

## 品牌与字体

- **中文品牌名：银河几何科技。** 所有面向中文访客的正文、标题、描述、manifest、结构化数据与分享图都已更新；英文名 `Shaun Software` 仅保留为英文标识、英文 alt、`alternateName` 与软件名 `Shaun Software` 的出处说明。法律主体、开发者署名、邮箱 `support@shaunx.me` 与域名不在此次改名范围内，保持原文。
- **英文像素字标不改。** [黑色字标](public/logo-black.png) 与 [白色字标](public/logo-white.png) 与原站逐字节一致，校验值记录在 [verify.mjs](scripts/verify.mjs) 中。
- **新增中文标识。** 设计源文件取自 `D:\Dev\logo\logo.svg`，原样保存在 [logo-cn.source.svg](src/assets/brand/logo-cn.source.svg)。中文主标题与英文副标题使用得意黑 Smiley Sans Oblique。生产版本 [logo-cn.svg](public/logo-cn.svg) 将两段文字转为轮廓路径，不依赖访客设备是否安装字体，放大不会失真。
- **得意黑字体。** 使用官方 v2.0.1 发布包（`https://atelier-anchor.com/downloads/smiley-sans-v2.0.1.zip`）中的 `SmileySans-Oblique.ttf.woff2`，以 `Smiley Sans` 自托管于 [fonts](public/fonts)，用于中文标识与页脚品牌签名。许可见 [SmileySans-LICENSE.txt](public/fonts/SmileySans-LICENSE.txt)（SIL OFL 1.1）。官方字体文件未被修改。
- 西文字体 Bricolage Grotesque、Inter 同样自托管，各自许可见 [fonts](public/fonts)。站点不请求 Google Fonts 或任何第三方字体 CDN。

页头在桌面与平板并排展示英文像素字标和中文标识；在窄屏以中文标识为主，保证 320px 宽度下也与「联系我们」按钮互不挤压。页脚用得意黑显示中文品牌名。中英文品牌关系同时写入首页与产品页 JSON-LD 的 `alternateName`。

重新生成中文字标轮廓（需 Python 3、`pip install fonttools brotli`）：

```bash
python scripts/outline_logo.py
```

## 开发

环境：Node.js 22.12+、npm。技术栈为 Astro 7 静态输出、原生 CSS 设计系统、少量原生 JavaScript；没有前端框架运行时、数据库、Cookie 或统计脚本。

```bash
npm install
npm run dev       # 本地开发，默认 http://localhost:4321
npm run build     # astro check + 静态构建到 dist/
npm run preview   # 预览 dist/
```

常用脚本：

| 命令 | 作用 |
| --- | --- |
| `npm run check` | Astro / TypeScript 诊断 |
| `npm run build` | 先诊断再构建生产文件 |
| `npm run verify` | 浏览器冒烟测试、交互回归与 axe 无障碍扫描 |
| `npm run og` | 用真实字体与标识重新生成两张 1200×630 分享图 |

`npm run verify` 默认访问 `http://127.0.0.1:4321`，所以请先启动 `npm run preview -- --host 127.0.0.1 --port 4321`。设置 `CHROME_PATH` 可指定本机浏览器；CI 中由 `.github/workflows/ci.yml` 自动执行。设置 `VERIFY_SCREENSHOTS=1` 会同时更新 `docs/screenshots/` 的整页预览。

## 内容维护

- **新增应用**：在 [apps.ts](src/data/apps.ts) 增加一项，图标与场景图放入 `public/images/`。首页自动渲染新卡片；带独立产品页时把 `href` 指过去。
- **产品文案**：步骤在 [ProductSteps.astro](src/components/product/ProductSteps.astro)，六项功能在 [ProductFeatures.astro](src/components/product/ProductFeatures.astro)，截图与动图在 [ProductScreens.astro](src/components/product/ProductScreens.astro)。
- **支持与隐私**：分别改 [support.astro](src/pages/support.astro) 与 [privacy.astro](src/pages/privacy.astro)。隐私正文来自原站 2026-12-16 生效版本；改正文时同步 App 内说明与生效日期。产品页、支持页的 JSON-LD 也包含对应品牌主体。
- **数据许可**：页面在 [data.astro](src/pages/data.astro)，产品页的摘要卡在 [ProductData.astro](src/components/product/ProductData.astro)。版本数字来自原站 `DATA.md`，更新数据版本时两处一起改。
- **动图与静态海报**：`public/shots/*.gif` 来自原站；同名 `*-poster.webp` 是提取的真实界面定格。页面默认只加载几十 KB 的海报，访客点「播放」后才加载动图，再点「暂停」恢复海报；禁用 JavaScript 时仍是完整可读的静态展示。
- **字体子集**：西文字体只取 Fontsource 的 Latin 可变字体；中文正文使用系统中文字体栈，得意黑只承担品牌展示。

## 质量与可访问性

- 语义化地标、跳转到主要内容链接、单一 `h1`、可见焦点、键盘可操作的 FAQ 与演示按钮。
- 装饰性 SVG 均 `aria-hidden`，按钮的可访问名称包含可见文字（已通过 axe `label-content-name-mismatch` 检查）。
- 尊重 `prefers-reduced-motion`；打印样式隐藏导航与页脚。
- 动态效果为渐进增强；无 JavaScript 时所有正文、政策、FAQ（原生 `details`）与静态截图依然存在。
- 没有 Vue/React 等框架运行时依赖，只有产品页一个很小的原生脚本。
- 每次构建生成 sitemap、robots、canonical、Open Graph、Twitter Card、JSON-LD、manifest 与 404。
- 原站只读参考：外层 `D:\Dev\shaunxsoftwave` 的 Git 状态不因本项目改动（构建曾在其中生成被忽略的临时产物）。

## 部署

详细步骤、Vercel 配置、域名与缓存说明、回滚见 [部署说明](docs/DEPLOYMENT.md)。简言之：推送到 Git 远端 → 导入 Vercel → `npm run build` → 输出 `dist/`。仓库提供 [vercel.json](vercel.json) 安全响应头与静态资源长缓存，以及 GitHub Actions CI。

## 目录速览

```text
public/                 直接发布的静态资源
  fonts/                Smiley Sans、Bricolage Grotesque、Inter 与许可
  images/               像素场景、图标
  shots/                GIF 与 WebP 静态海报
  logo-black.png        原英文黑色像素字标（未改）
  logo-white.png        原英文白色像素字标（未改）
  logo-cn.svg           新中文标识（轮廓化，自包含）
  og*.jpg               品牌分享卡片
src/
  assets/brand/         中文标识设计源文件
  components/           Header、Footer、CTAs、图标、产品区块
  data/apps.ts          应用清单
  layouts/BaseLayout    SEO、JSON-LD、全局框架
  pages/                页面与产品站
  styles/               全局设计 token 与文档排版
scripts/
  outline_logo.py       字体轮廓化构建脚本
  generate-og.mjs       品牌分享图生成
  verify.mjs            浏览器回归与无障碍检查
docs/                   部署说明、截图
```

## 素材出处

英文品牌字标、应用图标、真机界面截图与 App 文案来自 `D:\Dev\shaunxsoftwave`；像素桌面、旅行场景来自其 `demo\shaunx.me`；新的中文星轨标识来自 `D:\Dev\logo\logo.svg`，字体来自 atelierAnchor 的官方得意黑 v2.0.1。原项目的 GPL 许可证未被用于新仓库的代码授权；新仓库代码与第三方字体许可各自独立，发布前如需为代码选择许可证请由项目所有者决定。
