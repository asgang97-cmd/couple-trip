import { describe, expect, test } from 'vitest'
import { makeItem } from '../test-fixtures'
import type { Restaurant } from './types'
import { placeUrl, sameRestaurants, scheduledDays } from './restaurants'

const R = (o: Partial<Restaurant> = {}): Restaurant => ({ id: 'r1', trip_id: 't1', name: '이치란 라멘', memo: '', lat: 35.7, lng: 139.8, google_place_id: 'g1', created_by: 'a', liked_a: false, liked_b: false, created_at: '1', ...o })

describe('맛집 도우미', () => {
  test('일정에 이미 있는 날: 장소 번호가 같거나(둘 다 있으면) 이름이 같으면, 날짜 순, 겹치지 않게', () => {
    const items = [
      makeItem({ id: 'i1', day: '2027-01-12', google_place_id: 'g1', place_name: '다른 이름' }),
      makeItem({ id: 'i2', day: '2027-01-10', google_place_id: null, place_name: '이치란라멘' }),
      makeItem({ id: 'i3', day: '2027-01-12', google_place_id: 'g1', place_name: '저녁' }),
      makeItem({ id: 'i4', day: '2027-01-11', google_place_id: 'g9', place_name: '이치란 라멘' }),
    ]
    expect(scheduledDays(R(), items)).toEqual(['2027-01-10', '2027-01-12'])
  })

  test('같은 맛집 찾기 (자기 자신은 빼고)', () => {
    const list = [R({ id: 'r1' }), R({ id: 'r2', google_place_id: null, name: '이치란라멘' }), R({ id: 'r3', name: '스시', google_place_id: 'g3' })]
    expect(sameRestaurants({ name: '이치란 라멘', google_place_id: 'g1' }, list).map((r) => r.id)).toEqual(['r1', 'r2'])
    expect(sameRestaurants({ id: 'r1', name: '이치란 라멘', google_place_id: 'g1' }, list).map((r) => r.id)).toEqual(['r2'])
  })

  test('구글 지도 링크: 장소 번호가 있으면 함께, 위치 없으면 이름으로 검색', () => {
    const u = new URL(placeUrl(R()))
    expect(u.origin + u.pathname).toBe('https://www.google.com/maps/search/')
    expect(u.searchParams.get('query')).toBe('35.7,139.8')
    expect(u.searchParams.get('query_place_id')).toBe('g1')
    const v = new URL(placeUrl(R({ lat: null, lng: null, google_place_id: null })))
    expect(v.searchParams.get('query')).toBe('이치란 라멘')
    expect(v.searchParams.has('query_place_id')).toBe(false)
  })
})
