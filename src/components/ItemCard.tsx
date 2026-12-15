import { useState, type CSSProperties } from 'react'
import type { CardTone } from '../lib/cardTone'
import { categoryInfo } from '../lib/category'
import { hoursMessage, type HoursWarning } from '../lib/hours'
import { directionsUrl } from '../lib/maps'
import { formatMoney, toKrw } from '../lib/money'
import type { Comment, Heart, Item, Member, Trip, Voucher } from '../lib/types'
import { theme } from '../theme'
import { CommentThread } from './CommentThread'
import { HeartBurst } from './HeartBurst'
import { Icon } from './Icon'
import { motionOk } from '../lib/motion'
import { Mascot } from './Mascot'

interface Props {
  item: Item
  trip: Trip
  member: Member
  rate: number | null
  hearts: Heart[] // 이 항목의 하트만
  comments: Comment[] // 이 항목의 댓글만
  disabled: boolean
  onEdit: () => void
  onToggleHeart: (on: boolean) => Promise<void>
  onAddComment: (body: string) => Promise<void>
  onEditComment: (id: string, body: string) => Promise<void>
  onDeleteComment: (id: string) => Promise<void>
  vouchers: Voucher[] // 이 일정에 붙은 바우처
  onOpenVoucher: (v: Voucher) => void
  onAddVoucher: (file: File) => void
  hoursWarning?: HoursWarning | null // 그날 휴무·영업시간 밖·곧 마감
  /** 목록 맨 위에 크게 보일 때 시간 옆 표시 ('다음 일정'·'첫 일정'). 있으면 큰 카드 */
  featured?: string | null
  /** 한 줄로 접어 두고 장소를 누르면 펼침 (다음 일정 아래 나머지 일정) */
  compact?: boolean
  /** clay 색 카드 색 (기본 크림) */
  tone?: CardTone
  /** 화면 순서: 등장 움직임 지연에 씀 */
  order?: number
  /** 카드 모서리 캐릭터 사진 자리 (없으면 안 그림) */
  mascotSlot?: 'coverA' | 'coverB' | 'day' | null
}

/** 하트: 둘 다 → 하트 두 개, 한 명 → 그 사람 이모지 + 하트, 없음 → 빈 하트 */
function HeartLabel({ hearts }: { hearts: Heart[] }) {
  if (hearts.length >= 2) {
    return (
      <span className="hearts both">
        <Icon name="heart" filled />
        <Icon name="heart" filled />
        <span className="visually-hidden">둘 다 좋아해요</span>
      </span>
    )
  }
  if (hearts.length === 1) {
    return (
      <span className="hearts">
        {theme.emoji[hearts[0].member]}
        <Icon name="heart" filled />
      </span>
    )
  }
  return (
    <span className="hearts">
      <Icon name="heart" />
    </span>
  )
}

const isWebUrl = (u: string) => /^https?:\/\//i.test(u)

function costLabel(amount: number, currency: string, rate: number | null): string {
  const local = formatMoney(amount, currency)
  if (currency === 'KRW') return local
  const krw = toKrw(amount, currency, rate)
  return krw === null ? local : `${local} (≈ ${formatMoney(krw, 'KRW')})`
}

export function ItemCard({
  item, member, rate, hearts, comments, disabled, onEdit, onToggleHeart, onAddComment, onEditComment, onDeleteComment,
  vouchers, onOpenVoucher, onAddVoucher, hoursWarning, featured = null, compact = false,
  tone = 'cream', order = 0, mascotSlot = null,
}: Props) {
  const [showComments, setShowComments] = useState(false)
  const [expanded, setExpanded] = useState(false)
  const [burst, setBurst] = useState(0) // 하트를 켤 때마다 1씩: 하트 퐁
  const open = !compact || expanded
  const mine = hearts.some((h) => h.member === member)

  async function copyCode() {
    try {
      await navigator.clipboard.writeText(item.booking_code)
    } catch {
      // 복사가 막힌 브라우저면 길게 눌러 복사
    }
  }

  const cat = categoryInfo(item.category)
  const cost = item.cost_amount !== null ? costLabel(item.cost_amount, item.cost_currency, rate) : null
  // 접힌 카드는 조각 하나만 (clay): 영업시간 경고 > 댓글 > 비용
  const closedFrag = hoursWarning ? null : comments.length > 0 ? `💬 댓글 ${comments.length}개` : cost
  const shape = featured ? 'card featured' : compact && !open ? 'card compact' : 'card'
  return (
    <article className={`${shape} tone-${tone}`} style={{ '--i': order } as CSSProperties}>
      <div className="card-head">
        <span className="when">
          {cat && <span className="cat" role="img" aria-label={cat.label}>{cat.icon}</span>}
          <span className="time">{item.time ?? '시간 미정'}</span>
          {featured && <span className="lead-badge">{featured}</span>}
        </span>
        <span className="who" role="img" aria-label={`작성: ${theme.names[item.created_by]}`}>{theme.emoji[item.created_by]}</span>
      </div>
      <h3>
        {compact ? (
          <button type="button" className="row-toggle" aria-expanded={open} onClick={() => setExpanded((v) => !v)}>{item.place_name}</button>
        ) : item.place_name}
      </h3>
      {hoursWarning && <div className="frag"><p className="hours-warning" role="note">{hoursMessage(hoursWarning)}</p></div>}
      {!open && closedFrag && <div className="frag"><p className="row-sub">{closedFrag}</p></div>}
      {open && <>
      {(item.memo || cost) && (
        <div className="frag">
          {item.memo && <p className="memo">{item.memo}</p>}
          {cost && <p className="cost">{cost}</p>}
        </div>
      )}
      {((item.lat !== null && item.lng !== null) || item.booking_code || isWebUrl(item.booking_url)) && (
      <div className="frag frag-go">
      {item.lat !== null && item.lng !== null && (
        <a className="go-link" href={directionsUrl([item])!} target="_blank" rel="noopener noreferrer"><Icon name="pin" size={16} />여기로 길찾기</a>
      )}
      {(item.booking_code || isWebUrl(item.booking_url)) && (
        <div className="booking">
          {item.booking_code && (
            <button type="button" className="chip" onClick={copyCode} title="눌러서 복사">
              <Icon name="ticket" size={16} /><span>{item.booking_code}</span>
            </button>
          )}
          {isWebUrl(item.booking_url) && (
            <a href={item.booking_url} target="_blank" rel="noopener noreferrer">예약 페이지</a>
          )}
        </div>
      )}
      </div>
      )}
      <div className="frag card-vouchers">
        {vouchers.map((v) => (
          <button key={v.id} type="button" className="chip voucher-chip" aria-label={`${v.title} 열기`} onClick={() => onOpenVoucher(v)}>
            <Icon name="ticket" size={16} />
            <span>{v.title}</span>
          </button>
        ))}
        <label className={`chip voucher-add${disabled ? ' off' : ''}`}>
          <Icon name="plus" size={16} />
          바우처
          <input
            type="file"
            accept="image/*,application/pdf,.pdf"
            aria-label={`${item.place_name}에 바우처 올리기`}
            disabled={disabled}
            onChange={(e) => {
              const f = e.target.files?.[0]
              if (f) onAddVoucher(f)
              e.target.value = ''
            }}
          />
        </label>
      </div>
      <div className="card-actions">
        <button type="button" className="ghost heart-btn" aria-label="하트" aria-pressed={mine} disabled={disabled} onClick={(e) => {
          if (!mine) {
            setBurst((b) => b + 1)
            const icon = e.currentTarget.querySelector('.hearts')
            if (motionOk() && icon && typeof icon.animate === 'function') {
              icon.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.45)' }, { transform: 'scale(1)' }], { duration: 420, easing: 'cubic-bezier(0.34, 1.56, 0.64, 1)' })
            }
          }
          void onToggleHeart(!mine)
        }}>
          <HeartLabel hearts={hearts} />
          <HeartBurst fire={burst} />
        </button>
        <button type="button" className="ghost" aria-label={`댓글 ${comments.length}개`} aria-expanded={showComments} onClick={() => setShowComments((v) => !v)}>
          <Icon name="chat" /> {comments.length}
        </button>
        <span className="spacer" />
        <button type="button" className="ghost" onClick={onEdit} disabled={disabled}>수정</button>
      </div>
      {showComments && (
        <div className="frag frag-comments">
        <CommentThread
          comments={comments}
          member={member}
          disabled={disabled}
          onAdd={onAddComment}
          onEdit={onEditComment}
          onDelete={onDeleteComment}
        />
        </div>
      )}
      </>}
      {mascotSlot && <Mascot slot={mascotSlot} size={64} className="card-mascot" />}
    </article>
  )
}
