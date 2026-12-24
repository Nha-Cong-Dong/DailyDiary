import type { Score } from '@/lib/catalog'

/** Tên biến màu trong index.css (không có `--`). */
export type TileFill = `score-${Score}` | 'paper' | 'ink'

/** Hình trong ô 40×40 của bìa sổ, đầy dần theo điểm. Dùng chung cho bìa SVG (BookCover) và ảnh lưu về máy (coverImage). */
export const TILE_SHAPES: Record<Score, { d: string; fill: TileFill }[]> = {
  1: [{ d: 'M0 40V24a16 16 0 0 1 16 16z', fill: 'score-1' }],
  2: [{ d: 'M4 40a16 16 0 0 1 32 0z', fill: 'score-2' }],
  3: [{ d: 'M0 40V0a40 40 0 0 1 40 40z', fill: 'score-3' }],
  4: [{ d: 'M0 0h20a20 20 0 0 1 20 20v20H20A20 20 0 0 1 0 20z', fill: 'score-4' }],
  5: [
    { d: 'M0 0h40v40H0z', fill: 'score-5' },
    {
      d: 'M20 20C8 16 8 4 20 3C32 4 32 16 20 20zM20 20C24 8 36 8 37 20C36 32 24 32 20 20zM20 20C32 24 32 36 20 37C8 36 8 24 20 20zM20 20C16 32 4 32 3 20C4 8 16 8 20 20z',
      fill: 'paper',
    },
    { d: 'M17 20a3 3 0 1 0 6 0a3 3 0 1 0-6 0z', fill: 'ink' },
  ],
}

/** Số lần xoay 90° của ô thứ i cho hoa văn bớt đều; bông hoa điểm 5 không xoay. */
export const tileTurn = (score: Score, i: number) => (score === 5 ? 0 : (i * 7) % 4)
