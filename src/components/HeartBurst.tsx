import { useEffect, useState, type CSSProperties } from 'react'
import { motionOk } from '../lib/motion'

const N = 7

/** 하트를 켤 때 작은 하트 7개가 퍼짐 (fire가 바뀔 때마다). 장식이라 화면 읽기에서 숨김 */
export function HeartBurst({ fire }: { fire: number }) {
  const [prev, setPrev] = useState(0)
  const [on, setOn] = useState(false)
  if (fire !== prev) {
    setPrev(fire)
    setOn(fire > 0 && motionOk())
  }
  useEffect(() => {
    if (!on) return
    const t = setTimeout(() => setOn(false), 700)
    return () => clearTimeout(t)
  }, [on, fire])
  if (!on) return null
  return (
    <span className="burst-host" aria-hidden="true">
      {Array.from({ length: N }, (_, i) => {
        const a = (Math.PI * 2 * i) / N
        return <span key={`${fire}-${i}`} className="burst" style={{ '--x': `${Math.cos(a) * 26}px`, '--y': `${Math.sin(a) * 26}px` } as CSSProperties}>♥</span>
      })}
    </span>
  )
}
