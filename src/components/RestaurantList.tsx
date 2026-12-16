// 맛집 저장소: 날짜 없이 모아 둔 맛집 후보. 하트 많은 순, 같으면 저장한 순
import { useState } from 'react'
import { likeCount, placeUrl, scheduledDays } from '../lib/restaurants'
import type { Item, Member, Restaurant } from '../lib/types'
import { theme } from '../theme'
import { Icon } from './Icon'
import { Mascot } from './Mascot'

interface Props {
  restaurants: Restaurant[]
  /** 여행 전체 일정 (이미 일정에 들어갔는지 알려 주기용) */
  items: Item[]
  days: string[]
  member: Member
  disabled: boolean // 오프라인이면 보기만
  loadError?: boolean
  onEdit: (r: Restaurant) => void
  /** 실패하면 throw (알림은 부르는 쪽에서) */
  onLike: (id: string, on: boolean) => Promise<void>
  onSchedule: (r: Restaurant) => void
}

const liked = (r: Restaurant, m: Member) => (m === 'a' ? r.liked_a : r.liked_b)

export function RestaurantList({ restaurants, items, days, member, disabled, loadError = false, onEdit, onLike, onSchedule }: Props) {
  // 서버 응답 전에도 하트가 바로 바뀌어 보이게
  const [pending, setPending] = useState<Record<string, boolean>>({})
  const shown = restaurants
    .map((r) => (r.id in pending ? { ...r, [member === 'a' ? 'liked_a' : 'liked_b']: pending[r.id] } : r))
    .sort((x, y) => likeCount(y) - likeCount(x) || (x.created_at < y.created_at ? -1 : x.created_at > y.created_at ? 1 : 0))

  async function like(r: Restaurant) {
    const on = !liked(r, member)
    setPending((p) => ({ ...p, [r.id]: on }))
    try {
      await onLike(r.id, on)
    } catch {
      // 부르는 쪽에서 알림
    } finally {
      setPending((p) => {
        const { [r.id]: _done, ...rest } = p
        return rest
      })
    }
  }

  return (
    <section className="restaurants" aria-label="맛집">
      {loadError && <p className="error">맛집을 불러오지 못했어요. 인터넷 연결을 확인해 주세요</p>}
      {shown.length === 0 && !loadError ? (
        <div className="empty-pond">
          <div className="pond-perch" aria-hidden="true">
            <Mascot slot="empty" size={80} />
          </div>
          <p className="empty-title">아직 저장한 맛집이 없어요</p>
          <p className="empty">아래 + 버튼으로 가 보고 싶은 맛집을 모아 두세요</p>
        </div>
      ) : (
        <ul className="rest-list">
          {shown.map((r) => {
            const on = liked(r, member)
            const when = scheduledDays(r, items)
              .map((d) => days.indexOf(d))
              .filter((n) => n >= 0)
              .map((n) => `${n + 1}일차`)
            return (
              <li key={r.id} className="card rest-card">
                <h3>
                  <button type="button" className="rest-open" aria-label={`${r.name} 고치기`} onClick={() => onEdit(r)} disabled={disabled}>
                    <span className="rest-name">{r.name}</span>
                  </button>
                </h3>
                {r.memo && <p className="row-sub rest-memo">{r.memo}</p>}
                {when.length > 0 && <p className="rest-when">{when.join(', ')} 일정에 있어요</p>}
                <div className="card-actions rest-actions">
                  <button type="button" className="ghost heart-btn" aria-label="하트" aria-pressed={on} disabled={disabled} onClick={() => void like(r)}>
                    <span className="hearts">
                      {r.liked_a && r.liked_b ? (
                        <><Icon name="heart" filled /><Icon name="heart" filled /></>
                      ) : r.liked_a || r.liked_b ? (
                        <>{theme.emoji[r.liked_a ? 'a' : 'b']}<Icon name="heart" filled /></>
                      ) : (
                        <Icon name="heart" />
                      )}
                    </span>
                  </button>
                  <a className="ghost-link" href={placeUrl(r)} target="_blank" rel="noopener noreferrer">
                    <Icon name="map" size={18} />지도
                  </a>
                  <span className="spacer" />
                  <button type="button" className="rest-schedule" disabled={disabled} onClick={() => onSchedule(r)}>일정에 넣기</button>
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}
