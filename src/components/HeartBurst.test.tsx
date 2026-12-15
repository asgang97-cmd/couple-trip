import { act, render } from '@testing-library/react'
import { afterEach, describe, expect, test, vi } from 'vitest'
import { HeartBurst } from './HeartBurst'

const setMotion = (reduce: boolean) => {
  window.matchMedia = vi.fn().mockReturnValue({ matches: reduce, addEventListener() {}, removeEventListener() {} }) as never
}
afterEach(() => {
  // @ts-expect-error 테스트마다 matchMedia 없는 상태로 되돌림
  delete window.matchMedia
  vi.useRealTimers()
})

describe('HeartBurst', () => {
  test('fire가 바뀌면 하트 7개', () => {
    setMotion(false)
    const { container, rerender } = render(<HeartBurst fire={0} />)
    expect(container.querySelectorAll('.burst')).toHaveLength(0)
    rerender(<HeartBurst fire={1} />)
    expect(container.querySelectorAll('.burst')).toHaveLength(7)
  })

  test('움직임 줄이기면 안 그림', () => {
    setMotion(true)
    const { container } = render(<HeartBurst fire={1} />)
    expect(container.querySelectorAll('.burst')).toHaveLength(0)
  })

  test('0.7초 뒤 사라짐', () => {
    setMotion(false)
    vi.useFakeTimers()
    const { container } = render(<HeartBurst fire={1} />)
    expect(container.querySelectorAll('.burst')).toHaveLength(7)
    act(() => { vi.advanceTimersByTime(750) })
    expect(container.querySelectorAll('.burst')).toHaveLength(0)
  })
})
