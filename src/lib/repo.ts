// 데이터베이스 읽기/쓰기. 함수 하나 = 쿼리 하나. 실패하면 throw.
import { supabase } from './supabase'
import type { Comment, Expense, Heart, Item, ItemInput, Member, PackingItem, Restaurant, RestaurantInput, Trip, TripInput, Voucher } from './types'
import type { Prepared } from './voucherFile'
import type { Decor, DecorItem, DecorSlot } from './decor'

function check<T>(res: { data: T | null; error: { message: string; code?: string } | null }): T {
  // 오류 코드도 함께 (가계부 대기열이 "계속 거절"과 "잠깐 문제"를 구분)
  if (res.error) throw Object.assign(new Error(res.error.message), { code: res.error.code })
  return res.data as T
}

export async function fetchTrip(): Promise<Trip> {
  const trip = check(await supabase.from('trips').select('*').order('start_date').limit(1).maybeSingle())
  if (!trip) throw new Error('여행이 아직 없어요. schema.sql의 insert를 실행했는지 확인하세요.')
  return trip as Trip
}

/** 여행 이름·여행지·기간 바꾸기 */
export async function updateTrip(id: string, input: TripInput): Promise<void> {
  const rows = check(await supabase.from('trips').update(input).eq('id', id).select('id')) as unknown[]
  // 바뀐 줄이 없으면(로그인이 끊겨 권한이 없는 등) 저장된 척하지 않기
  if (rows.length === 0) throw new Error('여행 정보가 저장되지 않았어요')
}

export async function listItems(tripId: string): Promise<Item[]> {
  return check(await supabase.from('items').select('*').eq('trip_id', tripId)) as Item[]
}

export const ITEM_GONE = '이미 지워진 일정이에요'

export const CATEGORY_NEEDS_SQL = '종류를 저장하려면 Supabase에서 009_item_category.sql을 먼저 실행해야 해요'

/** 서버에 category 칸이 아직 없다는 오류인지 (SQL 009 실행 전) */
const missingCategoryColumn = (e: unknown) =>
  e instanceof Error && (e as { code?: string }).code === 'PGRST204' && e.message.includes("'category'")

/**
 * 새 일정은 추가, id가 있으면 수정. 수정하는 사이 상대가 지웠으면 다시 만들지 않고 ITEM_GONE.
 * SQL 009 전이면: 종류를 안 골랐을 땐 category 빼고 다시(예전처럼), 골랐으면 CATEGORY_NEEDS_SQL.
 */
export async function saveItem(input: ItemInput): Promise<Item> {
  try {
    return await saveItemOnce(input)
  } catch (e) {
    if (!missingCategoryColumn(e)) throw e
    if (input.category != null) throw new Error(CATEGORY_NEEDS_SQL)
    const { category: _drop, ...rest } = input
    return saveItemOnce(rest)
  }
}

async function saveItemOnce(input: ItemInput): Promise<Item> {
  const { id, ...fields } = input
  if (!id) return check(await supabase.from('items').insert(fields).select().single()) as Item
  const rows = check(await supabase.from('items').update(fields).eq('id', id).select()) as Item[]
  if (rows.length === 0) throw new Error(ITEM_GONE)
  return rows[0]
}

export async function deleteItem(id: string): Promise<void> {
  check(await supabase.from('items').delete().eq('id', id))
}

export async function listHearts(tripId: string): Promise<Heart[]> {
  const rows = check(
    await supabase.from('hearts').select('item_id, member, items!inner(trip_id)').eq('items.trip_id', tripId),
  ) as (Heart & { items: unknown })[]
  return rows.map(({ item_id, member }) => ({ item_id, member }))
}

export async function toggleHeart(itemId: string, member: Member, on: boolean): Promise<void> {
  if (on) check(await supabase.from('hearts').upsert({ item_id: itemId, member }))
  else check(await supabase.from('hearts').delete().match({ item_id: itemId, member }))
}

export async function listComments(tripId: string): Promise<Comment[]> {
  const rows = check(
    await supabase
      .from('comments')
      .select('id, item_id, member, body, created_at, items!inner(trip_id)')
      .eq('items.trip_id', tripId)
      .order('created_at'),
  ) as (Comment & { items: unknown })[]
  return rows.map(({ items: _items, ...c }) => c)
}

export async function addComment(itemId: string, member: Member, body: string): Promise<Comment> {
  return check(await supabase.from('comments').insert({ item_id: itemId, member, body }).select().single()) as Comment
}

export async function updateComment(id: string, body: string): Promise<void> {
  check(await supabase.from('comments').update({ body }).eq('id', id))
}

export async function deleteComment(id: string): Promise<void> {
  check(await supabase.from('comments').delete().eq('id', id))
}

/** 준비물 목록 (만든 순서) */
export async function listPacking(tripId: string): Promise<PackingItem[]> {
  return check(await supabase.from('packing_items').select('*').eq('trip_id', tripId).order('created_at')) as PackingItem[]
}

export async function addPacking(tripId: string, name: string, owner: PackingItem['owner']): Promise<PackingItem> {
  return check(
    await supabase.from('packing_items').insert({ trip_id: tripId, name: name.trim(), owner }).select().single(),
  ) as PackingItem
}

/** 여러 개를 한 번에 (전부 들어가거나 하나도 안 들어감) */
export async function addPackingMany(tripId: string, names: string[]): Promise<void> {
  const rows = names.map((n) => ({ trip_id: tripId, name: n.trim(), owner: 'both' as const }))
  check(await supabase.from('packing_items').insert(rows))
}

export async function setPackingChecked(id: string, checked: boolean): Promise<void> {
  check(await supabase.from('packing_items').update({ checked }).eq('id', id))
}

export async function setPackingOwner(id: string, owner: PackingItem['owner']): Promise<void> {
  check(await supabase.from('packing_items').update({ owner }).eq('id', id))
}

export async function deletePacking(id: string): Promise<void> {
  check(await supabase.from('packing_items').delete().eq('id', id))
}

export const RESTAURANT_NEEDS_SQL = '맛집을 저장하려면 Supabase에서 011_restaurants.sql을 먼저 실행해야 해요'
export const RESTAURANT_GONE = '이미 지워진 맛집이에요'

/** 맛집 표가 아직 없다는 오류인지 (SQL 011 실행 전) */
const missingRestaurants = (e: unknown) =>
  e instanceof Error && /\brestaurants\b/.test(e.message) && /(does not exist|schema cache)/.test(e.message)

/** 맛집 목록 (저장한 순서) */
export async function listRestaurants(tripId: string): Promise<Restaurant[]> {
  return check(await supabase.from('restaurants').select('*').eq('trip_id', tripId).order('created_at')) as Restaurant[]
}

/** 새 맛집은 추가, id가 있으면 수정. 표가 없으면 RESTAURANT_NEEDS_SQL */
export async function saveRestaurant(input: RestaurantInput): Promise<Restaurant> {
  const { id, ...fields } = input
  try {
    if (!id) return check(await supabase.from('restaurants').insert(fields).select().single()) as Restaurant
    const rows = check(await supabase.from('restaurants').update(fields).eq('id', id).select()) as Restaurant[]
    if (rows.length === 0) throw new Error(RESTAURANT_GONE)
    return rows[0]
  } catch (e) {
    if (missingRestaurants(e)) throw new Error(RESTAURANT_NEEDS_SQL)
    throw e
  }
}

export async function deleteRestaurant(id: string): Promise<void> {
  check(await supabase.from('restaurants').delete().eq('id', id))
}

/** 맛집 하트: 누른 사람 칸만 바꿈 (둘이 동시에 눌러도 서로 안 덮어씀) */
export async function setRestaurantLike(id: string, member: Member, on: boolean): Promise<void> {
  const field = member === 'a' ? { liked_a: on } : { liked_b: on }
  check(await supabase.from('restaurants').update(field).eq('id', id))
}

/** 가계부 목록 */
export async function listExpenses(tripId: string): Promise<Expense[]> {
  return check(await supabase.from('expenses').select('*').eq('trip_id', tripId).order('created_at')) as Expense[]
}

/** 지출 추가. 같은 id가 이미 있으면 무시 (오프라인에서 적은 게 두 번 올라가도 한 줄) */
export async function addExpense(e: Expense): Promise<void> {
  check(await supabase.from('expenses').upsert(e, { onConflict: 'id', ignoreDuplicates: true }))
}

export async function deleteExpense(id: string): Promise<void> {
  check(await supabase.from('expenses').delete().eq('id', id))
}

/** 보관함 목록 (올린 순서) */
export async function listVouchers(tripId: string): Promise<Voucher[]> {
  return check(await supabase.from('vouchers').select('*').eq('trip_id', tripId).order('created_at')) as Voucher[]
}

/** 바우처 올리기: 원본 → 페이지 그림 → 목록에 한 줄. 중간에 실패하면 올린 파일을 지우고 throw */
export async function uploadVoucher(o: {
  tripId: string
  prepared: Prepared
  title: string
  itemId: string | null
  day: string | null
}): Promise<void> {
  const base = `${o.tripId}/${crypto.randomUUID()}`
  const isPdf = o.prepared.kind === 'pdf'
  const files = [
    { path: `${base}.${isPdf ? 'pdf' : 'jpg'}`, blob: o.prepared.main, type: isPdf ? 'application/pdf' : 'image/jpeg' },
    ...o.prepared.pages.map((blob, i) => ({ path: `${base}-p${i + 1}.jpg`, blob, type: 'image/jpeg' })),
  ]
  const done: string[] = []
  try {
    for (const f of files) {
      const up = await supabase.storage.from('vouchers').upload(f.path, f.blob, { contentType: f.type })
      if (up.error) throw new Error(up.error.message)
      done.push(f.path)
    }
    check(
      await supabase.from('vouchers').insert({
        trip_id: o.tripId, item_id: o.itemId, day: o.day, title: o.title.trim(), kind: o.prepared.kind,
        path: files[0].path, pages: files.slice(1).map((f) => f.path), size: o.prepared.main.size,
      }),
    )
  } catch (e) {
    if (done.length) await supabase.storage.from('vouchers').remove(done) // 정리 실패는 무시
    throw e
  }
}

/** 이름·연결된 일정·날짜 바꾸기. 그 사이 상대가 지웠으면 throw */
export async function updateVoucher(id: string, fields: Pick<Voucher, 'title' | 'item_id' | 'day'>): Promise<void> {
  const rows = check(await supabase.from('vouchers').update(fields).eq('id', id).select('id')) as unknown[]
  if (rows.length === 0) throw new Error('이미 지워진 바우처예요')
}

/** 목록에서 지우고 파일도 정리 (파일 정리 실패는 무시) */
export async function deleteVoucher(v: Pick<Voucher, 'id' | 'path' | 'pages'>): Promise<void> {
  check(await supabase.from('vouchers').delete().eq('id', v.id))
  await supabase.storage.from('vouchers').remove([v.path, ...v.pages])
}

/** 보관함 파일 받기 (오프라인 저장용) */
export async function downloadVoucherFile(path: string): Promise<Blob> {
  const res = await supabase.storage.from('vouchers').download(path)
  if (res.error || !res.data) throw new Error(res.error?.message ?? '받기 실패')
  return res.data
}

/** 커플 사진 올리기: 새 파일 저장 → 여행에 위치 기록 → 안 쓰는 파일 정리 */
export async function uploadCover(trip: Trip, photo: Blob): Promise<string> {
  const path = `${trip.id}/${Date.now()}.jpg`
  const up = await supabase.storage.from('covers').upload(path, photo, { contentType: 'image/jpeg' })
  if (up.error) throw new Error(up.error.message)
  check(await supabase.from('trips').update({ cover_path: path }).eq('id', trip.id))
  await cleanupCovers(trip.id)
  return path
}

/**
 * 지금 커버로 기록된 파일만 남기고 나머지 삭제.
 * 둘이 동시에 올려도 나중에 기록된 쪽 하나만 남는다. 실패해도 무시(저장 공간만 조금 더 씀).
 */
async function cleanupCovers(tripId: string): Promise<void> {
  try {
    const cur = await supabase.from('trips').select('cover_path').eq('id', tripId).single()
    const keep = (cur.data as { cover_path: string | null } | null)?.cover_path
    if (cur.error || !keep) return
    const list = await supabase.storage.from('covers').list(tripId)
    if (list.error || !list.data) return
    // 커버 파일 이름 = 올린 시각(숫자만). 같은 폴더의 꾸미기 사진(decor-…)은 절대 건드리지 않음
    // 지금 커버보다 나중 파일은 상대가 막 올리는 중일 수 있어 남겨 둠
    const stamp = (p: string) => Number(p.split('/').pop()?.split('.')[0]) || 0
    const stale = list.data
      .filter((f) => /^\d+\.jpg$/.test(f.name))
      .map((f) => `${tripId}/${f.name}`)
      .filter((p) => p !== keep && stamp(p) < stamp(keep))
    if (stale.length) await supabase.storage.from('covers').remove(stale)
  } catch {
    // 정리는 다음에 올릴 때 다시
  }
}

const SIGN_SEC = 60 * 60 * 24 * 7
const URLS_KEY = 'signed-urls:v1'
const MAX_SAVED = 30

/**
 * 비공개 사진(covers 보관함)을 7일간 볼 수 있는 주소.
 * 사진마다 받은 주소를 기기에 저장해 두고 하루 이상 남았으면 재사용한다.
 * (주소가 같아야 브라우저·오프라인 캐시가 사진을 다시 받지 않음)
 */
export async function signedUrl(
  path: string,
  { storage = globalThis.localStorage, now = Date.now() }: { storage?: Storage; now?: number } = {},
): Promise<string> {
  let saved: Record<string, { url: string; expiresAt: number }> = {}
  try {
    const v = JSON.parse(storage.getItem(URLS_KEY) ?? '{}')
    if (v && typeof v === 'object') saved = v
  } catch {
    // 깨졌으면 새로 받기
  }
  const hit = saved[path]
  if (hit && typeof hit.url === 'string' && hit.expiresAt - now > 86_400_000) return hit.url

  const res = await supabase.storage
    .from('covers')
    .createSignedUrl(path, SIGN_SEC)
    .catch((e: unknown) => ({ data: null, error: { message: String(e) } }))
  if (res.error || !res.data) {
    if (hit?.url) return hit.url // 오프라인: 기기에 저장된 주소라도 (사진은 기기 캐시에서)
    throw new Error(res.error?.message ?? 'no url')
  }
  delete saved[path] // 맨 뒤(가장 최근)로 다시 넣어서, 정리할 때 방금 받은 주소가 지워지지 않게
  saved[path] = { url: res.data.signedUrl, expiresAt: now + SIGN_SEC * 1000 }
  const keys = Object.keys(saved)
  for (const k of keys.slice(0, Math.max(0, keys.length - MAX_SAVED))) delete saved[k] // 오래된 것부터 정리
  try {
    storage.setItem(URLS_KEY, JSON.stringify(saved))
  } catch {
    // 저장 못 해도 이번엔 보여줌
  }
  return res.data.signedUrl
}

/** 커플 사진 주소 (signedUrl과 같음) */
export const coverUrl = signedUrl

/** 꾸미기 사진 올리기: 파일 → 최신 꾸미기 정보에서 그 자리만 바꿔 저장 → 예전 파일 정리 */
export async function uploadDecor(tripId: string, slot: DecorSlot, blob: Blob, round: boolean): Promise<void> {
  const ext = blob.type === 'image/png' ? 'png' : 'jpg'
  const path = `${tripId}/decor-${slot}-${Date.now()}.${ext}`
  const up = await supabase.storage.from('covers').upload(path, blob, { contentType: blob.type || 'image/jpeg' })
  if (up.error) throw new Error(up.error.message)
  let old: DecorItem | null
  try {
    old = await setDecorSlot(tripId, slot, { path, round })
  } catch (e) {
    // 저장이 안 됐을 때만 새 파일을 치움 (저장된 뒤엔 새 파일이 지금 사진이라 지우면 안 됨)
    await supabase.storage.from('covers').remove([path]).catch(() => {})
    throw e
  }
  if (old && old.path !== path) await removeDecorFile(old.path)
}

/** 꾸미기 사진 빼기 */
export async function removeDecor(tripId: string, slot: DecorSlot): Promise<void> {
  const old = await setDecorSlot(tripId, slot, null)
  if (old) await removeDecorFile(old.path)
}

/** 예전 꾸미기 파일 정리. 실패해도 무시(저장 공간만 조금 더 씀) */
async function removeDecorFile(path: string): Promise<void> {
  try {
    await supabase.storage.from('covers').remove([path])
  } catch {
    // 다음에
  }
}

/**
 * 꾸미기 한 자리만 바꿔 저장하고 예전 값 반환.
 * 008 SQL이 있으면 데이터베이스 안에서 한 번에 바꿈 → 둘이 동시에 다른 자리를 바꿔도 안 덮어씀.
 * 008 실행 전이면 예전 방식(읽고 → 그 자리만 바꿔 저장).
 */
async function setDecorSlot(tripId: string, slot: DecorSlot, item: DecorItem | null): Promise<DecorItem | null> {
  const r = await supabase.rpc('set_decor_slot', { p_trip: tripId, p_slot: slot, p_item: item })
  if (!r.error) return (r.data as DecorItem | null) ?? null
  if (r.error.code !== 'PGRST202') throw new Error(r.error.message) // PGRST202 = 함수가 아직 없음
  const cur = check(await supabase.from('trips').select('decor').eq('id', tripId).single()) as { decor: Decor | null }
  const decor: Decor = { ...(cur?.decor ?? {}) }
  const old = decor[slot] ?? null
  if (item) decor[slot] = item
  else delete decor[slot]
  const rows = check(await supabase.from('trips').update({ decor }).eq('id', tripId).select('id')) as unknown[]
  if (rows.length === 0) throw new Error('꾸미기를 저장하지 못했어요')
  return old
}

/** trips/items/hearts/comments 중 무엇이든 바뀌면 onChange. 반환값을 부르면 구독 해제. */
export function subscribe(tripId: string, onChange: () => void, onReconnect?: () => void): () => void {
  // 처음 연결(SUBSCRIBED)은 첫 불러오기가 이미 다루니 건너뛰고, 끊겼다 다시 연결됐을 때만 알림
  const watch = () => {
    let seen = false
    return (status: string) => {
      if (status !== 'SUBSCRIBED') return
      if (seen) onReconnect?.()
      seen = true
    }
  }
  const channel = supabase.channel(`trip-${tripId}`)
  for (const table of ['trips', 'items', 'hearts', 'comments']) {
    channel.on('postgres_changes', { event: '*', schema: 'public', table }, onChange)
  }
  channel.subscribe(watch())
    // 나중에 생긴 표(준비물·보관함·가계부·맛집)는 따로: 표가 아직 없어도(SQL 실행 전) 다른 실시간 알림은 멀쩡하게
  const extras = ['packing_items', 'vouchers', 'expenses', 'restaurants'].map((table) => {
    const ch = supabase.channel(`trip-${tripId}-${table}`)
    ch.on('postgres_changes', { event: '*', schema: 'public', table }, onChange)
    ch.subscribe(watch())
    return ch
  })
  return () => {
    void supabase.removeChannel(channel)
    extras.forEach((ch) => void supabase.removeChannel(ch))
  }
}
