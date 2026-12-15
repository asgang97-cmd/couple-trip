---
name: 우리 여행 (couple-trip)
description: 두 사람만을 위한 여행 앱. 크림 바탕에 clay 참고 컬러 카드, 밤색 잉크, 모든 글자는 손글씨.
colors:
  cream-paper: "oklch(97% 0.016 80)"
  toasted-cream: "oklch(94% 0.026 76)"
  golden-crust: "oklch(90% 0.038 72)"
  chestnut-ink: "oklch(27% 0.035 50)"
  chestnut-ink-soft: "oklch(40% 0.035 50)"
  muted-bark: "oklch(48% 0.03 55)"
  crumb-rule: "oklch(86% 0.03 70)"
  field-edge: "oklch(60% 0.04 60)"
  chestnut-shell: "oklch(46% 0.09 50)"
  chestnut-shell-deep: "oklch(40% 0.085 48)"
  on-chestnut: "oklch(98% 0.012 80)"
  focus-ember: "oklch(50% 0.14 45)"
  cheek-blush: "oklch(58% 0.19 3)"
  cheek-blush-soft: "oklch(84% 0.09 3)"
  cheek-blush-wash: "oklch(94% 0.03 3)"
  baked-dot: "oklch(80% 0.07 70)"
  cover-fallback-gold: "oklch(66% 0.09 62)"
  error-red: "oklch(50% 0.18 27)"
  photo-scrim: "oklch(20% 0.03 45 / 0.72)"
  photo-glass: "oklch(20% 0.03 45 / 0.42)"
  sheet-backdrop: "oklch(20% 0.03 45 / 0.4)"
  photo-veil: "oklch(97% 0.016 80 / 0.86)"
  viewer-white: "oklch(99.5% 0.004 80)"
  surface-soft: "color-mix(in oklab, cream-paper 50%, toasted-cream)"
  card-teal: "#1a3a3a"
  card-pink: "#ff4d8b"
  card-lavender: "#b8a4ed"
  card-peach: "#ffb084"
  card-ochre: "#e8b94a"
  card-on-teal: "#fffaf0"
  card-on-light: "#2f231c"
typography:
  display:
    fontFamily: "Ongeulip Daerong, Apple SD Gothic Neo, Malgun Gothic, ui-rounded, sans-serif"
    fontSize: "2.5rem"
    fontWeight: 400
    lineHeight: 1
    letterSpacing: "0em"
  headline:
    fontFamily: "Ongeulip Daerong, Apple SD Gothic Neo, Malgun Gothic, ui-rounded, sans-serif"
    fontSize: "2.2rem"
    fontWeight: 400
    lineHeight: 1.15
  title:
    fontFamily: "Ongeulip Daerong, Apple SD Gothic Neo, Malgun Gothic, ui-rounded, sans-serif"
    fontSize: "1.55rem"
    fontWeight: 400
    lineHeight: 1.25
  title-small:
    fontFamily: "Ongeulip Daerong, Apple SD Gothic Neo, Malgun Gothic, ui-rounded, sans-serif"
    fontSize: "1.3rem"
    fontWeight: 400
    lineHeight: 1.2
  body:
    fontFamily: "Ongeulip Daerong, Apple SD Gothic Neo, Malgun Gothic, ui-rounded, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 400
    lineHeight: 1.6
  label:
    fontFamily: "Ongeulip Daerong, Apple SD Gothic Neo, Malgun Gothic, ui-rounded, sans-serif"
    fontSize: "0.95rem"
    fontWeight: 400
    lineHeight: 1.4
  label-small:
    fontFamily: "Ongeulip Daerong, Apple SD Gothic Neo, Malgun Gothic, ui-rounded, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.3
rounded:
  input: "12px"
  button: "12px"
  fragment: "16px"
  feature: "24px"
  cover: "24px"
  pill: "999px"
spacing:
  3xs: "2px"
  2xs: "4px"
  xs: "8px"
  sm: "12px"
  md: "16px"
  lg: "24px"
  xl: "40px"
  2xl: "64px"
  3xl: "96px"
components:
  button-primary:
    backgroundColor: "{colors.chestnut-ink}"
    textColor: "{colors.on-chestnut}"
    typography: "{typography.body}"
    rounded: "{rounded.button}"
    padding: "0 16px"
    height: "44px"
  button-primary-hover:
    backgroundColor: "{colors.chestnut-ink-soft}"
  button-quiet:
    backgroundColor: "{colors.cream-paper}"
    textColor: "{colors.chestnut-shell}"
    rounded: "{rounded.button}"
    padding: "0 16px"
    height: "44px"
  button-ghost:
    backgroundColor: "transparent"
    textColor: "{colors.chestnut-shell}"
    rounded: "{rounded.button}"
    padding: "0 12px"
    height: "44px"
  button-fab:
    backgroundColor: "{colors.chestnut-ink}"
    textColor: "{colors.on-chestnut}"
    rounded: "{rounded.pill}"
    size: "56px"
  day-pill:
    backgroundColor: "transparent"
    textColor: "{colors.chestnut-ink}"
    rounded: "{rounded.pill}"
    padding: "4px 12px"
    height: "44px"
  day-pill-active:
    backgroundColor: "{colors.toasted-cream}"
    textColor: "{colors.chestnut-ink}"
  filter-pill:
    backgroundColor: "transparent"
    textColor: "{colors.muted-bark}"
    typography: "{typography.label}"
    rounded: "{rounded.pill}"
    padding: "0 12px"
    height: "36px"
  filter-pill-active:
    backgroundColor: "{colors.toasted-cream}"
    textColor: "{colors.chestnut-ink}"
  card-featured:
    backgroundColor: "{colors.card-teal}"
    textColor: "{colors.card-on-teal}"
    rounded: "{rounded.feature}"
    padding: "24px"
  card-row:
    backgroundColor: "{colors.card-pink}"
    textColor: "{colors.card-on-light}"
    rounded: "{rounded.feature}"
    padding: "24px"
  card-fragment:
    backgroundColor: "{colors.cream-paper}"
    textColor: "{colors.chestnut-ink}"
    rounded: "{rounded.fragment}"
    padding: "12px 14px"
  lead-badge:
    backgroundColor: "{colors.cream-paper}"
    textColor: "{colors.chestnut-ink}"
    typography: "{typography.label-small}"
    rounded: "{rounded.pill}"
    padding: "2px 8px"
  warning-band:
    backgroundColor: "{colors.cheek-blush-wash}"
    textColor: "{colors.chestnut-ink-soft}"
    typography: "{typography.label}"
    rounded: "{rounded.input}"
    padding: "8px 12px"
  input:
    backgroundColor: "{colors.cream-paper}"
    textColor: "{colors.chestnut-ink}"
    typography: "{typography.body}"
    rounded: "{rounded.input}"
    padding: "12px"
    height: "44px"
  tab-bar:
    backgroundColor: "{colors.surface-soft}"
    textColor: "{colors.chestnut-ink-soft}"
    typography: "{typography.label}"
    height: "52px"
  tab-bar-active:
    backgroundColor: "{colors.toasted-cream}"
    textColor: "{colors.chestnut-ink}"
---

# Design System: 우리 여행 (couple-trip)

## Overview

**Creative North Star: "만쥬 가게의 컬러 카드 보드"**

크림색 종이 위에 밤색 잉크로 쓴 두 사람만의 여행 보드다. 일정마다 색이 채워진 카드가 한 장씩 붙어 있다. 따뜻함은 만쥬 가게(크림 바탕, 노릇한 밤색, 볼 빨간 분홍)에서 왔다. 2026-12-15부터는 awesome-design-md의 **clay** 디자인(`design-md/clay/DESIGN.md`)을 참고해 컬러 카드 보드로 바꿨다. 사용자가 시안 6개 중에서 골랐고, "밋밋해서 선물 느낌이 났으면, 귀엽고 세련되고 최신화된 느낌"이 이유였다. 지난 디자인은 git 태그 `before-clay`에 있다.

화면은 아이폰 한 손 보기(폭 480px 이하)를 기준으로 만든 한 줄 세로 흐름이다. 앱의 모든 글자는 손글씨(온글잎 대롱체)다(사용자 요청 2026-11-18). 손글씨는 같은 크기에서 보통 글꼴보다 작아 보이므로 읽는 글은 한 단계 크게 놓는다. 굵기가 하나뿐이라 굵게는 쓰지 않는다.

화면의 주인공은 두 사람이 직접 넣은 것들이다: 커버의 커플 사진, 캐릭터 사진, 이름 이모지, 하트와 댓글. clay에서 3D 일러스트가 서는 자리에는 커플 사진이, 마스코트 자리에는 캐릭터 사진이 들어간다.

**Key Characteristics:**
- 크림 바탕 위에 채운 색 카드: 분홍, 진청록, 라벤더, 피치, 황토, 크림. 다음 일정은 진청록 한 장이다.
- 카드 안에는 크림색 "앱 화면 조각"(16px)이 들어간다: 메모·비용, 길찾기·예약, 바우처, 댓글.
- 그림자는 없다. 깊이는 색 대비로 만든다.
- 둥글기: 버튼·입력 12px, 조각 16px, 색 카드·커버·시트 24px, 탭·배지 알약.
- 탭은 안 고른 것은 투명에 흐린 글자, 고른 것은 크림 카드에 진한 글자다.
- 모든 글자는 손글씨. 읽는 글은 한 단계 크게, 굵게 금지.

## Colors

### Card Tones (clay 값 그대로, `src/tokens.css`의 `--card-*`)
- **Teal 진청록** `#1a3a3a`: 다음 일정(첫 일정) 카드. clay에서 "추천 요금제"를 뒤집어 강조하던 신호다. 글자는 `--card-on-teal` `#fffaf0`.
- **Pink 분홍** `#ff4d8b`, **Lavender 라벤더** `#b8a4ed`, **Peach 피치** `#ffb084`, **Ochre 황토** `#e8b94a`, **Cream 크림**(toasted-cream): 나머지 카드. 글자는 `--card-on-light` `#2f231c`.
- 색 순서는 `src/lib/cardTone.ts` `cardTone(index, featured)`이 정한다. 강조를 뺀 순서대로 분홍→라벤더→피치→황토→크림을 돌고, 같은 색이 연속되지 않는다. 대비는 모두 4.5:1 이상이고 테스트가 확인한다(`cardTone.test.ts`). 밝기 보정은 필요 없었다.

### Primary
- **Chestnut Ink** (chestnut-ink): 주 버튼 바탕(clay는 거의 검정 버튼, 여기서는 가장 진한 밤색), 본문 글자, 떠 있는 추가 버튼. 눌렀을 때와 마우스를 올렸을 때는 chestnut-ink-soft.
- **Chestnut Shell** (chestnut-shell): 링크 글자, 준비물 체크 등 작은 강조.

### Secondary
- **Cheek Blush 볼터치 분홍** (cheek-blush): 하트, 커버 D-day 배지 글자, 하트 퐁. 분홍 카드 위 하트는 진한 글자색, 진청록 카드 위 하트는 카드 분홍색.
- **Cheek Blush Wash** (cheek-blush-wash): 빠듯한 이동 경고 띠, 영업시간 경고, 내 댓글 말풍선.

### Neutral
- **Cream Paper** (cream-paper): 모든 화면의 바탕, 카드 안 조각, 배지, 입력칸.
- **Surface Soft** (`--color-surface-soft`, paper와 toasted의 중간): 아래 탭바, 하루 끝 띠(clay의 크림 푸터).
- **Toasted Cream** (toasted-cream): 고른 탭, 크림 카드, 비용 카드, 상대방 댓글 말풍선.
- **Muted Bark** (muted-bark): 안 고른 탭 글자, 안내 문구, 금액 이름표.
- **Crumb Rule / Field Edge**: 조용한 버튼 테두리 / 입력칸 테두리.
- **Focus Ember**: 키보드 초점 테두리(2px). **Error Red**: 오류 글과 삭제 버튼에만.

사진 위 막: **Photo Scrim**(커버 아래 그라데이션), **Photo Glass**(커버 사진 위 반투명 아이콘 버튼), **Photo Veil**(배경 사진 위 크림 막), **Sheet Backdrop**(아래 창 뒤).

### Named Rules
**The Cream Ground Rule.** 바탕은 늘 크림이다(clay도 차가운 회색을 금지한다). 어두운 면은 다음 일정 진청록 카드 하나뿐이고, 바우처 크게 보기와 사진 자르기 화면만 예외다.

**The No-Repeat Rule.** 색 카드는 같은 색이 두 번 연속 나오지 않는다. 새 색(7번째 카드 색)은 더하지 않는다.

**The Blush Is Still a Signal Rule.** 분홍 카드는 색 순서의 하나일 뿐이다. 그 밖의 분홍(볼터치)은 하트, D-day, 경고, 내 댓글에만 쓴다.

## Typography

**Display / Body Font:** 온글잎 대롱체 Ongeulip Daerong (자체 호스팅 `public/fonts/ongeulip-daerong.woff2`, 대체: Apple SD Gothic Neo, Malgun Gothic). clay의 Plain Black/Inter 대신 쓴다(사용자 확정 규칙).

### Hierarchy
- **Hero** (2.25rem, 1.05): 화면 맨 위 여행 이름. clay 모바일 히어로 제목 36px.
- **Headline** (2.2rem): 다음 일정 장소 이름, 이 날 금액, 가계부 총액.
- **Title** (1.55rem): 카드 장소 이름, D-day 배지, 하루 끝 띠 제목(1.85rem), 아래 창 제목.
- **Body** (1.0625rem, 1.6): 메모, 금액, 버튼, 입력칸(16px 이상).
- **Label** (0.95rem): 카드 시간 줄 위 작은 글, 경고 띠, 탭바, 금액 이름표.

금액과 시간은 `tabular-nums`로 숫자 폭을 맞춘다. 굵게는 쓰지 않는다(가짜 굵게도 끔).

## Layout

한 열 세로 흐름. 내용 폭은 최대 480px, 좌우 여백 16px. 날짜별 목록 화면은 위에서부터 이렇게 놓인다.
1. 큰 여행 이름
2. "1월 10일부터 4박 5일" 작은 줄
3. 커버 사진 카드(190px, 24px): 왼쪽 위 크림 D-day 배지, 오른쪽 위 유리 버튼 3개, 오른쪽 아래 캐릭터 커플
4. 날짜 탭
5. 종류 탭
6. 진청록 다음 일정 카드
7. 색 카드들(접힘)
8. 지난 일정(접힘)
9. 비용 크림 카드
10. 하루 끝 띠("N일차 끝! 🌙")

다른 탭(지도·준비물·보관함·가계부)에서는 비용 카드가 날짜 탭 아래에 온다.

화면 아래에는 탭 5개 고정 탭바(크림 surface-soft, `safe-area-inset-bottom` 포함)가 있고, 그 위 오른쪽에 56px 둥근 추가 버튼이 떠 있다.

간격은 2/4/8/12/16/24/40/64/96px 단계. 카드 사이 12px, 카드 안 여백 24px(clay는 32px지만 폰이라 24px), 조각 안 12px 14px. 터치 목표는 44px 이상이다.

## Elevation & Depth

그림자가 없다(clay: "깊이는 크림 바탕과 채운 색 카드의 대비로"). 떠 있는 추가 버튼과 탭바도 그림자 없이 색으로 구분한다. 카드 모서리 캐릭터 사진만 카드 밖으로 14px 걸쳐서 겹침을 만든다.

## Shapes

- 12px: 버튼, 입력칸, 칩, 카드 안 버튼
- 16px: 카드 안 조각, 경고 띠, 탭바 칸
- 24px: 색 카드, 커버 사진 카드, 비용 카드, 하루 끝 띠, 아래 창 위 모서리
- 알약(999px): 탭(날짜·종류·보기), 배지("다음 일정", D-day), 담당자 표시
- 원: 떠 있는 추가 버튼, 커버 유리 버튼, 캐릭터 사진

## Components

### Buttons
- **Primary:** 진한 밤색 바탕, 크림 글자, 12px, 높이 44px. 올리면 chestnut-ink-soft.
- **Quiet:** 크림 바탕, 1px crumb-rule 테두리, 진한 글자, 12px. 댓글 보내기, 복사, 준비물 시작, 원본 열기.
- **Ghost:** 테두리·바탕 없음. 카드 안 하트·댓글·수정은 카드 글자색을 따른다.
- **Floating Add:** 56px 원, 진한 밤색, 그림자 없음.
- **Photo Glass:** 커버 사진 위 40px 원, 반투명 유리.

### Tabs / Badges
- **Tab (clay category-tab):** 알약. 안 고른 것은 투명 + muted 글자, 고른 것은 toasted-cream + 진한 글자. 날짜 탭의 고른 날 왼쪽에는 32px 캐릭터 사진(폴짝).
- **Badge:** 크림 알약. "다음 일정/첫 일정", D-day.

### Cards
- **Color Card (일정):** 24px, 색 바탕, 여백 24px, 그림자 없음. 위 줄에 종류 이모지 + 시간(작게, 85%) + 배지, 아래에 장소 이름, 그 아래 크림 조각들, 맨 아래 하트·댓글·수정. 세 번째 카드마다 모서리에 64px 캐릭터 사진(사진 칸 coverA→coverB→day를 돌려 씀, 없으면 안 그림).
- **Featured (다음 일정):** 진청록 카드, 장소 2.2rem. 처음부터 펼쳐져 있다.
- **Compact (나머지):** 접힌 카드에는 조각 하나만 보인다. 우선순위는 영업시간 경고 > "💬 댓글 N개" > 비용. 장소를 누르면 펼쳐진다.
- **Cost Card:** 크림 카드. "이 날" 금액을 크게(숫자 올라가기), "여행 전체"는 조각 안에.
- **Day End Band:** surface-soft, 24px, 가운데 정렬. "N일차 끝! 🌙"과 "N+1일차 보기" 버튼. 마지막 날이면 "여행 마지막 날이에요".
- **Warning Band:** 분홍 물 바탕, 16px. 카드 사이(빠듯한 이동)와 조각 안(영업시간).

### Inputs
크림 바탕, 1px field-edge, 12px, 높이 44px, 글자 1.0625rem. 시간·날짜 칸은 `appearance:none`.

### Bottom Sheet
크림 바탕, 위 모서리 24px, 최대 화면 92%.

## Motion

clay 파일에는 움직임이 없다. 아래 움직임은 시안에서 사용자가 승인했다. `prefers-reduced-motion`이면 모두 꺼진다(`src/lib/motion.ts` `motionOk()`).
- **카드 등장:** 아래에서 24px, 0.96배에서 통통(spring `cubic-bezier(0.34,1.56,0.64,1)`), 650ms, 카드마다 70ms씩 늦게 나온다. 목록이 새로 생길 때만 돈다: 처음 열 때, 날짜나 종류를 바꿀 때(`key`). 하트·댓글·Realtime으로 다시 그릴 때는 돌지 않는다.
- **숫자 올라가기:** D-day 배지와 이 날 금액. 처음 그릴 때 한 번, 약 1초, ease-out(`CountUp`).
- **하트 퐁:** 하트를 켤 때만 작은 하트 7개가 퍼지고(700ms, `HeartBurst`), 하트가 1.45배로 커졌다 돌아온다(420ms).
- **누름:** 카드를 누르면 0.96배.

## Do's and Don'ts

### Do:
- **Do** 카드 색은 `cardTone()`과 `--card-*` 토큰으로만 정한다.
- **Do** 카드 안 정보는 크림 조각에 담는다.
- **Do** 모든 글자를 손글씨로, 읽는 글은 한 단계 크게.
- **Do** 커플 사진, 캐릭터 사진, 이름 이모지는 사용자가 넣은 내용으로 다루고 자리만 마련한다.
- **Do** 터치 목표 44px, 입력 글자 16px 이상, 아래 고정 요소는 `safe-area-inset-bottom`만큼 띄운다.

### Don't:
- **Don't** 그림자를 쓰지 않는다.
- **Don't** 같은 색 카드를 연속으로 놓거나 7번째 카드 색을 더하지 않는다.
- **Don't** 분홍 카드 위에 흰 글자를 쓰지 않는다(손글씨가 가늘어 대비 부족).
- **Don't** 버튼을 알약으로 되돌리지 않는다(탭·배지만 알약).
- **Don't** 흰색이나 어두운 바탕 화면을 만들지 않는다(바우처 보기·사진 자르기 제외).
- **Don't** 저작권 캐릭터를 그려 넣거나 캐릭터·사진을 일러스트로 대신하지 않는다.
- **Don't** 코드 주석의 옛 이름(연잎, 개구리, 연못 `pond`/`pad`)을 디자인 개념으로 되살리지 않는다.
