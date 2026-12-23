/* global self, caches, fetch, Request, URL */
// Service worker của Jotly (ADR 0009). Plugin `jotly-service-worker` trong vite.config.ts thay hai hằng dưới lúc build.
// Chỉ giữ khung app: index.html và file tĩnh của bản build. KHÔNG giữ phản hồi API hay ảnh nhật ký: chúng ở tên miền
// khác nên không bao giờ đi qua nhánh nào ở dưới. Đừng thêm bộ nhớ đệm cho chúng.
const VERSION = '__VERSION__'
const FILES = ['__FILES__']

const PREFIX = 'jotly-shell-'
const CACHE = PREFIX + VERSION
// Có token trong đường dẫn và header riêng (public/_headers), hoặc không phải trang của app: luôn đi thẳng ra mạng.
const NETWORK_ONLY = /^\/(s|r|\.well-known)\//

async function store(cache, path) {
  // File trong /assets/ có mã băm nên dùng lại được bản trình duyệt đã tải; file khác phải lấy mới.
  const response = await fetch(new Request(path, { cache: path.startsWith('/assets/') ? 'default' : 'reload' }))
  const html = (response.headers.get('Content-Type') ?? '').includes('text/html')
  // Pages trả index.html (mã 200) cho file chưa có: giữ nhầm thì app hỏng tới bản sau. Bỏ lần cài này, trình duyệt thử lại.
  if (!response.ok || html !== (path === '/')) throw new Error(`Không tải được ${path}`)
  await cache.put(path, response)
}

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => Promise.all(FILES.map((path) => store(cache, path)))))
})

self.addEventListener('activate', (event) => {
  // Giữ thêm bản liền trước cho các tab còn mở bản cũ (chúng vẫn tải lười file cũ).
  event.waitUntil(
    caches.keys().then((keys) => {
      const old = keys.filter((key) => key.startsWith(PREFIX) && key !== CACHE)
      return Promise.all(old.slice(0, -1).map((key) => caches.delete(key)))
    }),
  )
})

// Người dùng bấm "Tải lại" (lib/appUpdate.ts); không tự đổi bản khi đang viết.
self.addEventListener('message', (event) => {
  if (event.data === 'skip-waiting') void self.skipWaiting()
})

self.addEventListener('fetch', (event) => {
  const { request } = event
  const url = new URL(request.url)
  if (request.method !== 'GET' || url.origin !== self.location.origin) return
  if (request.mode === 'navigate') {
    if (NETWORK_ONLY.test(url.pathname)) return
    event.respondWith(caches.match('/', { cacheName: CACHE }).then((hit) => hit ?? fetch(request)))
  } else if (url.pathname.startsWith('/assets/') || FILES.includes(url.pathname)) {
    event.respondWith(caches.match(url.pathname).then((hit) => hit ?? fetch(request)))
  }
})
