// 맛집 저장·수정 창: 장소 검색 + 이름 + 메모
import { useState, type FormEvent, type ReactNode } from 'react'
import { sameRestaurants } from '../lib/restaurants'
import type { Member, Restaurant, RestaurantInput } from '../lib/types'
import { theme } from '../theme'
import { Icon } from './Icon'
import type { PickedPlace } from './ItemForm'

interface Props {
  tripId: string
  member: Member
  initial?: Restaurant
  /** 저장해 둔 맛집 전부 (같은 곳을 또 저장하면 알리기용) */
  all: Restaurant[]
  /** 실패하면 throw (알림은 부르는 쪽에서, 창은 그대로) */
  onSave: (input: RestaurantInput) => Promise<void>
  onDelete?: () => Promise<void>
  onClose: () => void
  renderPlaceSearch?: (onPick: (p: PickedPlace) => void) => ReactNode
}

export function RestaurantForm({ tripId, member, initial, all, onSave, onDelete, onClose, renderPlaceSearch }: Props) {
  const [location, setLocation] = useState(
    initial?.lat != null && initial?.lng != null ? { lat: initial.lat, lng: initial.lng, placeId: initial.google_place_id } : null,
  )
  const [name, setName] = useState(initial?.name ?? '')
  const [memo, setMemo] = useState(initial?.memo ?? '')
  const [busy, setBusy] = useState(false)
  const canSave = name.trim() !== '' && !busy

  /** 같은 맛집이 이미 있으면 확인 (막지 않음). false = 취소 */
  function confirmDuplicate(): boolean {
    const dups = sameRestaurants({ id: initial?.id, name: name.trim(), google_place_id: location?.placeId ?? null }, all)
    if (dups.length === 0) return true
    const lines = dups.slice(0, 3).map((r) => `· ${r.name} (${theme.names[r.created_by]})`)
    return confirm(['이미 저장한 맛집이에요', ...lines, '그래도 저장할까요?'].join('\n'))
  }

  async function submit(e: FormEvent) {
    e.preventDefault()
    if (!canSave || !confirmDuplicate()) return
    setBusy(true)
    try {
      await onSave({
        ...(initial ? { id: initial.id } : {}),
        trip_id: tripId,
        name: name.trim(),
        memo: memo.trim(),
        lat: location?.lat ?? null,
        lng: location?.lng ?? null,
        google_place_id: location?.placeId ?? null,
        created_by: initial?.created_by ?? member,
      })
    } catch {
      // 부르는 쪽에서 알림. 쓴 내용은 남겨둠
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="sheet-backdrop">
      <form className="sheet stack" onSubmit={submit} onClick={(e) => e.stopPropagation()}>
        <div className="sheet-head">
          <h2>{initial ? '맛집 수정' : '맛집 저장'}</h2>
          <button type="button" className="ghost" onClick={onClose}>닫기</button>
        </div>
        {renderPlaceSearch?.((p) => {
          setLocation({ lat: p.lat, lng: p.lng, placeId: p.placeId })
          setName((cur) => (cur.trim() ? cur : p.name))
        })}
        {location && (
          <div className="location-chip">
            <span className="with-icon"><Icon name="pin" size={16} />지도에 표시돼요</span>
            <button type="button" className="ghost" onClick={() => setLocation(null)}>위치 지우기</button>
          </div>
        )}
        <label htmlFor="r-name">이름</label>
        <input id="r-name" value={name} onChange={(e) => setName(e.target.value)} maxLength={200} placeholder="예: 이치란 라멘" />
        <label htmlFor="r-memo">메모</label>
        <textarea id="r-memo" rows={2} value={memo} onChange={(e) => setMemo(e.target.value)} maxLength={500} placeholder="예: 줄 길대, 아침에 가기" />
        <button type="submit" disabled={!canSave}>저장</button>
        {onDelete && (
          <button type="button" className="danger" disabled={busy} onClick={() => void onDelete()}>삭제</button>
        )}
      </form>
    </div>
  )
}
