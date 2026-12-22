import { beforeEach, describe, expect, it } from 'vitest'
import { markLettersSeen, unseenLetters } from './lettersSeen'

beforeEach(() => localStorage.clear())

describe('unseenLetters', () => {
  it('chỉ đếm thư đã tới ngày, chưa xem và chưa quá lâu', () => {
    const letters = ['2026-10-01', '2026-12-20', '2026-12-22', '2026-12-23'].map((reveal_date) => ({ reveal_date }))
    expect(unseenLetters(letters, '2026-12-22')).toBe(2)
    markLettersSeen('2026-12-21')
    expect(unseenLetters(letters, '2026-12-22')).toBe(1)
    markLettersSeen('2026-12-22')
    expect(unseenLetters(letters, '2026-12-22')).toBe(0)
    expect(unseenLetters(letters, '2026-12-23')).toBe(1)
  })
})
