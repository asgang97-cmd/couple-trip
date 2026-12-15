/** 움직임을 보여도 되는지: 움직임 줄이기가 꺼져 있고 matchMedia가 있을 때만 */
export function motionOk(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false
  return !window.matchMedia('(prefers-reduced-motion: reduce)').matches
}
