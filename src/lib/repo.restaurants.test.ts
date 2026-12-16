import { beforeEach, describe, expect, test, vi } from 'vitest'

// supabase 쿼리 체인 흉내 (repo.test.ts와 같은 방식)
let calls: [string, ...unknown[]][] = []
let queue: { data: unknown; error: unknown }[] = []
const ok = { data: null, error: null }
function chain(): unknown {
  return new Proxy({}, {
    get(_, prop: string) {
      if (prop === 'then') return (resolve: (v: unknown) => void) => resolve(queue.shift() ?? ok)
      return (...args: unknown[]) => (calls.push([prop, ...args]), chain())
    },
  })
}
const channels: string[] = []
vi.mock('./supabase', () => ({
  supabase: {
    from: (t: string) => (calls.push(['from', t]), chain()),
    channel: (name: string) => {
      channels.push(name)
      const ch = { on: () => ch, subscribe: () => ch }
      return ch
    },
    removeChannel: async () => {},
  },
}))

const { saveRestaurant, setRestaurantLike, deleteRestaurant, listRestaurants, subscribe, RESTAURANT_NEEDS_SQL } = await import('./repo')

const input = { trip_id: 't1', name: '이치란 라멘', memo: '줄 길대', lat: 35.7, lng: 139.8, google_place_id: 'p1', created_by: 'a' as const }
const noTable = { data: null, error: { code: '42P01', message: 'relation "public.restaurants" does not exist' } }
const noCache = { data: null, error: { code: 'PGRST205', message: "Could not find the table 'public.restaurants' in the schema cache" } }

describe('맛집 repo', () => {
  beforeEach(() => {
    calls = []
    queue = []
  })

  test('새로 저장 = insert, 수정 = update + id', async () => {
    queue = [{ data: { ...input, id: 'r1' }, error: null }]
    await saveRestaurant(input)
    expect(calls).toContainEqual(['from', 'restaurants'])
    expect(calls.find((c) => c[0] === 'insert')?.[1]).toMatchObject({ name: '이치란 라멘', trip_id: 't1' })
    calls = []
    queue = [{ data: [{ ...input, id: 'r1' }], error: null }]
    await saveRestaurant({ ...input, id: 'r1' })
    expect(calls.map((c) => c[0])).toContain('update')
    expect(calls).toContainEqual(['eq', 'id', 'r1'])
  })

  test('표가 아직 없으면(SQL 011 전) 저장은 SQL 먼저 실행하라는 문구', async () => {
    queue = [noTable]
    await expect(saveRestaurant(input)).rejects.toThrow(RESTAURANT_NEEDS_SQL)
    queue = [noCache]
    await expect(saveRestaurant(input)).rejects.toThrow(RESTAURANT_NEEDS_SQL)
  })

  test('하트: 누른 사람 칸만 바꿈', async () => {
    await setRestaurantLike('r1', 'a', true)
    expect(calls.find((c) => c[0] === 'update')?.[1]).toEqual({ liked_a: true })
    calls = []
    await setRestaurantLike('r1', 'b', false)
    expect(calls.find((c) => c[0] === 'update')?.[1]).toEqual({ liked_b: false })
  })

  test('목록·지우기', async () => {
    queue = [{ data: [], error: null }]
    expect(await listRestaurants('t1')).toEqual([])
    expect(calls).toContainEqual(['eq', 'trip_id', 't1'])
    await deleteRestaurant('r1')
    expect(calls.map((c) => c[0])).toContain('delete')
  })

  test('실시간: 맛집 표도 따로 들음 (표가 없어도 다른 알림은 멀쩡하게)', () => {
    const off = subscribe('t1', () => {})
    expect(channels).toContain('trip-t1-restaurants')
    off()
  })
})
