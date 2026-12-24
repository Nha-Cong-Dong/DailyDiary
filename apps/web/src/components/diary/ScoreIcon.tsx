import type { ReactNode } from 'react'
import { findIconSet, type Score } from '@/lib/catalog'

// Hình vẽ các bộ main icon (id theo shared/icons.json). Màu lấy từ biến CSS --score-*, --icon-* trong index.css
// nên tự đổi theo chế độ sáng/tối.
const INK = 'var(--icon-ink)'
const FACE = 'var(--icon-face)'
const r = (n: Score) => `var(--score-${n})`

const PETAL =
  'M20 20C15.2 17.4 13.6 12 16 8.2c1.1-1.7 2.6-1.6 4 .4c1.4-2 2.9-2.1 4-.4c2.4 3.8.8 9.2-4 11.8z'
const HALF_OPEN_PETAL = 'M20 28c-7-4-7.7-12.5 0-20.5c7.7 8 7 16.5 0 20.5z'
const OUTER_PETAL =
  'M20 20c-6.3-1.6-9.3-7.4-8-12.4c1.1-4.4 4.2-6.3 8-5.2c3.8-1.1 6.9.8 8 5.2c1.3 5-1.7 10.8-8 12.4z'
const INNER_PETAL =
  'M20 20c-4.5-.9-6.5-4.5-5.6-7.9c.9-3.2 3-4.2 5.6-3.4c2.6-.8 4.7.2 5.6 3.4c.9 3.4-1.1 7-5.6 7.9z'
const CLOUD = 'M10.5 31h19a7 7 0 0 0 1.2-13.9A10.2 10.2 0 0 0 11.4 15.7A7.7 7.7 0 0 0 10.5 31z'
const SMALL_CLOUD = 'M6 20h11.5a4.7 4.7 0 0 0 .4-9.4A6.6 6.6 0 0 0 5.7 9.7A5.2 5.2 0 0 0 6 20z'
const BEAN =
  'M20.5 5c5.6 0 9 4 9 10.2S26 28.5 20 28.5S10.2 24.7 10.2 19.7c0-3 2.2-3.8 2.2-6.4S11.9 9.7 13.3 7.7C14.6 5.9 17.4 5 20.5 5z'

/** n cánh hoa giống nhau xoay quanh tâm khung. */
function Ring({ n, d, fill, from = 0 }: { n: number; d: string; fill: string; from?: number }) {
  return Array.from({ length: n }, (_, i) => (
    <path key={i} d={d} fill={fill} transform={`rotate(${from + (360 / n) * i} 20 20)`} />
  ))
}

function Dot({ x, y, r, fill = FACE }: { x: number; y: number; r: number; fill?: string }) {
  return <circle cx={x} cy={y} r={r} fill={fill} stroke="none" />
}

/** Vết lõm trên mặt trăng: nét mảnh hơn viền. */
function Crater({ x, y, r }: { x: number; y: number; r: number }) {
  return <circle cx={x} cy={y} r={r} strokeWidth="1.3" />
}

function Star({ x, y, scale = 1 }: { x: number; y: number; scale?: number }) {
  return (
    <path
      d="M0-3.2l.9 2.3l2.3.9l-2.3.9l-.9 2.3l-.9-2.3l-2.3-.9l2.3-.9z"
      transform={`translate(${x} ${y}) scale(${scale})`}
      fill={INK}
      stroke="none"
    />
  )
}

function Flower({ fill, rotate = 0 }: { fill: string; rotate?: number }) {
  return (
    <g transform={`rotate(${rotate} 20 20)`}>
      {[0, 72, 144, 216, 288].map((a) => (
        <path key={a} d={PETAL} fill={fill} transform={a ? `rotate(${a} 20 20)` : undefined} />
      ))}
    </g>
  )
}

const sprout: Record<Score, ReactNode> = {
  1: (
    <g stroke={INK}>
      <path d="M3.5 19.5c3-2 6-1 9-.5s5-1.3 8-.8s6 1.5 8.5.6s5-1 7.5.7V32a4.5 4.5 0 0 1-4.5 4.5H8A4.5 4.5 0 0 1 3.5 32z" fill="var(--icon-soil)" />
      <path d="M20 23.5C20.8 18 19 14.5 20.5 10.5" />
      <path d="M20.5 11C19.8 6 22.8 2.8 28 3C28.2 8 25 11.3 20.5 11z" fill="var(--icon-leaf)" />
      <path d="M11.5 28.2c0-3.7 3.7-6 8.5-6s8.5 2.3 8.5 6s-3.7 5.6-8.5 5.6s-8.5-1.9-8.5-5.6z" fill={r(1)} />
      <path d="M20 22.3l-1.7 2.7l2.5 1.5" />
    </g>
  ),
  2: (
    <g stroke={INK}>
      <path d="M4 34.5c3.5-6 28.5-6 32 0z" fill="var(--icon-soil)" />
      <path d="M20 30V16" />
      <path d="M20 21C18.6 12.8 12 8.6 3.8 9.6C4.4 17.8 11 22.8 20 21z" fill="var(--icon-leaf)" />
      <path d="M20 17.5C20 9.3 26 4.3 35.6 4.8C35.8 13.4 29.4 18.8 20 17.5z" fill="var(--icon-leaf)" />
      <path d="M14.8 31c-.4-3.6 1.6-6.2 5.2-6.2s5.6 2.6 5.2 6.2z" fill={r(2)} />
    </g>
  ),
  3: (
    <g stroke={INK}>
      <path d="M20 37V25" />
      <path d="M20 35c.6-4.6 4.6-7.2 10.2-6.8c.2 4.8-4.4 8-10.2 6.8z" fill="var(--icon-leaf)" />
      <path d="M20 2.8c6 4.2 9 8.7 9 13.7c0 5.5-3.6 9.2-9 9.2s-9-3.7-9-9.2c0-5 3-9.5 9-13.7z" fill={r(3)} />
      <path d="M20 2.8c-3.4 4.4-3.6 9.4-.6 13.4" />
      <path d="M11 16.8c3 .4 4.9 2 5.7 4.5c.8-2 1.9-3.6 3.3-4.8c1.4 1.2 2.5 2.8 3.3 4.8c.8-2.5 2.7-4.1 5.7-4.5c.5 6-3.4 10-9 10s-9.5-4-9-10z" fill="var(--icon-leaf)" />
    </g>
  ),
  4: (
    <g stroke={INK}>
      <path d="M20 37.5V28" />
      <path d="M20 35c.6-4.6 4.6-7.2 10.2-6.8c.2 4.8-4.4 8-10.2 6.8z" fill="var(--icon-leaf)" />
      {[-52, 52, -27, 27].map((a) => (
        <path key={a} d={HALF_OPEN_PETAL} fill={r(4)} transform={`rotate(${a} 20 28)`} />
      ))}
      <path d="M20 28c-7.5-4.5-8.5-14 0-23.5c8.5 9.5 7.5 19 0 23.5z" fill={r(4)} />
      <path d="M13.2 25.6c1.8-1 4.2-1.2 6.8.4c2.6-1.6 5-1.4 6.8-.4c-.7 3.6-3.3 5.4-6.8 5.4s-6.1-1.8-6.8-5.4z" fill="var(--icon-leaf)" />
    </g>
  ),
  5: (
    <g stroke={INK}>
      <Ring n={6} d={OUTER_PETAL} fill={r(5)} />
      <Ring n={5} d={INNER_PETAL} fill="var(--icon-flower-inner)" from={36} />
      <circle cx="20" cy="20" r="3.6" fill="var(--icon-flower-core)" />
    </g>
  ),
}

const face: Record<Score, ReactNode> = {
  1: (
    <>
      <circle cx="20" cy="20" r="16.5" fill={r(1)} stroke={INK} />
      <g stroke={FACE}>
        <path d="M9.8 15.5l5.7-2.7 M30.2 15.5l-5.7-2.7" />
        <Dot x={14} y={19} r={1.9} />
        <Dot x={26} y={19} r={1.9} />
        <path d="M13 29.5c1.4-2.6 3-2.6 4.3-1.2s2.7 1.4 4 0s3.9-1.4 5.7 1.2" />
        <path d="M27.5 22.2c-1.5 2.3-2.2 3.5-2.2 4.6a2.2 2.2 0 0 0 4.4 0c0-1.1-.7-2.3-2.2-4.6z" fill="var(--icon-tear)" strokeWidth="1.3" />
      </g>
    </>
  ),
  2: (
    <>
      <circle cx="20" cy="20" r="16.5" fill={r(2)} stroke={INK} />
      <g stroke={FACE}>
        <path d="M11 14.8l4-1 M29 14.8l-4-1" />
        <path d="M11.2 18.8h5.4 M23.4 18.8h5.4" />
        <path d="M12 19c.2 3 4 3 4 0z M24.2 19c.2 3 4 3 4 0z" fill={FACE} />
        <path d="M15.5 28.2c2.3-2.5 6.7-2.5 9 0" />
      </g>
    </>
  ),
  3: (
    <>
      <circle cx="20" cy="20" r="16.5" fill={r(3)} stroke={INK} />
      <g stroke={FACE}>
        <Dot x={14} y={18} r={1.9} />
        <Dot x={26} y={18} r={1.9} />
        <path d="M15 26.5h10" />
      </g>
    </>
  ),
  4: (
    <>
      <circle cx="20" cy="20" r="16.5" fill={r(4)} stroke={INK} />
      <Dot x={9.8} y={23.5} r={2.1} fill="var(--icon-blush)" />
      <Dot x={30.2} y={23.5} r={2.1} fill="var(--icon-blush)" />
      <g stroke={FACE}>
        <Dot x={14} y={17.5} r={1.9} />
        <Dot x={26} y={17.5} r={1.9} />
        <path d="M13.500 24.500c2.900 4.600 10.100 4.600 13 0" />
      </g>
    </>
  ),
  5: (
    <>
      <circle cx="20" cy="20" r="16.5" fill={r(5)} stroke={INK} />
      <Dot x={9.8} y={22} r={2.1} fill="var(--icon-blush)" />
      <Dot x={30.2} y={22} r={2.1} fill="var(--icon-blush)" />
      <g stroke={FACE}>
        <path d="M10.8 17c1.3-3.4 5.1-3.4 6.4 0 M22.8 17c1.3-3.4 5.1-3.4 6.4 0" />
        <path d="M12.2 21.8h15.6c-.5 6.4-3.7 9.7-7.8 9.7s-7.3-3.3-7.8-9.7z" fill={FACE} />
        <path d="M15.7 29.3c1.9-2.7 6.7-2.7 8.6 0c-2.2 2.2-6.4 2.2-8.6 0z" fill="var(--icon-blush)" stroke="none" />
      </g>
    </>
  ),
}

const moon: Record<Score, ReactNode> = {
  1: (
    <g stroke={INK}>
      <g transform="rotate(-18 20 20)">
        <circle cx="20" cy="20" r="15.5" fill={r(1)} />
      </g>
      <Crater x={15} y={15} r={2.6} />
      <Crater x={24} y={25} r={3.4} />
      <Crater x={26} y={14} r={1.5} />
    </g>
  ),
  2: (
    <g stroke={INK}>
      <g transform="rotate(-18 20 20)">
        <circle cx="20" cy="20" r="15.5" fill={r(2)} />
        <path d="M20 4.5A15.5 15.5 0 0 1 20 35.5A9 15.5 0 0 0 20 4.5z" fill={r(5)} />
      </g>
      <Crater x={13.5} y={17} r={2.2} />
      <Star x={5} y={6} />
    </g>
  ),
  3: (
    <g stroke={INK}>
      <g transform="rotate(-18 20 20)">
        <circle cx="20" cy="20" r="15.5" fill={r(3)} />
        <path d="M20 4.5A15.5 15.5 0 0 1 20 35.5z" fill={r(5)} />
      </g>
      <Crater x={27} y={16} r={2.2} />
      <Star x={4.5} y={6} />
      <Star x={5.5} y={34.5} scale={0.7} />
    </g>
  ),
  4: (
    <g stroke={INK}>
      <g transform="rotate(-18 20 20)">
        <circle cx="20" cy="20" r="15.5" fill={r(4)} />
        <path d="M20 4.5A15.5 15.5 0 0 1 20 35.5A9.5 15.5 0 0 1 20 4.5z" fill={r(5)} />
      </g>
      <Crater x={27} y={14} r={2.4} />
      <Crater x={22} y={26} r={3} />
      <Crater x={19} y={14.5} r={1.4} />
      <Star x={4.5} y={5.5} />
      <Star x={5} y={35} scale={0.7} />
      <Star x={36} y={35.5} scale={0.8} />
    </g>
  ),
  5: (
    <g stroke={INK}>
      <circle cx="20" cy="20" r="19.5" fill="var(--icon-glow)" stroke="none" />
      <circle cx="20" cy="20" r="15" fill={r(5)} />
      <Crater x={15} y={14.5} r={2.7} />
      <Crater x={25} y={24} r={3.6} />
      <Crater x={26} y={13.5} r={1.5} />
      <Crater x={14} y={25.5} r={1.7} />
      <Star x={4.2} y={5} />
      <Star x={35.8} y={35.2} />
      <Star x={35.5} y={5.5} scale={0.7} />
      <Star x={5} y={35} scale={0.6} />
    </g>
  ),
}

const sakura: Record<Score, ReactNode> = {
  1: (
    <g stroke={INK}>
      <path d="M20 13v-2.6 M23.6 15.8l2.4-.8 M22.2 20.1l1.5 2 M17.8 20.1l-1.5 2 M16.4 15.8l-2.4-.8" />
      <circle cx="20" cy="17" r="3.4" fill="var(--icon-sakura-wilt)" />
      <path d={PETAL} fill="var(--icon-sakura-1)" strokeWidth="3.5" transform="translate(28 31) rotate(115) scale(.5) translate(-20 -13)" />
      <path d={PETAL} fill="var(--icon-sakura-1)" strokeWidth="4.4" transform="translate(11 31) rotate(-35) scale(.4) translate(-20 -13)" />
    </g>
  ),
  2: (
    <g stroke={INK}>
      <g transform="translate(0 -5)">
        {[140, 220, 180].map((a) => (
          <path key={a} d={PETAL} fill="var(--icon-sakura-2)" transform={`rotate(${a} 20 20)`} />
        ))}
        <circle cx="20" cy="20" r="3" fill="var(--icon-sakura-wilt)" />
      </g>
      <path d={PETAL} fill="var(--icon-sakura-2)" strokeWidth="3.9" transform="translate(31.5 32) rotate(150) scale(.45) translate(-20 -13)" />
    </g>
  ),
  3: (
    <g stroke={INK}>
      <g transform="translate(20 21) scale(.78) translate(-20 -20)" strokeWidth="2.25">
        <Flower fill="var(--icon-sakura-3)" />
        <circle cx="20" cy="20" r="2.8" fill="var(--icon-sakura-core)" />
      </g>
    </g>
  ),
  4: (
    <g stroke={INK}>
      <Flower fill="var(--icon-sakura-4)" />
      <circle cx="20" cy="20" r="2.8" fill="var(--icon-sakura-core)" />
    </g>
  ),
  5: (
    <g stroke={INK}>
      <Flower fill="var(--icon-sakura-5)" rotate={-12} />
      <circle cx="20" cy="20" r="3" fill="var(--icon-sakura-core)" />
      {[
        [20, 15.4],
        [24.4, 18.6],
        [22.7, 23.7],
        [17.3, 23.7],
        [15.6, 18.6],
      ].map(([cx, cy]) => (
        <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r=".9" fill={INK} stroke="none" />
      ))}
      <path d="M4.5 8.5l3 1.2 M6.5 4.5l1.6 2.8 M35.5 31.5l-3-1.2 M33.5 35.5l-1.6-2.8" />
    </g>
  ),
}

const sun: Record<Score, ReactNode> = {
  1: (
    <g stroke={INK}>
      <path d={CLOUD} fill="var(--icon-cloud-dark)" transform="translate(0 -5)" />
      <path d="M9.5 30l-2 5 M30.5 30l-2 5" stroke="var(--icon-rain)" strokeWidth="2.6" />
      <path d="M21.5 23.5l-6 7.2h4.3l-2 6.3l7-8.2h-4.5l3-5.3z" fill={r(5)} />
    </g>
  ),
  2: (
    <g stroke={INK}>
      <path d="M17.8 5L16.5 2.9 M25.5 3.7L25.9 1.2 M32.3 7.6L34.2 6 M35 15L37.5 15" />
      <circle cx="23.5" cy="15" r="8.5" fill="var(--icon-sun-2)" />
      <path d={CLOUD} fill="var(--icon-cloud)" transform="translate(-0.5 5)" />
    </g>
  ),
  3: (
    <g stroke={INK}>
      <path d="M9.8 15.3L6.8 14.7 M14.2 7.6L12.3 5.3 M22.5 4.6L22.5 1.6 M30.8 7.6L32.7 5.3 M35.2 15.3L38.2 14.7 M33.7 23.9L36.3 25.4" />
      <circle cx="22.5" cy="17.5" r="9.8" fill="var(--icon-sun-3)" />
      <Dot x={20.5} y={15.5} r={1.5} />
      <Dot x={27} y={15.5} r={1.5} />
      <g stroke={FACE}>
        <path d="M21 19.3c1.4 1.7 3.7 1.7 5.2 0" />
      </g>
      <path d={SMALL_CLOUD} fill="var(--icon-cloud)" transform="translate(1.5 15.5)" />
    </g>
  ),
  4: (
    <g stroke={INK}>
      <path d="M34.3 20L38 20 M30.1 30.1L32.7 32.7 M20 34.3L20 38 M9.9 30.1L7.3 32.7 M5.7 20L2 20 M9.9 9.9L7.3 7.3 M20 5.7L20 2 M30.1 9.9L32.7 7.3" />
      <circle cx="20" cy="20" r="10.8" fill="var(--icon-sun-4)" />
      <Dot x={16.3} y={18.3} r={1.6} />
      <Dot x={23.7} y={18.3} r={1.6} />
      <g stroke={FACE}>
        <path d="M15.8 22.6c2 2.9 6.4 2.9 8.4 0" />
      </g>
    </g>
  ),
  5: (
    <g stroke={INK}>
      <path d="M20 1L23.5 7L29.5 3.5L29.5 10.5L36.5 10.5L33 16.5L39 20L33 23.5L36.5 29.5L29.5 29.5L29.5 36.5L23.5 33L20 39L16.5 33L10.5 36.5L10.5 29.5L3.5 29.5L7 23.5L1 20L7 16.5L3.5 10.5L10.5 10.5L10.5 3.5L16.5 7z" fill={r(5)} />
      <circle cx="20" cy="20" r="11.2" fill="var(--icon-sun-5)" />
      <Dot x={12.6} y={22} r={1.6} fill="var(--icon-blush)" />
      <Dot x={27.4} y={22} r={1.6} fill="var(--icon-blush)" />
      <g stroke={FACE}>
        <path d="M13.8 18.6c.9-2.2 3.5-2.2 4.4 0 M21.8 18.6c.9-2.2 3.5-2.2 4.4 0" />
        <path d="M15 21.5h10c-.4 4-2.5 6-5 6s-4.6-2-5-6z" fill={FACE} />
      </g>
    </g>
  ),
}

const bean: Record<Score, ReactNode> = {
  1: (
    <g stroke={INK}>
      <path d="M3 35.5h34" />
      <path d="M5.5 28c-.2-8.5 6.5-15.5 15.7-15.5c8.3 0 14 5.5 13.8 13c-.1 6-3.6 9.8-9.5 9.8H13.5c-5 0-7.9-2.8-8-7.3z" fill={r(1)} />
      <g stroke={FACE}>
        <path d="M12 24.5c1 1.5 3.6 1.5 4.6 0 M21.5 24.5c1 1.5 3.6 1.5 4.6 0" />
        <path d="M16.8 30.3c1.2-1.5 3.4-1.5 4.6 0" />
        <path d="M28.5 26.5c-1.3 2-1.9 3-1.9 4a1.9 1.9 0 0 0 3.8 0c0-1-.6-2-1.9-4z" fill="var(--icon-tear)" strokeWidth="1.2" />
      </g>
    </g>
  ),
  2: (
    <g stroke={INK}>
      <path d="M9 36h22" />
      <path d="M17 30v6 M23.5 30v6 M12.5 20c-3 2-4.5 5-4.5 9 M29 20c2.5 2.5 3.3 5.5 3 9" />
      <path d={BEAN} fill={r(2)} transform="translate(0 3) rotate(7 20 17)" />
      <g stroke={FACE}>
        <Dot x={17} y={20.5} r={1.5} />
        <Dot x={24.5} y={21} r={1.5} />
        <path d="M14.5 17.8l3.6-1.3 M27 18.6l-3.2-2" />
        <path d="M17.5 26.8c1.3-1.6 4-1.5 5.2.2" />
      </g>
    </g>
  ),
  3: (
    <g stroke={INK}>
      <path d="M9 36h22" />
      <path d="M16.5 28v8 M23.5 28v8 M11.5 20l-4.5 4.5 M29 19l4.5 5" />
      <path d={BEAN} fill={r(3)} />
      <g stroke={FACE}>
        <Dot x={17.5} y={16} r={1.5} />
        <Dot x={25} y={16} r={1.5} />
        <path d="M18.6 21.8h5.3" />
      </g>
    </g>
  ),
  4: (
    <g stroke={INK}>
      <path d="M9 36h22" />
      <path d="M16.5 28v8 M23.5 28v8 M11.5 20l-4.5 4 M28.5 17c3.5-1 5.5-4 6-8" />
      <path d={BEAN} fill={r(4)} />
      <Dot x={14.6} y={19.6} r={1.6} fill="var(--icon-blush)" />
      <Dot x={27.2} y={19.6} r={1.4} fill="var(--icon-blush)" />
      <g stroke={FACE}>
        <Dot x={17.5} y={15.5} r={1.5} />
        <Dot x={25} y={15.5} r={1.5} />
        <path d="M17.600 20c1.700 2.700 5.500 2.700 7.200 0" />
      </g>
    </g>
  ),
  5: (
    <g stroke={INK}>
      <path d="M13 37.5h14" />
      <path d="M16 27c-1 3.5-3 5-6 5 M24 27c1 3.5 3 5 6 5 M12 16C8 14.5 5.5 11 5 6 M28.5 15c4-1.5 6.2-4.5 6.5-9.5" />
      <path d={BEAN} fill={r(5)} transform="translate(0 -2.5)" />
      <Dot x={14.4} y={17.4} r={1.6} fill="var(--icon-blush)" />
      <Dot x={27.4} y={17.4} r={1.4} fill="var(--icon-blush)" />
      <g stroke={FACE}>
        <path d="M15.6 13.5c.9-2.2 3.3-2.2 4.2 0 M22.6 13.5c.9-2.2 3.3-2.2 4.2 0" />
        <path d="M16.7 16.8h9c-.4 3.7-2.2 5.5-4.5 5.5s-4.1-1.8-4.5-5.5z" fill={FACE} />
      </g>
    </g>
  ),
}

const CANDLE_DISH = 'M6 34.5h28c0 2.6-2 3.7-4.5 3.7h-19C8 38.2 6 37.1 6 34.5z'
const FLAME = 'M0-15c4 4.2 5.8 6.6 5.8 9.5a5.8 5.8 0 0 1-11.6 0C-5.8-8.4-4-10.8 0-15z'
const FLAME_CORE = 'M0-7.5c1.8 2 2.6 3 2.6 4.3a2.6 2.6 0 0 1-5.2 0c0-1.3.8-2.3 2.6-4.3z'

/** Thân nến trên đĩa; `top` là mép trên của nến. */
function Candle({ top, fill }: { top: number; fill: string }) {
  return (
    <>
      <path d={CANDLE_DISH} fill="var(--icon-soil)" />
      <path d={`M13 34.5V${top + 2}c0-1.3.7-2 2-2h10c1.3 0 2 .7 2 2V34.5z`} fill={fill} />
      <path d={`M13 ${top + 3.5}c0 3.6 3.6 3.6 3.6.3c0-1.5 2.4-1.5 2.4 0`} />
      <path d={`M20 ${top}v-3.5`} />
    </>
  )
}

function Flame({ y, scale, fill, core = true }: { y: number; scale: number; fill: string; core?: boolean }) {
  return (
    <g transform={`translate(20 ${y}) scale(${scale})`}>
      <path d={FLAME} fill={fill} />
      {core ? <path d={FLAME_CORE} fill="var(--icon-flower-inner)" stroke="none" /> : null}
    </g>
  )
}

const candle: Record<Score, ReactNode> = {
  1: (
    <g stroke={INK}>
      <Candle top={24} fill={r(1)} />
      <path d="M20 17.5c-3.4-2.6 3.2-4.8.2-8c-2-2.2.6-3.9.2-6.2" />
    </g>
  ),
  2: (
    <g stroke={INK}>
      <Candle top={23} fill={r(2)} />
      <circle cx="20" cy="17.2" r="2.6" fill="var(--icon-sun-5)" />
      <path d="M20 11.5c-2-1.8 1.9-3.3.1-5.5" />
    </g>
  ),
  3: (
    <g stroke={INK}>
      <Candle top={22} fill={r(3)} />
      <Flame y={20.5} scale={0.72} fill="var(--icon-sun-4)" core={false} />
    </g>
  ),
  4: (
    <g stroke={INK}>
      <Candle top={21} fill={r(4)} />
      <Flame y={19.5} scale={1} fill="var(--icon-sun-4)" />
    </g>
  ),
  5: (
    <g stroke={INK}>
      <circle cx="20" cy="13" r="12.5" fill="var(--icon-glow)" stroke="none" />
      <Candle top={21.5} fill={r(5)} />
      <Flame y={20.3} scale={1.18} fill="var(--icon-sun-5)" />
      <path d="M9 13H5.5 M34.5 13H31 M11.5 5.5L9 3.3 M28.5 5.5L31 3.3 M11 20l-2.8 1.8 M29 20l2.8 1.8" />
    </g>
  ),
}

const CAT_HEAD =
  'M-9.5 0L-8.6-10.2L-3-7C-1-7.5 1-7.5 3-7L8.6-10.2L9.5 0C9.5 5.3 5.5 8 0 8S-9.5 5.3-9.5 0z'
const CAT_SITTING = 'M11.5 36.5C10 27.5 13.5 21 20 21s10 6.5 8.5 15.5z'

/** Đầu mèo; `children` là nét mặt, vẽ quanh gốc tọa độ. */
function CatHead({ x, y, scale = 1, fill, children }: { x: number; y: number; scale?: number; fill: string; children: ReactNode }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <path d={CAT_HEAD} fill={fill} />
      <g stroke={FACE}>{children}</g>
    </g>
  )
}

const cat: Record<Score, ReactNode> = {
  1: (
    <g stroke={INK}>
      <path d="M8 35C3.5 32 4 21 13 17s21 1 23 9.5S33 36 27 36H13c-2 0-3.7-.2-5-1z" fill={r(1)} />
      <CatHead x={14} y={24.5} fill={r(1)}>
        <path d="M-6 .3c.9 1.4 2.7 1.4 3.6 0 M2.4 .3c.9 1.4 2.7 1.4 3.6 0" />
      </CatHead>
      <path d="M35.5 27.5c.8 6.5-4.7 8.5-11 8.5H12.5c-3.6 0-3.6-4.3 0-4.3h11" fill={r(1)} />
    </g>
  ),
  2: (
    <g stroke={INK}>
      <path d="M14 36V27c2.5-5.5 7.5-7.5 12.5-7.5c6.5 0 10 4.5 10 10.5c0 4-1.5 6-4.5 6z" fill={r(2)} />
      <path d="M30 36c2.5 0 2.5-3.8 0-3.8h-5" />
      <CatHead x={13.5} y={24.5} fill={r(2)}>
        <path d="M-6.3 .2l3.2-1.5 M6.3 .2l-3.2-1.5" />
        <Dot x={-4} y={1.3} r={1.3} />
        <Dot x={4} y={1.3} r={1.3} />
        <path d="M-1.3 4.7c.8-.8 1.8-.8 2.6 0" />
      </CatHead>
      <path d="M7 36c-2.5 0-2.5-3.5 0-3.5h5.5c2.5 0 2.5 3.5 0 3.5z" fill={r(2)} />
    </g>
  ),
  3: (
    <g stroke={INK}>
      <path d="M27 35.5c6 1 8.5-2.5 6.5-6" />
      <path d={CAT_SITTING} fill={r(3)} />
      <path d="M17 36.5v-5 M23 36.5v-5" />
      <CatHead x={20} y={14.5} scale={1.1} fill={r(3)}>
        <Dot x={-4.2} y={-0.2} r={1.4} />
        <Dot x={4.2} y={-0.2} r={1.4} />
        <path d="M-1.7 3.8h3.4" />
      </CatHead>
    </g>
  ),
  4: (
    <g stroke={INK}>
      <path d="M27 34.5c7 .5 9.5-4 8-8.5c-1.2-3.5-.5-5.5 1.5-6.5" />
      <path d={CAT_SITTING} fill={r(4)} />
      <path d="M20 36.5v-5" />
      <CatHead x={20} y={14.5} scale={1.1} fill={r(4)}>
        <Dot x={-6.6} y={2.8} r={1.4} fill="var(--icon-blush)" />
        <Dot x={6.6} y={2.8} r={1.4} fill="var(--icon-blush)" />
        <Dot x={-4.2} y={-0.6} r={1.4} />
        <Dot x={4.2} y={-0.6} r={1.4} />
        <path d="M-3 2.6c.6 1.9 2.5 1.9 3 0c.5 1.9 2.4 1.9 3 0" />
      </CatHead>
      <path d="M13.5 30.5C8.5 30 4.5 26.5 3.8 21.5c-.4-2.7 3.5-3.2 4-.6c.6 2.9 3 4.6 6.5 5z" fill={r(4)} />
    </g>
  ),
  5: (
    <g stroke={INK}>
      <path d="M27 28c6 .5 9-2 9-7.5" />
      <path d="M12 23C8 22 5.5 18.5 4.5 13.5c-.5-2.6 3-3.3 3.8-.9C9.3 15.5 11 17.5 14 18.5z M28 23c4-1 6.5-4.5 7.5-9.5c.5-2.6-3-3.3-3.8-.9C30.7 15.5 29 17.5 26 18.5z" fill={r(5)} />
      <path d="M13 31.5l-2.6 3.3c-1.4 2 1.3 4 2.9 2.2l4-4z M27 31.5l2.6 3.3c1.4 2-1.3 4-2.9 2.2l-4-4z" fill={r(5)} />
      <path d="M12.5 27C12.5 21.5 15 18 20 18s7.5 3.5 7.5 9s-2.5 7.5-7.5 7.5s-7.5-2-7.5-7.5z" fill={r(5)} />
      <CatHead x={20} y={12.5} scale={1.1} fill={r(5)}>
        <Dot x={-6.7} y={2.6} r={1.4} fill="var(--icon-blush)" />
        <Dot x={6.7} y={2.6} r={1.4} fill="var(--icon-blush)" />
        <path d="M-6 .2c.9-1.9 2.7-1.9 3.6 0 M2.4 .2c.9-1.9 2.7-1.9 3.6 0" />
        <path d="M-2.6 2.3h5.2c-.2 2.3-1.2 3.3-2.6 3.3s-2.4-1-2.6-3.3z" fill={FACE} />
      </CatHead>
    </g>
  ),
}

function Kite({ x, y, rotate = 0, scale = 1, fill }: { x: number; y: number; rotate?: number; scale?: number; fill: string }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate}) scale(${scale})`}>
      <path d="M0-12L9.5-2.5L0 13L-9.5-2.5z" fill={fill} />
      <path d="M0-12V13 M-9.5-2.5H9.5" strokeWidth="1.3" />
    </g>
  )
}

/** Nơ buộc trên đuôi diều. */
function Bow({ x, y, rotate = 0, fill }: { x: number; y: number; rotate?: number; fill: string }) {
  return <path d="M0 0L-3.2-2v4z M0 0L3.2-2v4z" fill={fill} transform={`translate(${x} ${y}) rotate(${rotate})`} />
}

const kite: Record<Score, ReactNode> = {
  1: (
    <g stroke={INK}>
      <path d="M3 36.5h34" />
      <path d="M8 28.5c-4 1-5 4-2 5.5s6 .5 5-1.5" />
      <Kite x={21} y={27.5} rotate={97} fill={r(1)} />
    </g>
  ),
  2: (
    <g stroke={INK}>
      <path d="M3 36.5h34" />
      <Kite x={24.5} y={24} rotate={72} scale={0.95} fill={r(2)} />
      <path d="M12.7 28c-2.5 0-2.5 3.5-5 3.5c-2 0-2.5-1.5-4-1" />
      <Bow x={8.5} y={31.3} rotate={-15} fill={r(2)} />
    </g>
  ),
  3: (
    <g stroke={INK}>
      <path d="M9 37h22" />
      <Kite x={20} y={14} scale={0.95} fill={r(3)} />
      <path d="M20 26.5c-1.8 1.6 1.8 3 0 5.5" />
      <Bow x={20} y={29.5} fill={r(3)} />
      <path d="M6.5 22v-5 M33.5 22v-5" />
    </g>
  ),
  4: (
    <g stroke={INK}>
      <Kite x={24} y={14.5} rotate={28} scale={1.05} fill={r(4)} />
      <path d="M17.6 26.6c-4 1.5-.5 4.5-4.5 6c-3 1-4 1.2-5.6 3.6" />
      <Bow x={15.6} y={29.5} rotate={30} fill={r(4)} />
      <Bow x={11} y={33.7} rotate={-20} fill={r(4)} />
      <path d="M3.5 12.5h6 M5.5 17h5" />
    </g>
  ),
  5: (
    <g stroke={INK}>
      <path d="M8 2.5v5 M5.5 5h5 M33.5 17v4 M31.5 19h4" />
      <Kite x={21} y={13} rotate={20} scale={0.92} fill={r(5)} />
      <path d="M17 24.2c-1.6 1.5-1 3.5-2.7 5" />
      <path d="M7.5 37.5h25.5a5 5 0 0 0 .7-9.9A7.3 7.3 0 0 0 20.5 26a5.6 5.6 0 0 0-8.3 1.6A5 5 0 0 0 7.5 37.5z" fill="var(--icon-cloud)" />
    </g>
  ),
}

const CUP = 'M5.5 14h23.5v8c0 7-4.3 11-11.75 11S5.5 29 5.5 22z'
const CUP_HANDLE = 'M29 17c5-1.2 7 1.3 7 4.2s-2.7 5.3-7.8 5'

/** Tách trà; `tea` là hình phần nước, `fill` là màu nước. */
function Cup({ tea, fill }: { tea: string; fill: string }) {
  return (
    <>
      <path d={CUP_HANDLE} />
      <path d={CUP} fill="var(--icon-cloud)" />
      <path d={tea} fill={fill} />
      <path d="M8 37h18.5" />
    </>
  )
}

const tea: Record<Score, ReactNode> = {
  1: (
    <g stroke={INK}>
      <g transform="matrix(1 0 0 -1 0 48)">
        <path d={CUP_HANDLE} />
        <path d={CUP} fill={r(1)} />
      </g>
      <path d="M3 37h33 M12.5 12h9.5" />
    </g>
  ),
  2: (
    <g stroke={INK}>
      <Cup tea="M7 27h20.5c-1.6 4-5 6-10.25 6S8.6 31 7 27z" fill={r(2)} />
    </g>
  ),
  3: (
    <g stroke={INK}>
      <Cup tea="M5.5 21h23.5v1c0 7-4.3 11-11.75 11S5.5 29 5.5 22z" fill={r(3)} />
    </g>
  ),
  4: (
    <g stroke={INK}>
      <Cup tea={CUP} fill={r(4)} />
      <path d="M17.2 10.5c-2.3-2.1 2.2-3.6 0-6.5" />
    </g>
  ),
  5: (
    <g stroke={INK}>
      <Cup tea={CUP} fill={r(5)} />
      <path d="M10.5 10.5c-2.3-2.1 2.2-3.6 0-6.5 M17.2 9.5c-2.3-2.1 2.2-3.6 0-6.5 M24 10.5c-2.3-2.1 2.2-3.6 0-6.5" />
      <path d="M17.25 29c-3.7-2.6-5.3-4.4-5.3-6.4a2.7 2.7 0 0 1 5.3-.8a2.7 2.7 0 0 1 5.3.8c0 2-1.6 3.8-5.3 6.4z" fill="var(--icon-blush)" />
    </g>
  ),
}

const HULL = 'M-14 0H14C12.5 5.5 9.5 8 5.5 8H-5.5C-9.5 8-12.5 5.5-14 0z'
const CALM_SEA =
  'M1.5 31.5c3-2.5 6-2.5 9.25 0s6.25 2.5 9.25 0s6.25-2.5 9.25 0s6.25 2.5 9.25 0V38.5h-37z'

const boat: Record<Score, ReactNode> = {
  1: (
    <g stroke={INK}>
      <g transform="translate(20 21) rotate(-24)">
        <path d="M0 0V-15" />
        <path d={HULL} fill={r(1)} />
      </g>
      <path d="M1.5 26C5 16.5 12 17 13.5 22c1 3.5-2 4.5-3 3c2 5 9.5 4 12-1c3-6 11-6.5 13 0c.8 3-1.5 4-3 3c1 2.5 4 3 6 1.5V38.5h-37z" fill="var(--icon-rain)" />
    </g>
  ),
  2: (
    <g stroke={INK}>
      <g transform="translate(20 23) rotate(-11)">
        <path d="M0 0V-18" />
        <path d="M0-16c2.3 3.5 2.3 10 0 14" fill={r(2)} />
        <path d={HULL} fill={r(2)} />
      </g>
      <path d="M1.5 30.5c3-5 6-5 9.25 0s6.25 5 9.25 0s6.25-5 9.25 0s6.25 5 9.25 0V38.5h-37z" fill="var(--icon-rain)" />
    </g>
  ),
  3: (
    <g stroke={INK}>
      <g transform="translate(20 24)">
        <path d="M0 0V-20" />
        <path d="M0-18c2.5 4 2.5 11 0 15" fill={r(3)} />
        <path d={HULL} fill={r(3)} />
      </g>
      <path d={CALM_SEA} fill="var(--icon-rain)" />
    </g>
  ),
  4: (
    <g stroke={INK}>
      <g transform="translate(20 24)">
        <path d="M0 0V-21" />
        <path d="M0-20C7-15.5 10.5-10 11-3.5H0z M0-15C-4.5-12-7-8-7.5-3.5H0z" fill={r(4)} />
        <path d={HULL} fill="var(--icon-soil)" />
      </g>
      <path d={CALM_SEA} fill="var(--icon-rain)" />
    </g>
  ),
  5: (
    <g stroke={INK}>
      <circle cx="7" cy="8" r="4.5" fill="var(--icon-sun-4)" />
      <g transform="translate(21 23.5) rotate(5)">
        <path d="M0 0V-21" />
        <path d="M0-20.5C9.5-18.5 14.5-10.5 11-3.5H0C3-9 3-14.5 0-20.5z M0-15C-6-12.5-9-8-9-3.5H0z" fill={r(5)} />
        <path d={HULL} fill="var(--icon-soil)" />
      </g>
      <path d={CALM_SEA} fill="var(--icon-rain)" />
    </g>
  ),
}

/** Đom đóm nhìn từ trên: cánh khép (`open` = false) hoặc xòe hai bên, đèn ở cuối thân. */
function Firefly({ lamp, open = true }: { lamp: string; open?: boolean }) {
  return (
    <>
      <path d="M17.5 7.5C16.8 4.8 15 3 12.5 2.5 M22.5 7.5C23.2 4.8 25 3 27.5 2.5" />
      <path d="M14.5 17h11c1.8 7.5.5 16-5.5 16s-7.3-8.5-5.5-16z" fill={lamp} />
      {open ? (
        <path d="M18.5 14.5C11 13.5 5 18 4 27.5c7-.5 13-5 14.5-13z M21.5 14.5C29 13.5 35 18 36 27.5c-7-.5-13-5-14.5-13z" fill="var(--icon-cloud-dark)" />
      ) : (
        <path d="M20 14c-6.5 0-8.5 5-8 14.5c5-1 7.5-4.5 8-10.5c.5 6 3 9.5 8 10.5c.5-9.5-1.5-14.5-8-14.5z" fill="var(--icon-cloud-dark)" />
      )}
      <path d="M13.5 15c0-4.7 2.5-7.5 6.5-7.5s6.5 2.8 6.5 7.5z" fill="var(--icon-soil)" />
    </>
  )
}

/** Đốm sáng của những con đom đóm ở xa. */
function Spark({ x, y, r = 2.2 }: { x: number; y: number; r?: number }) {
  return <circle cx={x} cy={y} r={r} fill="var(--icon-sun-4)" />
}

const firefly: Record<Score, ReactNode> = {
  1: (
    <g stroke={INK}>
      <Firefly lamp={r(1)} open={false} />
    </g>
  ),
  2: (
    <g stroke={INK}>
      <Firefly lamp={r(2)} />
    </g>
  ),
  3: (
    <g stroke={INK}>
      <circle cx="20" cy="27.5" r="11" fill="var(--icon-glow)" stroke="none" />
      <Firefly lamp="var(--icon-sun-3)" />
    </g>
  ),
  4: (
    <g stroke={INK}>
      <circle cx="20" cy="27" r="12.5" fill="var(--icon-glow)" stroke="none" />
      <Firefly lamp="var(--icon-sun-4)" />
      <path d="M20 36v2.5 M13 34.5l-1.5 2 M27 34.5l1.5 2" />
    </g>
  ),
  5: (
    <g stroke={INK}>
      <circle cx="20" cy="26" r="13.5" fill="var(--icon-glow)" stroke="none" />
      <Firefly lamp="var(--icon-sun-5)" />
      <path d="M20 36v2.5 M13 34.5l-1.5 2 M27 34.5l1.5 2" />
      <Spark x={5} y={9} />
      <Spark x={35} y={9} />
      <Spark x={5} y={34.5} />
      <Spark x={35} y={34.5} />
    </g>
  ),
}

const DRAWINGS: Record<string, Record<Score, ReactNode>> = {
  sprout,
  face,
  moon,
  sakura,
  sun,
  bean,
  candle,
  cat,
  kite,
  tea,
  boat,
  firefly,
}

type ScoreIconProps = {
  iconSetId: string
  score: Score
  /** Cạnh hình vuông, px. */
  size?: number
  /** Nét mảnh hơn khi icon lớn (1.75), dày hơn khi icon nhỏ (2.2) để không mất chi tiết. */
  strokeWidth?: number
  className?: string
}

/** Main icon của một ngày. Chỉ là hình trang trí; nhãn chữ do component cha cung cấp. */
export function ScoreIcon({ iconSetId, score, size = 40, strokeWidth, className }: ScoreIconProps) {
  const set = findIconSet(iconSetId)
  const drawing = (DRAWINGS[set.id] ?? sprout)[score]
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      strokeWidth={strokeWidth ?? (size <= 32 ? 2.2 : 1.75)}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      {drawing}
    </svg>
  )
}
