import { defineConfig } from "astro/config";
import sitemap from "@astrojs/sitemap";

// 正式域名与线上保持一致；输出为纯静态文件，可部署到任意静态托管。
export default defineConfig({
  site: "https://shaunx.me",
  trailingSlash: "always",
  build: {
    format: "directory",
  },
  integrations: [
    sitemap({
      // 旧模板路径只做 301/跳转，不进入站点地图。
      filter: (page) =>
        !["/about/", "/blog/", "/contact/", "/pricing/"].some((path) =>
          page.endsWith(path),
        ),
    }),
  ],
  redirects: {
    // 保留旧模板留下的公开路径，避免旧书签与搜索引擎收录变成 404。
    "/about": "/",
    "/blog": "/",
    "/contact": "/support/",
    "/pricing": "/",
  },
});
