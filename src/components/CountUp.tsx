import { useEffect, useState } from 'react'
import { motionOk } from '../lib/motion'

const NUM = /\d[\d,]*/

/** 글자 속 첫 숫자만 0에서 올라감 (처음 그릴 때 한 번). 화면 읽기는 늘 최종 글자 */
export function CountUp({ text, durationMs = 1000 }: { text: string; durationMs?: number }) {
  const [first] = useState(text) // 처음 받은 글자만 움직임, 바뀐 뒤엔 바로 최종값
  const [value, setValue] = useState<number | null>(() => (NUM.test(text) && motionOk() ? 0 : null))
  useEffect(() => {
    const m = NUM.exec(first)
    if (!m || !motionOk()) return
    const target = Number(m[0].replace(/,/g, ''))
    const t0 = performance.now()
    let raf = 0
    const step = (now: number) => {
      const p = Math.min(1, Math.max(0, (now - t0) / durationMs))
      setValue(p < 1 ? Math.round(target * (1 - (1 - p) ** 3)) : null)
      if (p < 1) raf = requestAnimationFrame(step)
    }
    raf = requestAnimationFrame(step)
    return () => cancelAnimationFrame(raf)
  }, [durationMs, first])
  const m = NUM.exec(text)
  // 움직이지 않을 때(끝났거나 꺼짐)는 글자 그대로 한 번만
  if (value === null || text !== first || !m) return <span className="count-up">{text}</span>
  const shown = text.replace(NUM, m[0].includes(',') ? value.toLocaleString('en-US') : String(value))
  return (
    <span className="count-up">
      <span className="visually-hidden">{text}</span>
      <span aria-hidden="true">{shown}</span>
    </span>
  )
}
