// 목록 위 종류 버튼 줄: 전체(날짜별) 또는 한 종류(여행 전체에서 모아 보기), 끝에 맛집 저장소
import { CATEGORIES, type Category } from '../lib/category'

/** 목록에서 고른 것: null = 전체(날짜별), 'restaurants' = 맛집 저장소 */
export type ListPick = Category | 'restaurants' | null

interface Props {
  value: ListPick
  onChange: (c: ListPick) => void
}

export function CategoryBar({ value, onChange }: Props) {
  return (
    <div className="cat-pick cat-bar" role="group" aria-label="종류별로 보기">
      <button type="button" aria-pressed={value === null} onClick={() => onChange(null)}>전체</button>
      {CATEGORIES.map((c) => (
        <button key={c.value} type="button" aria-pressed={value === c.value} onClick={() => onChange(c.value)}>
          {c.icon} {c.label}
        </button>
      ))}
      <button type="button" className="cat-rest" aria-pressed={value === 'restaurants'} onClick={() => onChange('restaurants')}>⭐ 맛집</button>
    </div>
  )
}
