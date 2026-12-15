import { act, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, test, vi } from 'vitest'
import { CountUp } from './CountUp'

const setMotion = (reduce: boolean) => {
  window.matchMedia = vi.fn().mockReturnValue({ matches: reduce, addEventListener() {}, removeEventListener() {} }) as never
}

afterEach(() => {
  // @ts-expect-error 테스트마다 matchMedia 없는 상태로 되돌림
  delete window.matchMedia
  vi.useRealTimers()
})

const shown = (host: HTMLElement) => (host.querySelector('[aria-hidden="true"]') ?? host).textContent

describe('CountUp', () => {
  test('matchMedia 없으면 처음부터 최종값', () => {
    render(<CountUp text="D-12" />)
    expect(shown(screen.getByText('D-12', { selector: '.visually-hidden, .count-up' }).closest('.count-up') as HTMLElement)).toBe('D-12')
  })

  test('움직임 줄이기면 최종값', () => {
    setMotion(true)
    render(<CountUp text="₩12,400" />)
    expect(shown(screen.getByText('₩12,400', { selector: '.visually-hidden, .count-up' }).closest('.count-up') as HTMLElement)).toBe('₩12,400')
  })

  test('숫자 없는 글자는 그대로', () => {
    setMotion(false)
    render(<CountUp text="D-DAY" />)
    expect(shown(screen.getByText('D-DAY', { selector: '.visually-hidden, .count-up' }).closest('.count-up') as HTMLElement)).toBe('D-DAY')
  })

  test('움직임이 켜져 있으면 0에서 시작해 끝에 최종값', () => {
    setMotion(false)
    vi.useFakeTimers({ toFake: ['requestAnimationFrame', 'performance', 'Date'] })
    render(<CountUp text="D-12" durationMs={1000} />)
    expect(shown(screen.getByText('D-12', { selector: '.visually-hidden, .count-up' }).closest('.count-up') as HTMLElement)).toBe('D-0')
    act(() => { vi.advanceTimersByTime(1100) })
    expect(shown(screen.getByText('D-12', { selector: '.visually-hidden, .count-up' }).closest('.count-up') as HTMLElement)).toBe('D-12')
  })
})
