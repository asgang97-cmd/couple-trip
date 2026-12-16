import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, test, vi } from 'vitest'
import type { Restaurant } from '../lib/types'
import type { PickedPlace } from './ItemForm'
import { RestaurantForm } from './RestaurantForm'

const R = (o: Partial<Restaurant> = {}): Restaurant => ({ id: 'r1', trip_id: 't1', name: '이치란 라멘', memo: '', lat: 35.7, lng: 139.8, google_place_id: 'g1', created_by: 'b', liked_a: false, liked_b: false, created_at: '1', ...o })
const base = { tripId: 't1', member: 'a' as const, all: [] as Restaurant[], onSave: vi.fn(async () => {}), onClose: vi.fn() }

afterEach(() => vi.restoreAllMocks())

describe('RestaurantForm', () => {
  test('이름이 없으면 저장 못 함', () => {
    render(<RestaurantForm {...base} />)
    expect(screen.getByRole('button', { name: '저장' })).toBeDisabled()
  })

  test('장소 검색으로 고르면 이름·위치가 채워져 저장됨', async () => {
    const onSave = vi.fn(async () => {})
    let pick: ((p: PickedPlace) => void) | null = null
    render(<RestaurantForm {...base} onSave={onSave} renderPlaceSearch={(p) => ((pick = p), null)} />)
    await userEvent.click(document.body)
    pick!({ name: '스시잔마이', lat: 1, lng: 2, placeId: 'g7' })
    await screen.findByDisplayValue('스시잔마이')
    await userEvent.type(screen.getByLabelText('메모'), '참치!')
    await userEvent.click(screen.getByRole('button', { name: '저장' }))
    expect(onSave).toHaveBeenCalledWith({ trip_id: 't1', name: '스시잔마이', memo: '참치!', lat: 1, lng: 2, google_place_id: 'g7', created_by: 'a' })
  })

  test('수정: id와 처음 저장한 사람 유지, 삭제 버튼', async () => {
    const onSave = vi.fn(async () => {})
    const onDelete = vi.fn(async () => {})
    render(<RestaurantForm {...base} initial={R()} onSave={onSave} onDelete={onDelete} />)
    await userEvent.click(screen.getByRole('button', { name: '저장' }))
    expect(onSave).toHaveBeenCalledWith(expect.objectContaining({ id: 'r1', created_by: 'b', name: '이치란 라멘' }))
    await userEvent.click(screen.getByRole('button', { name: '삭제' }))
    expect(onDelete).toHaveBeenCalled()
  })

  test('같은 맛집이 이미 있으면 확인 (취소하면 저장 안 함)', async () => {
    const onSave = vi.fn(async () => {})
    const ask = vi.spyOn(window, 'confirm').mockReturnValue(false)
    render(<RestaurantForm {...base} all={[R()]} onSave={onSave} />)
    await userEvent.type(screen.getByLabelText('이름'), '이치란 라멘')
    await userEvent.click(screen.getByRole('button', { name: '저장' }))
    expect(ask).toHaveBeenCalledWith(expect.stringContaining('이미 저장한 맛집이에요'))
    expect(onSave).not.toHaveBeenCalled()
  })
})
