import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, test, vi } from 'vitest'
import { makeItem } from '../test-fixtures'
import type { Restaurant } from '../lib/types'
import { RestaurantList } from './RestaurantList'

const R = (o: Partial<Restaurant> = {}): Restaurant => ({ id: 'r1', trip_id: 't1', name: '이치란 라멘', memo: '줄 길대', lat: 35.7, lng: 139.8, google_place_id: 'g1', created_by: 'a', liked_a: false, liked_b: true, created_at: '1', ...o })
const days = ['2027-01-10', '2027-01-11', '2027-01-12']
const base = { member: 'a' as const, items: [], days, disabled: false, onEdit: vi.fn(), onLike: vi.fn(async () => {}), onSchedule: vi.fn() }

describe('RestaurantList', () => {
  test('카드: 이름·메모·구글 지도 링크·일정에 넣기', () => {
    render(<RestaurantList {...base} restaurants={[R()]} />)
    const card = screen.getByRole('listitem')
    expect(within(card).getByText('이치란 라멘')).toBeInTheDocument()
    expect(within(card).getByText('줄 길대')).toBeInTheDocument()
    expect(within(card).getByRole('link', { name: /지도/ })).toHaveAttribute('href', expect.stringContaining('query_place_id=g1'))
    expect(within(card).getByRole('button', { name: '일정에 넣기' })).toBeInTheDocument()
  })

  test('내 하트 누르면 onLike(id, true), 이미 눌렀으면 false', async () => {
    const onLike = vi.fn(async () => {})
    const { rerender } = render(<RestaurantList {...base} onLike={onLike} restaurants={[R()]} />)
    const heart = screen.getByRole('button', { name: '하트' })
    expect(heart).toHaveAttribute('aria-pressed', 'false')
    await userEvent.click(heart)
    expect(onLike).toHaveBeenLastCalledWith('r1', true)
    rerender(<RestaurantList {...base} onLike={onLike} restaurants={[R({ liked_a: true })]} />)
    await userEvent.click(screen.getByRole('button', { name: '하트' }))
    expect(onLike).toHaveBeenLastCalledWith('r1', false)
  })

  test('일정에 넣기 → onSchedule(맛집), 이름 누르면 수정', async () => {
    const onSchedule = vi.fn()
    const onEdit = vi.fn()
    render(<RestaurantList {...base} onSchedule={onSchedule} onEdit={onEdit} restaurants={[R()]} />)
    await userEvent.click(screen.getByRole('button', { name: '일정에 넣기' }))
    expect(onSchedule).toHaveBeenCalledWith(expect.objectContaining({ id: 'r1' }))
    await userEvent.click(screen.getByRole('button', { name: /이치란 라멘 고치기/ }))
    expect(onEdit).toHaveBeenCalledWith(expect.objectContaining({ id: 'r1' }))
  })

  test('이미 일정에 있으면 몇일차인지 알려줌', () => {
    render(<RestaurantList {...base} items={[makeItem({ day: '2027-01-11', google_place_id: 'g1' })]} restaurants={[R()]} />)
    expect(screen.getByText('2일차 일정에 있어요')).toBeInTheDocument()
  })

  test('하트 많은 순(둘 다 > 하나 > 없음), 같으면 저장한 순', () => {
    render(<RestaurantList {...base} restaurants={[R({ id: '1', name: '가', liked_b: false }), R({ id: '2', name: '나', liked_a: true }), R({ id: '3', name: '다' })]} />)
    expect(screen.getAllByRole('listitem').map((li) => li.querySelector('.rest-name')?.textContent)).toEqual(['나', '다', '가'])
  })

  test('오프라인이면 하트·일정에 넣기 막음', () => {
    render(<RestaurantList {...base} disabled restaurants={[R()]} />)
    expect(screen.getByRole('button', { name: '하트' })).toBeDisabled()
    expect(screen.getByRole('button', { name: '일정에 넣기' })).toBeDisabled()
  })

  test('비었을 때 안내, 불러오기 실패 알림', () => {
    const { rerender } = render(<RestaurantList {...base} restaurants={[]} />)
    expect(screen.getByText('아직 저장한 맛집이 없어요')).toBeInTheDocument()
    rerender(<RestaurantList {...base} restaurants={[R()]} loadError />)
    expect(screen.getByText(/맛집을 불러오지 못했어요/)).toBeInTheDocument()
  })
})
