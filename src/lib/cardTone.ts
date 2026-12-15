// 일정 카드 색 (clay 참고): 다음 일정은 진청록, 나머지는 순서대로 돌아서 같은 색이 이어지지 않게
export type CardTone = 'teal' | 'pink' | 'lavender' | 'peach' | 'ochre' | 'cream'

const CYCLE: CardTone[] = ['pink', 'lavender', 'peach', 'ochre', 'cream']

/** index: 강조 카드를 뺀 순서(0부터) */
export function cardTone(index: number, featured: boolean): CardTone {
  if (featured) return 'teal'
  return CYCLE[((index % CYCLE.length) + CYCLE.length) % CYCLE.length]
}
