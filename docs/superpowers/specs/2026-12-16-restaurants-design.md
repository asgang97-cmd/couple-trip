# 맛집 저장소 — 설계

## 왜
가 보고 싶은 맛집을 날짜를 정하기 전에 모아 두고 싶다(사용자 요청). 지금은 일정이 꼭 날짜에 들어가야 해서 "가 볼 곳 후보"를 둘 자리가 없다.

## 사용자가 승인한 모양 (2026-12-16)
- 탭을 늘리지 않고 **목록 탭 위 종류 버튼 줄(CategoryBar)에 "맛집" 버튼**. 누르면 목록 자리에 맛집 목록.
- 일정 추가와 같은 **구글 장소 검색**으로 저장, 짧은 **메모**와 **❤️**.
- **지도 탭에 다른 색 핀**으로 저장한 맛집 표시 (근처 맛집 찾기).
- 맛집마다 **"일정에 넣기"** → 날짜·시간만 고르면 일정이 됨.
- **여행마다 따로** 저장.

## 하지 않을 것
- 별점·사진·영업시간 표시(일정 카드에 이미 있는 영업시간 경고는 일정이 된 뒤에 적용됨).
- 맛집끼리 경로 그리기. 맛집을 일정에 넣으면 맛집 목록에서 지우지 않음(다른 날 또 갈 수도).
- 막지 않고 알리기만: 같은 장소를 또 저장하면 confirm으로 알림.

## 데이터
- 새 표 `restaurants` (`supabase/011_restaurants.sql`): id, trip_id(→trips, cascade), name(1–200), memo(≤500, 기본 ''), lat, lng, google_place_id, created_by('a'|'b'), liked_a, liked_b(boolean), created_at. RLS "us only", realtime 등록. 여러 번 실행해도 괜찮게.
- `repo.ts`: listRestaurants, saveRestaurant(새로/수정), deleteRestaurant, setRestaurantLike(id, member, on). 표가 없으면 목록은 빈 목록, 저장은 `RESTAURANT_NEEDS_SQL` 문구.
- `useTripData`: restaurants + restaurantError (준비물과 같은 방식), 오프라인 저장본에 포함, 실시간 알림 채널 추가. 오프라인이면 보기만.
- `.hallmark/preview/fakeRepo.ts`에도 같은 함수.

## 화면
- CategoryBar 끝에 "⭐ 맛집" 버튼(다른 종류 버튼과 같은 모양). 고르면 목록 대신 `RestaurantList`, 비용 카드·날짜 탭은 숨김(종류별 보기와 같게).
- 맛집 카드: 이름, 메모, ❤️(내 하트 켜기/끄기, 상대 하트도 보임), "일정에 넣기", "지도"(구글 지도 앱 링크), 누르면 수정 창. 이미 일정에 들어간 맛집(같은 google_place_id)은 "○일차 일정에 있어요" 표시.
- 아래 + 버튼: 맛집 보기일 땐 맛집 추가 창.
- `RestaurantForm` 시트: 장소 검색 + 이름 + 메모 + 저장/삭제/닫기.
- "일정에 넣기": 일정 추가 창(ItemForm)을 이름·위치·메모·종류=식사가 채워진 채로 연다. 날짜는 지금 보던 날.
- 지도 탭: 그날 일정 핀(번호) + 저장한 맛집 핀(다른 색, 🍜). 맛집 핀은 경로선·화면 맞추기에 안 넣음. 지도 위 "맛집 핀" 켜기/끄기.

## 확인
- repo·hook·화면 테스트(vitest), lint, build. 미리보기로 화면 캡처. 사용자가 SQL 실행 후 실제 아이폰 확인.
