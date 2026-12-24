import type { Score } from '@/lib/catalog'
import { coverTiles, type MonthScores } from './recap'
import { TILE_SHAPES, tileTurn, type TileFill } from './tiles'

/** Khổ ảnh (px) và số cột ô trên bìa: khổ càng cao càng ít cột. */
export const FORMATS = {
  portrait: { width: 1080, height: 1350, columns: 6 },
  story: { width: 1080, height: 1920, columns: 5 },
  square: { width: 1080, height: 1080, columns: 7 },
} as const
export type CoverFormat = keyof typeof FORMATS

const MAX_BOOK = 860
const SPINE = 0.06 // theo bề ngang cuốn sổ
const HEAD = 0.225
const FOOTER = 60
const STROKE = 3
const SHADOW = 14

/** Đặt cuốn sổ vào giữa khoảng trống phía trên chân ảnh, thu nhỏ khi nhiều hàng để không tràn. */
export function coverLayout(format: CoverFormat, tileCount: number, columns: number, withText: boolean) {
  const { width, height } = FORMATS[format]
  // Story chừa đầu và cuối ảnh cho nút của ứng dụng đăng.
  const top = format === 'story' ? 224 : 72
  const footerY = height - (format === 'story' ? 200 : 72) - FOOTER
  const room = footerY - 56 - top
  const rows = Math.ceil(tileCount / columns)
  const ratio = (withText ? HEAD : 0) + (rows * (1 - SPINE)) / columns
  const w = Math.min(MAX_BOOK, room / ratio)
  const h = w * ratio
  return {
    width,
    height,
    footerY,
    rows,
    book: { x: (width - w) / 2, y: top + (room - h) / 2, w, h },
    spine: w * SPINE,
    head: withText ? w * HEAD : 0,
    tile: (w * (1 - SPINE)) / columns,
  }
}

// Ảnh luôn dùng bảng màu sáng trong index.css, kể cả khi app đang ở chế độ tối.
const PALETTE: Record<TileFill | 'back' | 'card' | 'spine' | 'soft' | 'faint' | 'sage' | 'peach', string> = {
  back: '#f2e8f0',
  paper: '#fffcf8',
  card: '#ffffff',
  spine: '#cbaac7',
  ink: '#272218',
  soft: '#5e574b',
  faint: '#7a7266',
  sage: '#b3bca1',
  peach: '#f1bd90',
  'score-1': '#746d9e',
  'score-2': '#a783af',
  'score-3': '#d59bb0',
  'score-4': '#efaa99',
  'score-5': '#fac787',
}

const SANS = "Commissioner, 'Segoe UI', sans-serif"
const BRAND = "'Young Serif', Georgia, serif"

/** `text`: tên tháng và số trang trên bìa; null = chỉ hoa văn. */
export type CoverOptions = { scores: MonthScores; format: CoverFormat; text: { title: string; sub: string } | null }

/** Vẽ ảnh bìa ngay trên máy; chỉ dùng điểm từng ngày, không đụng tới tiêu đề, nội dung hay ảnh nhật ký. */
export async function renderCover({ scores, format, text }: CoverOptions): Promise<Blob> {
  // Canvas không tự chờ font của trang; tải lỗi thì vẽ bằng font dự phòng.
  await Promise.all([
    document.fonts.load(`700 80px ${SANS}`, text?.title),
    document.fonts.load(`400 34px ${SANS}`, text?.sub),
    document.fonts.load(`400 46px ${BRAND}`, 'Jotly'),
  ]).catch(() => undefined)

  const { tiles, columns } = coverTiles(scores, FORMATS[format].columns)
  const layout = coverLayout(format, tiles.length, columns, text !== null)
  const canvas = document.createElement('canvas')
  canvas.width = layout.width
  canvas.height = layout.height
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Trình duyệt không vẽ được ảnh')

  ctx.fillStyle = PALETTE.back
  ctx.fillRect(0, 0, layout.width, layout.height)
  drawBook(ctx, layout, tiles, columns, text)
  drawFooter(ctx, layout, text !== null && format !== 'story')

  return new Promise((resolve, reject) =>
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('Không tạo được ảnh'))), 'image/png'),
  )
}

function drawBook(
  ctx: CanvasRenderingContext2D,
  { book, spine, head, tile }: ReturnType<typeof coverLayout>,
  tiles: (Score | null)[],
  columns: number,
  text: CoverOptions['text'],
) {
  const { x, y, w, h } = book
  const radii = [12, 32, 32, 12]
  const outline = new Path2D()
  outline.roundRect(x, y, w, h, radii)
  const shadow = new Path2D()
  shadow.roundRect(x + SHADOW, y + SHADOW, w, h, radii)

  ctx.lineWidth = STROKE
  ctx.lineJoin = 'round'
  ctx.strokeStyle = PALETTE.ink
  ctx.fillStyle = PALETTE.ink
  ctx.fill(shadow)
  ctx.stroke(shadow)

  ctx.save()
  ctx.clip(outline)
  ctx.fillStyle = PALETTE.paper
  ctx.fillRect(x, y, w, h)
  ctx.fillStyle = PALETTE.spine
  ctx.fillRect(x, y, spine, h)
  if (text) {
    ctx.fillStyle = PALETTE.card
    ctx.fillRect(x + spine, y, w - spine, head)
    ctx.textBaseline = 'alphabetic'
    ctx.fillStyle = PALETTE.ink
    ctx.font = `700 ${w * 0.1}px ${SANS}`
    ctx.fillText(text.title, x + spine + w * 0.055, y + head * 0.52, w * 0.83)
    ctx.fillStyle = PALETTE.soft
    ctx.font = `400 ${w * 0.042}px ${SANS}`
    ctx.fillText(text.sub, x + spine + w * 0.055, y + head * 0.81, w * 0.83)
  }

  const scale = tile / 40
  tiles.forEach((score, i) => {
    ctx.save()
    ctx.translate(x + spine + (i % columns) * tile, y + head + Math.floor(i / columns) * tile)
    ctx.scale(scale, scale)
    ctx.lineWidth = STROKE / scale
    if (score === null) {
      ctx.strokeStyle = PALETTE.faint
      ctx.stroke(new Path2D('M16 20h8'))
    } else {
      ctx.translate(20, 20)
      ctx.rotate((tileTurn(score, i) * Math.PI) / 2)
      ctx.translate(-20, -20)
      for (const { d, fill } of TILE_SHAPES[score]) {
        const path = new Path2D(d)
        ctx.fillStyle = PALETTE[fill]
        ctx.fill(path)
        ctx.stroke(path)
      }
    }
    ctx.restore()
  })

  ctx.beginPath()
  ctx.moveTo(x + spine, y)
  ctx.lineTo(x + spine, y + h)
  if (text) {
    ctx.moveTo(x + spine, y + head)
    ctx.lineTo(x + w, y + head)
  }
  ctx.stroke()
  ctx.restore()
  ctx.stroke(outline)
}

/** Logo Jotly (cùng hình với LogoMark); có địa chỉ web thì logo nằm trái, không thì nằm giữa. */
function drawFooter(ctx: CanvasRenderingContext2D, { width, footerY }: ReturnType<typeof coverLayout>, withUrl: boolean) {
  const gap = 16
  ctx.textBaseline = 'middle'
  ctx.font = `400 46px ${BRAND}`
  const x = withUrl ? 80 : (width - FOOTER - gap - ctx.measureText('Jotly').width) / 2
  const middle = footerY + FOOTER / 2
  ctx.fillStyle = PALETTE.ink
  ctx.fillText('Jotly', x + FOOTER + gap, middle)

  ctx.save()
  ctx.translate(x, footerY)
  ctx.scale(FOOTER / 87, FOOTER / 87)
  ctx.translate(-11, -5.5)
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  ctx.strokeStyle = PALETTE.ink
  ctx.lineWidth = 15
  ctx.stroke(new Path2D('M57 42V64a18.5 18.5 0 0 1-37 0'))
  ctx.lineWidth = 6
  for (const [d, fill] of [
    ['M57 46C54 23 71 8 94 10C96 32 80 48 57 46Z', PALETTE.sage],
    ['M57 46C57 28 42 16 22 20C23 38 38 49 57 46Z', PALETTE.peach],
  ]) {
    const leaf = new Path2D(d)
    ctx.fillStyle = fill
    ctx.fill(leaf)
    ctx.stroke(leaf)
  }
  ctx.restore()

  if (!withUrl) return
  ctx.textAlign = 'right'
  ctx.font = `400 32px ${SANS}`
  ctx.fillStyle = PALETTE.ink
  ctx.fillText('jotly.io.vn', width - 80, middle)
  ctx.textAlign = 'left'
}
