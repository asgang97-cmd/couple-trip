/// <reference types="node" />
import { readFileSync } from 'node:fs'
import { describe, expect, test } from 'vitest'
import { cardTone } from './cardTone'

describe('cardTone', () => {
  test('강조 카드는 진청록', () => {
    expect(cardTone(0, true)).toBe('teal')
    expect(cardTone(3, true)).toBe('teal')
  })

  test('나머지는 분홍부터 돌고 연속 같은 색 없음', () => {
    const tones = Array.from({ length: 12 }, (_, i) => cardTone(i, false))
    expect(tones.slice(0, 6)).toEqual(['pink', 'lavender', 'peach', 'ochre', 'cream', 'pink'])
    for (let i = 1; i < tones.length; i++) expect(tones[i]).not.toBe(tones[i - 1])
  })

  test('강조 다음 첫 카드는 진청록이 아님', () => {
    expect(cardTone(0, false)).not.toBe('teal')
  })
})

/** WCAG 상대 휘도 */
function luminance(hex: string): number {
  const n = parseInt(hex.slice(1), 16)
  const ch = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => {
    const c = v / 255
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * ch[0] + 0.7152 * ch[1] + 0.0722 * ch[2]
}
const contrast = (a: string, b: string) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (hi + 0.05) / (lo + 0.05)
}

test('카드 글자 대비 4.5:1 이상', () => {
  const css = readFileSync('src/tokens.css', 'utf8')
  const tok = (name: string) => {
    const m = css.match(new RegExp(`--${name}:\\s*(#[0-9a-fA-F]{6})`))
    if (!m) throw new Error(`토큰 없음: --${name}`)
    return m[1]
  }
  expect(contrast(tok('card-teal'), tok('card-on-teal'))).toBeGreaterThanOrEqual(4.5)
  for (const c of ['pink', 'lavender', 'peach', 'ochre']) {
    expect(contrast(tok(`card-${c}`), tok('card-on-light')), c).toBeGreaterThanOrEqual(4.5)
  }
})
