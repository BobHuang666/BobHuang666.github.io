import { fileURLToPath, URL } from 'node:url'
import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import { assistantProxy } from './scripts/assistant-plugin'
import { VitePWA } from 'vite-plugin-pwa'
import { sitemap } from './scripts/sitemap-plugin'
import { sharePages } from './scripts/share-plugin'

const SITE_URL = 'https://blog.bobhuang.cn/'

// HashRouter 共用一个 HTML。首访只预取当前路由的静态依赖，其余交给 Vite 动态导入。
function routeModulePreload(): Plugin {
  return {
    name: 'route-module-preload',
    transformIndexHtml: {
      order: 'post',
      handler(html, ctx) {
        if (!ctx.bundle) return html
        const chunks = Object.values(ctx.bundle).filter(c => c.type === 'chunk')
        const byFile = new Map(chunks.map(c => [c.fileName, c]))
        const routes: Record<string, string[]> = {}
        for (const chunk of chunks) {
          if (!chunk.isDynamicEntry || !chunk.facadeModuleId?.includes('/src/features/')) continue
          const name = chunk.facadeModuleId.split('/').pop()?.replace(/\.tsx$/, '')
          if (!name || !/Page$|^Year\d+$/.test(name)) continue
          const files = new Set<string>()
          function visit(file: string) {
            if (files.has(file) || html.includes('"/' + file + '"')) return
            files.add(file)
            byFile.get(file)?.imports.forEach(visit)
          }
          visit(chunk.fileName)
          routes[name] = [...files]
        }

        const hints = `<script>
          (() => {
            const path = location.hash.slice(1).split('?')[0] || '/';
            function hint(url, as) {
              const link = document.createElement('link');
              link.rel = as ? 'preload' : 'modulepreload';
              if (as) link.as = as;
              if (as !== 'image') link.crossOrigin = 'anonymous';
              link.href = url;
              document.head.appendChild(link);
            }
            if (path === '/') {
              hint('/static/img/transfer-station.webp', 'image');
              return;
            }
            const routes = ${JSON.stringify(routes)};
            const names = {
              '/profile':'ProfilePage', '/friends':'FriendsPage', '/fandom':'FandomPage',
              '/travel':'TravelPage', '/blog':'BlogPage', '/year/2026':'Year2026',
              '/research/multi-uav-isac':'UavPaperPage', '/500':'ServerErrorPage',
            };
            const name = path.startsWith('/blog/') ? 'BlogDetailPage' :
              path.startsWith('/projects/') ? 'ProjectDetailPage' : names[path];
            for (const file of routes[name] || []) hint('/' + file);
            if (path === '/travel') hint('/static/geo/china-cities.json', 'fetch');
          })();
        </script>`
        return html.replace('</head>', hints + '\n  </head>')
      },
    },
  }
}

/**
 * 把入口 CSS 内联进 HTML：CSS 只有几 KB gzip，单独请求却阻塞所有
 * 页面的首次渲染。文件照常产出，PWA precache 不受影响。
 */
function inlineEntryCss(): Plugin {
  return {
    name: 'inline-entry-css',
    transformIndexHtml: {
      order: 'post',
      handler(html, ctx) {
        if (!ctx.bundle) return html
        let out = html
        for (const item of Object.values(ctx.bundle)) {
          if (item.type !== 'asset' || !item.fileName.endsWith('.css')) continue
          const css = typeof item.source === 'string' ? item.source : Buffer.from(item.source).toString('utf-8')
          // 仅内联被 <link> 引用的入口 CSS；路由级 CSS（如 BlogDetailPage）保持按需加载
          const escaped = item.fileName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
          const linkRe = new RegExp(`[ \\t]*<link rel="stylesheet"[^>]*href="/${escaped}"[^>]*>\\n?`)
          if (linkRe.test(out)) {
            out = out.replace(linkRe, `    <style>${css}</style>\n`)
          }
        }
        return out
      },
    },
  }
}

// https://vitejs.dev/config/
export default defineConfig({
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  plugins: [
    react(),
    assistantProxy(),
    routeModulePreload(),
    inlineEntryCss(),
    sharePages(SITE_URL),
    sitemap({
      siteUrl: SITE_URL,
      routes: [
        '/',
        '/profile',
        '/blog',
        '/friends',
        '/fandom',
        '/travel',
        '/year/2026',
        '/research/multi-uav-isac',
      ],
    }),
    VitePWA({
      registerType: 'autoUpdate',
      injectRegister: false,
      // 新 SW 安装后立即接管，无需等待用户刷新
      includeAssets: ['static/img/red-logo.ico', 'static/img/avatar.jpg'],
      manifest: {
        name: 'Bob 的小站 · Bob Huang',
        short_name: 'Bob 的小站',
        description: 'Bob Huang 的个人小站，分享算法竞赛、全栈开发和人工智能项目，也记录旅行和日常生活。',
        theme_color: '#171222',
        background_color: '#f5f4fa',
        display: 'standalone',
        start_url: '/',
        icons: [
          {
            src: '/static/img/avatar.jpg',
            sizes: '192x192',
            type: 'image/jpeg',
            purpose: 'any',
          },
          {
            src: '/static/img/avatar.jpg',
            sizes: '512x512',
            type: 'image/jpeg',
            purpose: 'any',
          },
        ],
      },
      workbox: {
        // mode: 'development' 可规避 workbox-build terser 插件在 rollup 环境中的冲突
        mode: 'development',
        disableDevLogs: true,
        // 关闭默认 navigateFallback，导航交由下方自定义 NetworkFirst 处理
        navigateFallback: undefined,
        // SW 安装后立即激活并接管
        skipWaiting: true,
        clientsClaim: true,
        cleanupOutdatedCaches: true,
        // 项目图和唱片墙仅在浏览时缓存，避免首次安装下载所有素材。
        globPatterns: ['**/*.{ico,png,svg,jpg,jpeg,webp,avif}'],
        globIgnores: ['img/projects/**', 'img/fandom/wall/**', 'share/**'],
        maximumFileSizeToCacheInBytes: 3 * 1024 * 1024,
        runtimeCaching: [
          // ① 导航请求（HTML）：NetworkFirst，离线时返回缓存
          {
            urlPattern: ({ request }: { request: Request }) => request.mode === 'navigate',
            handler: 'NetworkFirst',
            options: {
              cacheName: 'pages-cache',
              // 仅网络失败时回退缓存；no-store 跳过浏览器缓存，始终取最新 HTML
              // fetchOptions 在 Workbox 运行时合法，但 @types/node 的 RequestInit 未声明 cache 字段，做最小断言
              fetchOptions: { cache: 'no-store' } as unknown as RequestInit,
              expiration: { maxEntries: 30, maxAgeSeconds: 60 * 60 * 24 },
              cacheableResponse: { statuses: [0, 200] },
            },
          },
          // ② GitHub REST API：NetworkFirst，30 分钟缓存
          {
            urlPattern: /^https:\/\/api\.github\.com\/.*/i,
            handler: 'NetworkFirst',
            options: {
              cacheName: 'github-api-cache',
              networkTimeoutSeconds: 8,
              expiration: { maxEntries: 20, maxAgeSeconds: 60 * 30 },
              cacheableResponse: { statuses: [0, 200] },
            },
          },
          // ③ GitHub 贡献热力图 API：NetworkFirst，6 小时缓存
          {
            urlPattern: /^https:\/\/github-contributions-api\.jogruber\.de\/.*/i,
            handler: 'NetworkFirst',
            options: {
              cacheName: 'github-contributions-cache',
              networkTimeoutSeconds: 8,
              expiration: { maxEntries: 5, maxAgeSeconds: 60 * 60 * 6 },
              cacheableResponse: { statuses: [0, 200] },
            },
          },
          // ④ 外部字体（Google Fonts / CDN）：StaleWhileRevalidate
          {
            urlPattern: /^https:\/\/fonts\.(googleapis|gstatic)\.com\/.*/i,
            handler: 'StaleWhileRevalidate',
            options: {
              cacheName: 'google-fonts-cache',
              expiration: { maxEntries: 10, maxAgeSeconds: 60 * 60 * 24 * 365 },
              cacheableResponse: { statuses: [0, 200] },
            },
          },
          {
            urlPattern: /\/assets\/.*\.(js|css)$/i,
            handler: 'NetworkFirst',
            options: {
              cacheName: 'assets-cache',
              expiration: { maxEntries: 150, maxAgeSeconds: 60 * 60 * 24 * 30 },
              cacheableResponse: { statuses: [0, 200] },
            },
          },
          // 作品和艺人图片没有版本号，命中时在后台刷新。
          {
            urlPattern: /\/img\/(?:projects|fandom\/wall)\/.*/i,
            handler: 'StaleWhileRevalidate',
            options: {
              cacheName: 'project-images',
              expiration: { maxEntries: 48, maxAgeSeconds: 60 * 60 * 24 * 30 },
            },
          },
          // ⑥ 本站静态图片（/static/img/）：CacheFirst，30 天
          {
            urlPattern: /\/static\/img\/.*/i,
            handler: 'CacheFirst',
            options: {
              cacheName: 'static-images-cache',
              expiration: { maxEntries: 50, maxAgeSeconds: 60 * 60 * 24 * 30 },
              cacheableResponse: { statuses: [0, 200] },
            },
          },
          // ⑦ 地图底图数据（/static/geo/*.json）：CacheFirst，30 天
          {
            urlPattern: /\/static\/geo\/.*\.json$/i,
            handler: 'CacheFirst',
            options: {
              cacheName: 'geo-data-cache',
              expiration: { maxEntries: 5, maxAgeSeconds: 60 * 60 * 24 * 30 },
              cacheableResponse: { statuses: [0, 200] },
            },
          },
        ],
      },
    }),
  ],
  optimizeDeps: {
    exclude: ['lucide-react'],
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          // 按真实模块路径分组，涵盖 JSX runtime、CommonJS 代理和辅助代码。
          // 否则共享运行时可能被并入文章或动画分包，导致首页被动加载这些依赖。
          if (/\/node_modules\/(react|react-dom|react-router|react-router-dom|scheduler)\//.test(id)
              || id.includes('commonjsHelpers.js')) return 'react-vendor'
          if (id.includes('/node_modules/framer-motion/')) return 'motion'
          if (/\/node_modules\/(react-markdown|remark-[^/]+|rehype-[^/]+)\//.test(id)) return 'markdown'
          if (id.includes('/node_modules/katex/')) return 'katex'
        },
      },
    },
  },
})
