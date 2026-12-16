// 맛집 저장소 도우미: 일정에 이미 있는지, 같은 맛집인지, 구글 지도 링크
import { samePlaceItems, sameName } from './duplicates'
import type { Item, Restaurant } from './types'

/** 이 맛집이 이미 들어간 일정 날짜들 (날짜 순, 겹치지 않게) */
export function scheduledDays(r: Pick<Restaurant, 'name' | 'google_place_id'>, items: Item[]): string[] {
  const days = samePlaceItems({ place_name: r.name, google_place_id: r.google_place_id }, items).map((i) => i.day)
  return [...new Set(days)]
}

/** 같은 맛집 (둘 다 장소 번호가 있으면 번호로, 아니면 이름으로). 자기 자신(id)은 뺌 */
export function sameRestaurants(target: { id?: string; name: string; google_place_id: string | null }, list: Restaurant[]): Restaurant[] {
  return list
    .filter((r) => r.id !== target.id)
    .filter((r) => (target.google_place_id && r.google_place_id ? r.google_place_id === target.google_place_id : sameName(r.name, target.name)))
}

/** 구글 지도에서 그 장소 열기 https://developers.google.com/maps/documentation/urls/get-started#search-action */
export function placeUrl(r: Pick<Restaurant, 'name' | 'lat' | 'lng' | 'google_place_id'>): string {
  const p = new URLSearchParams({ api: '1', query: r.lat != null && r.lng != null ? `${r.lat},${r.lng}` : r.name })
  if (r.google_place_id) p.set('query_place_id', r.google_place_id)
  return `https://www.google.com/maps/search/?${p}`
}

/** 하트 수 (둘 다 = 2) */
export const likeCount = (r: Restaurant) => Number(r.liked_a) + Number(r.liked_b)
