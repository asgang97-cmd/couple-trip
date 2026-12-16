import { useCallback, useEffect, useRef, useState } from 'react'
import { loadSnapshot, saveSnapshot } from '../lib/offlineCache'
import * as realRepo from '../lib/repo'
import { isMissingTableError } from '../lib/packing'
import { onSessionRefreshed } from '../lib/session'
import type { Comment, Expense, Heart, Item, PackingItem, Restaurant, Trip, Voucher } from '../lib/types'

type RepoLike = Pick<typeof realRepo, 'fetchTrip' | 'listItems' | 'listHearts' | 'listComments' | 'listPacking' | 'listVouchers' | 'listExpenses' | 'listRestaurants' | 'subscribe'>

const FOREGROUND_THROTTLE_MS = 8_000 // 앱으로 돌아올 때 다시 불러오기 최소 간격
const OFFLINE_RETRY_MS = 30_000 // 오프라인 표시가 켜져 있는 동안 다시 시도 간격

export interface TripData {
  status: 'loading' | 'ready' | 'error'
  trip: Trip | null
  items: Item[]
  hearts: Heart[]
  comments: Comment[]
  packing: PackingItem[]
  packingError: boolean // 준비물만 불러오지 못함 (보이는 목록은 이전 것)
  vouchers: Voucher[]
  voucherError: boolean // 보관함 목록만 불러오지 못함 (보이는 목록은 이전 것)
  expenses: Expense[]
  expenseError: boolean // 가계부만 불러오지 못함 (보이는 목록은 이전 것)
  restaurants: Restaurant[]
  restaurantError: boolean // 맛집만 불러오지 못함 (보이는 목록은 이전 것)
  offline: boolean
  savedAt: string | null // 오프라인일 때 보여주는 데이터의 저장 시각
  reload: () => Promise<void>
}

/**
 * 여행 데이터를 불러오고, 상대가 무언가 바꾸면(실시간 알림) 전부 다시 불러온다.
 * 불러오기에 실패하면 마지막 저장본을 보여주고 offline=true (편집 막기).
 */
export function useTripData(
  deps: { repo?: RepoLike; storage?: Storage; onAuthRefresh?: (cb: () => void) => () => void } = {},
): TripData {
  const repoRef = useRef(deps.repo ?? realRepo)
  const storageRef = useRef(deps.storage ?? globalThis.localStorage)
  const onAuthRefreshRef = useRef(deps.onAuthRefresh ?? onSessionRefreshed)
  const [state, setState] = useState<Omit<TripData, 'reload'>>({
    status: 'loading', trip: null, items: [], hearts: [], comments: [], packing: [], packingError: false, vouchers: [], voucherError: false, expenses: [], expenseError: false, restaurants: [], restaurantError: false, offline: false, savedAt: null,
  })
  // 요청 번호: 늦게 도착한 예전 응답이 새 응답을 덮어쓰지 않게
  const requestId = useRef(0)
  // 마지막으로 제대로 불러온 준비물 (준비물만 실패했을 때 빈 목록으로 덮지 않게)
  const lastPacking = useRef<PackingItem[] | null>(null)
  const lastVouchers = useRef<Voucher[] | null>(null)
  const lastExpenses = useRef<Expense[] | null>(null)
  const lastRestaurants = useRef<Restaurant[] | null>(null)

  const reload = useCallback(async () => {
    const id = ++requestId.current
    const r = repoRef.current
    try {
      const trip = await r.fetchTrip()
      const [items, hearts, comments, packing, vouchers, expenses, restaurants] = await Promise.all([
        r.listItems(trip.id), r.listHearts(trip.id), r.listComments(trip.id),
        // 준비물 표가 아직 없으면 빈 목록, 그 밖의 실패는 null (이전 목록 유지)
        r.listPacking(trip.id).catch((e): PackingItem[] | null => (isMissingTableError(e) ? [] : null)),
        r.listVouchers(trip.id).catch((e): Voucher[] | null => (isMissingTableError(e, 'vouchers') ? [] : null)),
        r.listExpenses(trip.id).catch((e): Expense[] | null => (isMissingTableError(e, 'expenses') ? [] : null)),
        r.listRestaurants(trip.id).catch((e): Restaurant[] | null => (isMissingTableError(e, 'restaurants') ? [] : null)),
      ])
      if (id !== requestId.current) return
      const savedAt = new Date().toISOString()
      const packingError = packing === null
      const keptPacking = packing ?? lastPacking.current ?? loadSnapshot(storageRef.current)?.packing ?? []
      if (packing) lastPacking.current = packing
      const voucherError = vouchers === null
      const keptVouchers = vouchers ?? lastVouchers.current ?? loadSnapshot(storageRef.current)?.vouchers ?? []
      if (vouchers) lastVouchers.current = vouchers
      const expenseError = expenses === null
      const keptExpenses = expenses ?? lastExpenses.current ?? loadSnapshot(storageRef.current)?.expenses ?? []
      if (expenses) lastExpenses.current = expenses
      const restaurantError = restaurants === null
      const keptRestaurants = restaurants ?? lastRestaurants.current ?? loadSnapshot(storageRef.current)?.restaurants ?? []
      if (restaurants) lastRestaurants.current = restaurants
      saveSnapshot({ trip, items, hearts, comments, packing: keptPacking, vouchers: keptVouchers, expenses: keptExpenses, restaurants: keptRestaurants, savedAt }, storageRef.current)
      setState({
        status: 'ready', trip, items, hearts, comments, packing: keptPacking, packingError,
        vouchers: keptVouchers, voucherError, expenses: keptExpenses, expenseError, restaurants: keptRestaurants, restaurantError, offline: false, savedAt,
      })
    } catch {
      if (id !== requestId.current) return
      setState((s) => {
        if (s.status === 'ready') return { ...s, offline: true } // 보던 화면 유지
        const snap = loadSnapshot(storageRef.current)
        if (snap) return { status: 'ready', ...snap, packing: snap.packing ?? [], packingError: false, vouchers: snap.vouchers ?? [], voucherError: false, expenses: snap.expenses ?? [], expenseError: false, restaurants: snap.restaurants ?? [], restaurantError: false, offline: true }
        return { ...s, status: 'error' }
      })
    }
  }, [])

  useEffect(() => {
    void reload()
  }, [reload])

  // 기기의 인터넷 연결 상태 따라가기
  useEffect(() => {
    const goOffline = () => setState((s) => ({ ...s, offline: true }))
    const goOnline = () => void reload()
    window.addEventListener('offline', goOffline)
    window.addEventListener('online', goOnline)
    return () => {
      window.removeEventListener('offline', goOffline)
      window.removeEventListener('online', goOnline)
    }
  }, [reload])

  // 인터넷이 돌아와 로그인 정보를 새로 받으면 다시 불러오기 (오프라인 상태 풀기)
  useEffect(() => onAuthRefreshRef.current(() => void reload()), [reload])

  // 앱으로 돌아오면 다시 불러오기 (너무 자주는 말고)
  const lastForeground = useRef(0)
  useEffect(() => {
    const onVisible = () => {
      if (document.visibilityState !== 'visible') return
      const now = Date.now()
      if (now - lastForeground.current < FOREGROUND_THROTTLE_MS) return
      lastForeground.current = now
      void reload()
    }
    document.addEventListener('visibilitychange', onVisible)
    return () => document.removeEventListener('visibilitychange', onVisible)
  }, [reload])

  // 오프라인으로 표시된 동안엔 30초마다 다시 시도 (한 번 실패했다고 편집이 계속 막히지 않게)
  const offline = state.offline
  useEffect(() => {
    if (!offline) return
    const timer = setInterval(() => void reload(), OFFLINE_RETRY_MS)
    return () => clearInterval(timer)
  }, [offline, reload])

  const tripId = state.trip?.id
  useEffect(() => {
    if (!tripId) return
    return repoRef.current.subscribe(tripId, () => void reload(), () => void reload())
  }, [tripId, reload])

  return { ...state, reload }
}
