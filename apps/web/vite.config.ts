/// <reference types="vitest/config" />
import { createHash } from 'node:crypto'
import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'

const src = fileURLToPath(new URL('./src', import.meta.url))
const shared = fileURLToPath(new URL('../../shared', import.meta.url))

// Font dùng ngay ở màn đầu (Commissioner biến thiên: một file cho cả chữ thường và tiêu đề): tải cùng lúc với JS thay
// vì chờ trang vẽ xong mới phát hiện (LCP).
const PRELOAD_FONTS = [/commissioner-vi-/]

function preloadFonts(): Plugin {
  return {
    name: 'jotly-preload-fonts',
    apply: 'build',
    transformIndexHtml(_html, ctx) {
      const files = Object.keys(ctx.bundle ?? {}).filter((f) => f.endsWith('.woff2') && PRELOAD_FONTS.some((re) => re.test(f)))
      return files.map((f) => ({
        tag: 'link',
        attrs: { rel: 'preload', href: `/${f}`, as: 'font', type: 'font/woff2', crossorigin: '' },
        injectTo: 'head' as const,
      }))
    },
  }
}

// File trong public/ mà khung app cần khi mất mạng.
const SHELL_PUBLIC = ['favicon.svg', 'icon-192.png', 'manifest.webmanifest']
// Bộ giải mã HEIC (~3 MB) chỉ dùng khi thêm ảnh, mà thêm ảnh thì cần mạng.
const SHELL_MAX_BYTES = 1_000_000

/** Ghi dist/sw.js từ src/sw.js: điền danh sách file của bản build này và mã phiên bản (đổi khi bất kỳ file nào đổi). */
function serviceWorker(): Plugin {
  return {
    name: 'jotly-service-worker',
    apply: 'build',
    writeBundle({ dir }, bundle) {
      const out = dir!
      const assets = Object.keys(bundle).filter((f) => f.startsWith('assets/') && readFileSync(join(out, f)).length < SHELL_MAX_BYTES)
      const source = readFileSync(join(src, 'sw.js'), 'utf8')
      const hash = createHash('sha256').update(source).update(assets.sort().join())
      for (const f of ['index.html', ...SHELL_PUBLIC]) hash.update(readFileSync(join(out, f)))
      // '/' chứ không phải '/index.html': Pages chuyển hướng /index.html về /, mà bản chuyển hướng không dùng để mở trang được.
      const files = ['/', ...[...SHELL_PUBLIC, ...assets].map((f) => `/${f}`)]
      writeFileSync(
        join(out, 'sw.js'),
        source.replace("'__VERSION__'", () => JSON.stringify(hash.digest('hex').slice(0, 12))).replace("['__FILES__']", () => JSON.stringify(files)),
      )
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss(), preloadFonts(), serviceWorker()],
  resolve: {
    alias: {
      '@': src,
      // Giới hạn và danh mục dùng chung với backend (limits.json, icons.json, flag_colors.json)
      '@shared': shared,
    },
  },
  build: {
    // Font nhỏ (logo, ~3 KB) không nhúng vào CSS: CSS chặn vẽ trang, còn file font tải song song và được cache riêng.
    // "v2": bỏ hẳn các đường dẫn cũ mà trình duyệt có thể đang giữ bản sai tới một năm (sự cố 24/12/2026).
    assetsDir: 'assets/v2',
    assetsInlineLimit: (file) => (file.endsWith('.woff2') ? false : undefined),
  },
  server: {
    port: 5173,
    strictPort: true,
    // Chỉ cho dev server đọc thư mục dự án và shared/, không mở rộng ra cả repo.
    fs: { allow: ['.', shared] },
  },
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    include: ['src/**/*.test.{ts,tsx}'],
    // Test render cả màn (dùng userEvent) có thể quá 5 s mặc định khi cả bộ chạy song song trên máy chậm.
    testTimeout: 15_000,
  },
})
