# 맛집 저장소 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans. Steps use checkbox (`- [ ]`) syntax.

**Goal:** 여행마다 맛집 후보를 저장(장소 검색·메모·❤️)하고, 목록 탭의 "맛집" 버튼·지도 핀·"일정에 넣기"로 쓴다.
**Architecture:** 새 표 `restaurants` + repo 함수 4개 → useTripData가 함께 불러오고 저장본·실시간에 포함 → CategoryBar "맛집" 선택 시 RestaurantList, RestaurantForm 시트, ItemForm 미리 채우기, DayMap 맛집 핀.
**Tech Stack:** React 19 + TS, Supabase, vitest(jsdom), @vis.gl/react-google-maps.
**Spec:** `docs/superpowers/specs/2026-12-16-restaurants-design.md`

## Global Constraints
- SQL 실행 전에도 앱이 안 깨짐: 목록 = 빈 목록, 저장 = `RESTAURANT_NEEDS_SQL` = '맛집을 저장하려면 Supabase에서 011_restaurants.sql을 먼저 실행해야 해요'.
- 크림·밤색 토큰만, 모든 글자 온글잎 대롱체, 입력 16px↑, 터치 44px↑, 움직임은 motionOk.
- 경고·중복은 confirm으로 알리기만. 오프라인이면 편집 막고 보기만.
- repo에 export를 더하면 `.hallmark/preview/fakeRepo.ts`에도.
- README SQL 목록에 011 한 줄.

## Review Focus
- SQL 실행 전(표 없음) 상태에서 목록·지도·일정이 그대로 동작 → Task 2 테스트.
- 예전 저장본(restaurants 칸 없음)으로 오프라인 진입 → Task 2 테스트.
- 상대가 하트/저장하면 실시간으로 보임(구독 채널) → Task 1 테스트.
- 일정에 넣기 후 맛집이 남고 "일정에 있어요" 표시 → Task 3 테스트.
- 맛집 핀이 경로선·번호에 섞이지 않음 → Task 4 테스트.

---

### Task 1: SQL + repo + 타입
**Files:** Create `supabase/011_restaurants.sql`; Modify `src/lib/types.ts`, `src/lib/repo.ts`, `README.md`, `.hallmark/preview/fakeRepo.ts`; Test `src/lib/repo.restaurants.test.ts`
**Produces:** `Restaurant { id, trip_id, name, memo, lat, lng, google_place_id, created_by: Member, liked_a, liked_b, created_at }`, `RestaurantInput = Omit<Restaurant,'created_at'|'liked_a'|'liked_b'> & { id?: string }`; `listRestaurants(tripId)`, `saveRestaurant(input): Promise<Restaurant>`, `deleteRestaurant(id)`, `setRestaurantLike(id, member, on)`, `RESTAURANT_NEEDS_SQL`; subscribe가 `restaurants` 채널도 들음.
- [ ] 테스트(가짜 supabase): 표 없음 에러면 save가 RESTAURANT_NEEDS_SQL을 던짐; setRestaurantLike('a', true)는 `{liked_a: true}` 업데이트; subscribe가 restaurants 채널을 만듦.
- [ ] 실패 확인 → 구현 → 통과 → commit

### Task 2: useTripData + 오프라인 저장본
**Files:** Modify `src/hooks/useTripData.ts`, `src/lib/offlineCache.ts`; Test 기존 `useTripData.test.ts`, `offlineCache.test.ts`에 추가
**Produces:** `TripData.restaurants: Restaurant[]`, `restaurantError: boolean`
- [ ] 테스트: 표 없음 → [] + error false; 다른 실패 → 이전 목록 유지 + error true; 저장본에 restaurants 포함; restaurants 없는 예전 저장본도 읽힘.
- [ ] 실패 확인 → 구현 → 통과 → commit

### Task 3: 맛집 목록·창·일정에 넣기
**Files:** Create `src/components/RestaurantList.tsx`, `src/components/RestaurantForm.tsx`, `src/lib/restaurants.ts`; Modify `CategoryBar.tsx`(value `'restaurants'` 추가), `TripPage.tsx`, `ItemForm.tsx`(prefill prop), `src/index.css`; Tests `RestaurantList.test.tsx`, `RestaurantForm.test.tsx`, `restaurants.test.ts`, `ItemForm.test.tsx`
**Produces:** `scheduledDays(r, items): string[]`(같은 google_place_id 또는 같은 이름 일정의 날짜), `ItemForm` prop `prefill?: { place_name, memo, lat, lng, google_place_id, category }`
- [ ] 테스트: 카드에 이름·메모·하트·"일정에 넣기"; 하트 누르면 onLike(id, true); "일정에 있어요(2일차)"; 폼 이름 없으면 저장 비활성; 같은 장소 저장 시 confirm; ItemForm prefill이 채워짐; CategoryBar 맛집 버튼 → onChange('restaurants').
- [ ] 실패 확인 → 구현 → 통과 → commit

### Task 4: 지도 맛집 핀
**Files:** Modify `src/components/DayMap.tsx`, `TripPage.tsx`; Test `DayMap.test.tsx`
- [ ] 테스트: restaurants prop 핀이 그려지고(라벨 🍜 이름), 경로 계산(loadLeg) 호출 수는 일정 수 기준 그대로; "맛집 핀" 끄면 사라짐.
- [ ] 실패 확인 → 구현 → 통과 → `npm test`·lint·build → 미리보기 캡처 → commit
