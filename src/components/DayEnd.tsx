/** 그날 목록 끝 띠 (clay의 마무리 띠): 다음 날로 넘어가기 */
export function DayEnd({ index, total, onNext }: { index: number; total: number; onNext: () => void }) {
  const last = index >= total - 1
  return (
    <section className="day-end" aria-label="하루 끝">
      <h2>{index + 1}일차 끝! 🌙</h2>
      {last ? <p>여행 마지막 날이에요</p> : <button type="button" onClick={onNext}>{index + 2}일차 보기</button>}
    </section>
  )
}
