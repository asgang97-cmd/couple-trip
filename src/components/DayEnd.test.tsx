import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, test, vi } from 'vitest'
import { DayEnd } from './DayEnd'

describe('DayEnd', () => {
  test('다음 날 버튼', async () => {
    const onNext = vi.fn()
    render(<DayEnd index={0} total={3} onNext={onNext} />)
    expect(screen.getByRole('heading', { name: '1일차 끝! 🌙' })).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: '2일차 보기' }))
    expect(onNext).toHaveBeenCalledTimes(1)
  })

  test('마지막 날', () => {
    render(<DayEnd index={2} total={3} onNext={() => {}} />)
    expect(screen.getByText('여행 마지막 날이에요')).toBeInTheDocument()
    expect(screen.queryByRole('button')).toBeNull()
  })
})
