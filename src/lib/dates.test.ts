import { describe, expect, test } from 'vitest'
import { countHiddenItems, daysUntil, groupItemsByDay, itemsInTrip, nextSortOrder, sortOrderForSave, parseLocalDate, toDateString, tripDays, tripPhaseLabel, tripRangeLabel } from './dates'
import { makeItem } from '../test-fixtures'
import type { Item } from './types'

describe('parseLocalDate / toDateString', () => {
  test('parseLocalDate는 로컬 자정', () => {
    const d = parseLocalDate('2027-01-10')
    expect([d.getFullYear(), d.getMonth(), d.getDate(), d.getHours()]).toEqual([2027, 0, 10, 0])
  })

  test('toDateString 왕복', () => {
    expect(toDateString(parseLocalDate('2027-02-01'))).toBe('2027-02-01')
  })
})

describe('daysUntil', () => {
  test('기본', () => expect(daysUntil('2027-01-10', new Date(2027, 0, 1, 12, 0))).toBe(9))
  test('자정 직후', () => expect(daysUntil('2027-01-10', new Date(2027, 0, 1, 0, 30))).toBe(9))
  test('당일 밤', () => expect(daysUntil('2027-01-10', new Date(2027, 0, 10, 23, 59))).toBe(0))
  test('지난 날', () => expect(daysUntil('2027-01-10', new Date(2027, 0, 12, 9, 0))).toBe(-2))
})

describe('tripPhaseLabel', () => {
  const S = '2027-01-10'
  const E = '2027-01-14'
  test('출발 전', () => expect(tripPhaseLabel(S, E, new Date(2027, 0, 1, 0, 30))).toBe('D-9'))
  test('출발일', () => expect(tripPhaseLabel(S, E, new Date(2027, 0, 10, 8, 0))).toBe('D-DAY'))
  test('여행 중', () => expect(tripPhaseLabel(S, E, new Date(2027, 0, 12, 23, 0))).toBe('여행 3일차'))
  test('마지막 날', () => expect(tripPhaseLabel(S, E, new Date(2027, 0, 14, 9, 0))).toBe('여행 5일차'))
  test('다녀온 뒤', () => expect(tripPhaseLabel(S, E, new Date(2027, 0, 16, 9, 0))).toBe('다녀온 지 2일'))
})

describe('tripDays', () => {
  test('월 경계', () => {
    expect(tripDays('2027-01-30', '2027-02-01')).toEqual(['2027-01-30', '2027-01-31', '2027-02-01'])
  })
})

function item(over: Partial<Item>): Item {
  return {
    id: Math.random().toString(36),
    trip_id: 't',
    day: '2027-01-10',
    time: null,
    place_name: '',
    memo: '',
    booking_code: '',
    booking_url: '',
    cost_amount: null,
    cost_currency: 'JPY',
    lat: null,
    lng: null,
    google_place_id: null,
    created_by: 'a',
    sort_order: 0,
    created_at: '2026-11-14T00:00:00Z',
    updated_at: '2026-11-14T00:00:00Z',
    ...over,
  }
}

describe('groupItemsByDay', () => {
  test('시간순, 시간 없는 건 뒤에 sort_order순, 빈 날도 키 존재, days에 없는 날짜 항목은 제외', () => {
    const D1 = '2027-01-10'
    const D2 = '2027-01-11'
    const items = [
      item({ day: D1, time: '14:00', place_name: 'p14' }),
      item({ day: D1, time: null, sort_order: 2, place_name: 'n2' }),
      item({ day: D1, time: '09:30', place_name: 'p0930' }),
      item({ day: D1, time: null, sort_order: 1, place_name: 'n1' }),
      item({ day: '2027-03-01', place_name: 'outside' }),
    ]
    const g = groupItemsByDay(items, [D1, D2])
    expect(Object.keys(g)).toEqual([D1, D2])
    expect(g[D1].map((i) => i.place_name)).toEqual(['p0930', 'p14', 'n1', 'n2'])
    expect(g[D2]).toEqual([])
  })
})

describe('nextSortOrder', () => {
  test('그날 마지막 순서 + 1, 비어 있으면 1', () => {
    expect(nextSortOrder([makeItem({ sort_order: 3 }), makeItem({ sort_order: 7 })])).toBe(8)
    expect(nextSortOrder([])).toBe(1)
  })
})

describe('itemsInTrip', () => {
  test('여행 기간 밖(목록에 안 보이는) 일정은 빼서, 전체 비용 합계와 목록이 맞게', () => {
    const inside = makeItem({ day: '2027-01-11' })
    const outside = makeItem({ day: '2027-01-20' })
    expect(itemsInTrip([inside, outside], ['2027-01-10', '2027-01-11'])).toEqual([inside])
  })
})

describe('countHiddenItems', () => {
  const items = [makeItem({ day: '2027-01-10' }), makeItem({ day: '2027-01-13' }), makeItem({ day: '2027-01-14' })]
  test('새 기간 밖으로 밀려나는 일정 개수', () => {
    expect(countHiddenItems(items, '2027-01-10', '2027-01-12')).toBe(2)
  })
  test('모두 기간 안이면 0', () => {
    expect(countHiddenItems(items, '2027-01-09', '2027-01-14')).toBe(0)
  })
})

describe('sortOrderForSave', () => {
  const it = (day: string, sort_order: number) => ({ day, sort_order }) as never
  const byDay = { '2027-01-11': [it('2027-01-11', 4)], '2027-01-12': [it('2027-01-12', 2), it('2027-01-12', 7)] }
  test('같은 날이면 그대로', () => {
    expect(sortOrderForSave({ day: '2027-01-11', sort_order: 3 }, '2027-01-11', byDay)).toBe(3)
  })
  test('폼이 열린 날과 다른 날에 새로 넣으면 그날 맨 뒤', () => {
    expect(sortOrderForSave({ day: '2027-01-12', sort_order: 1 }, '2027-01-11', byDay)).toBe(8)
  })
  test('빈 날로 옮기면 1', () => {
    expect(sortOrderForSave({ day: '2027-01-13', sort_order: 5 }, '2027-01-11', byDay)).toBe(1)
  })
})

describe('tripRangeLabel', () => {
  test('12월 27일부터 3박 4일', () => {
    expect(tripRangeLabel('2026-12-27', '2026-12-30')).toBe('12월 27일부터 3박 4일')
  })
  test('하루짜리 여행', () => {
    expect(tripRangeLabel('2026-12-27', '2026-12-27')).toBe('12월 27일 하루')
  })
})
