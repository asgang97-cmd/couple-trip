---
version: 1
slug: "src-components-trippage-tsx"
primary_target: "src/components/TripPage.tsx"
related_targets: ["src/components/ItemList.tsx","src/components/ItemCard.tsx","src/components/HomeHeader.tsx","src/components/DayTabs.tsx","src/index.css"]
---

# 여행 메인 화면 (TripPage)

Scope: 앱을 열면 보이는 여행 메인 화면(커버·날짜·목록/지도/준비물/보관함/가계부 탭). Mode: operate.
Audience/job: 밍석·밍하가 아이폰으로, 여행 전엔 계획하고 여행 중엔 길에서 다음 일정·시간·길찾기·예약번호를 바로 꺼낸다.
Constraints: PRODUCT.md Brand Commitments 그대로(크림·밤색, 온글잎 대롱체, 커버 사진+D-day, 직접 넣은 캐릭터·배경 사진). 기능·문구·aria 이름 유지. 입력 16px 이상, 터치 44px 이상.

## Direction contract
THESIS: 이 화면은 "다음에 할 일"을 소유한다. 2026-12-15 clay(awesome-design-md) 참고 리디자인: 크림 바탕 위 채운 색 카드 보드. 다음 일정은 진청록 한 장, 나머지는 분홍→라벤더→피치→황토→크림 순서. 모든 카드가 같은 회색 카드인 여행 앱 기본 배치를 거부한다.
OWN-WORLD: 크림 바탕, 진한 밤색 잉크와 주 버튼(12px), clay 카드 6색, 볼 분홍 D-day·하트·경고. 모든 글자는 손글씨(사용자 요청 2026-11-18), 읽는 글은 한 단계 크게. 그림자 없음, 깊이는 색 대비.
STORY: 열자마자 오늘(또는 고른 날)의 다음 일정이 보이고, 한 번 눌러 길찾기·예약번호 복사. 아래로 그날 나머지 일정을 시간순으로 훑는다. 아래 탭바로 지도·준비물·보관함·가계부를 오간다.
FIRST VIEWPORT (390x844): 큰 손글씨 여행 이름(36px) + "M월 D일부터 N박 N+1일" → 24px 커버 사진 카드 190px(왼쪽 위 크림 D-day 배지, 오른쪽 위 유리 버튼 3개, 오른쪽 아래 캐릭터 커플) → 날짜 탭(투명/고른 것 크림) → 종류 탭 → 진청록 다음 일정 카드 위쪽이 보임. 그 아래 색 카드들(접힘, 조각 하나), 지난 일정, 비용 크림 카드, "N일차 끝! 🌙" 띠. 아래 크림 탭바 5칸, 그 위 진한 밤색 둥근 추가 버튼.
FORM: 컬러 카드 보드 (clay: saturated single-color feature cards, 카드 안 앱 화면 조각, 마스코트 자리=사용자 캐릭터 사진, 크림 푸터 띠). 다음 일정이 먼저는 유지. 이전 FORM(출발 안내판, seed:f572e1a47290aabf)은 태그 before-clay.
FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance

## Unresolved
- '다음 일정' 기준: 여행 기간 중 오늘 탭이면 지금 시각 이후 첫 일정(여행지 시간대), 그 외 날은 그날 첫 일정(라벨 "첫 일정").
