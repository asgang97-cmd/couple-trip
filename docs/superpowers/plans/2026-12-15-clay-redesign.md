# 컬러 카드 리디자인 (clay 참고) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 승인된 시안 `.superpowers/brainstorm/1702-1797311490/content/clay-full.html`의 모습과 움직임을 실제 앱에 옮긴다. 언제든 예전 디자인으로 되돌릴 수 있어야 한다.

**Architecture:** 대부분 CSS(`src/tokens.css`, `src/index.css`)를 바꾼다. 로직은 작은 순수 함수 하나(`src/lib/cardTone.ts`)와 작은 컴포넌트 셋(`CountUp`, `HeartBurst`, `DayEnd`)만 새로 만든다. 기존 컴포넌트는 className과 마크업 묶음만 바꾸고, props·동작·aria는 그대로 둔다. 작업은 브랜치 `feat/clay-redesign`에서 하고, 시작 전 `main`에 태그 `before-clay`를 단다.

**Tech Stack:** React + TypeScript + Vite, vitest + Testing Library(jsdom), oxlint, 미리보기 `npx vite --config .hallmark/preview/vite.config.ts`, WebKit 스크린샷 `C:\dev\webkit-check`.

**Spec:** `docs/superpowers/specs/2026-12-15-clay-redesign-design.md`

## Global Constraints

- 모든 글자는 온글잎 대롱체(`--font-body`/`--font-display`). 굵게 금지(`font-weight: 400`, `font-synthesis: none` 유지).
- 색은 `src/tokens.css` 토큰으로만 쓴다. 컴포넌트·index.css에 색 값을 직접 쓰지 않는다.
- clay 카드 색(DESIGN.md 값 그대로): 분홍 `#ff4d8b`, 진청록 `#1a3a3a`, 라벤더 `#b8a4ed`, 피치 `#ffb084`, 황토 `#e8b94a`, 크림 = `--color-paper-2`.
- 둥글기: 버튼·입력 12px, 일반 카드 16px, 색 카드 24px, 탭·배지 알약(999px).
- 그림자 없음. 깊이는 색 대비로 낸다.
- 글자 대비: 본문 4.5:1 이상. 부족하면 카드 색의 밝기만 바꾼다(색상은 유지).
- 터치 44px 이상, 입력 글자 16px 이상, 시간·날짜 칸 `appearance:none` 유지.
- 기능, 문구, aria 이름, 기존 테스트는 그대로 통과해야 한다(시작 시점 518개).
- `prefers-reduced-motion`이면 새 움직임을 모두 끈다.
- 커밋 작성자는 기존 설정(이름만, `couple-trip@users.noreply.local`)을 쓴다. 메시지 끝에 `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`을 붙인다.
- `main`에는 push하지 않는다. 브랜치 push는 사용자가 `! git push -u origin feat/clay-redesign`으로 직접 한다.

## Review Focus

1. Realtime 다시 불러오기(같은 날, 하트·댓글만 바뀜): 카드 DOM이 새로 만들어지지 않아서 등장 움직임이 다시 나오지 않아야 한다 → Task 3 테스트 `rerender keeps the same card nodes`.
2. 종류별 모아 보기(`lead=false`): 진청록 없이 분홍부터 돌고, 연속 같은 색이 없어야 한다 → Task 1 테스트.
3. 움직임 줄이기 켬, 또는 matchMedia가 없는 환경: 숫자는 처음부터 최종값이고 하트 퐁은 그리지 않는다 → Task 4 테스트.
4. 오프라인이거나 버튼이 꺼진 상태(`disabled`): 하트를 누를 수 없으니 퐁도 없다 → Task 4 테스트.
5. 폭 320px 화면에서 긴 장소 이름이나 조각 여러 개: 가로로 밀리지 않아야 한다 → Task 6 스크린샷 확인(320·390).

---

### Task 1: 되돌리기 준비 + 카드 색 토큰 + 색 순서 함수

**Files:**
- Modify: `src/tokens.css`
- Create: `src/lib/cardTone.ts`, `src/lib/cardTone.test.ts`

**Interfaces:**
- Produces: `export type CardTone = 'teal' | 'pink' | 'lavender' | 'peach' | 'ochre' | 'cream'`
- Produces: `export function cardTone(index: number, featured: boolean): CardTone`
  - `featured`면 `'teal'`.
  - 아니면 `index`(0부터, 강조 카드를 뺀 순서)로 `['pink','lavender','peach','ochre','cream']`를 돈다.
- Produces CSS 토큰:
  - 바탕: `--card-teal`, `--card-pink`, `--card-lavender`, `--card-peach`, `--card-ochre`, `--card-cream`
  - 글자: `--card-on-teal`(`#fffaf0`), `--card-on-light`(`#2f231c`, chestnut-ink에 가까운 값). 분홍·라벤더·피치·황토·크림 카드는 `--card-on-light`를 쓴다.
  - 둥글기: `--radius-feature: 24px`, `--radius-frag: 16px`, `--radius-btn: 12px`, `--radius-input: 12px`(14px에서 바뀜)
  - 토큰 값은 hex로 쓴다(테스트가 읽는다).

- [ ] **Step 1: 되돌리기 지점 만들기**
  - Run: `git tag before-clay && git switch -c feat/clay-redesign`
  - Expected: `git branch`에 `* feat/clay-redesign`이 보이고, `git tag`에 `before-clay`가 있다.
- [ ] **Step 2: 실패하는 테스트 쓰기** (`src/lib/cardTone.test.ts`)
  - `test('강조 카드는 진청록')`: `cardTone(0, true) === 'teal'`, `cardTone(3, true) === 'teal'`.
  - `test('나머지는 분홍부터 돌고 연속 같은 색 없음')`: `[0..11].map(i => cardTone(i, false))`가 `pink, lavender, peach, ochre, cream, pink, …` 순서이고, 이웃한 두 값이 같지 않다.
  - `test('강조 다음 첫 카드는 진청록이 아님')`: `cardTone(0, false) !== 'teal'`.
  - `test('카드 글자 대비 4.5:1 이상')`: `readFileSync('src/tokens.css')`에서 위 hex 토큰을 정규식으로 읽는다. WCAG 상대 휘도로 대비를 계산해서 확인한다.
    - teal ↔ on-teal ≥ 4.5
    - pink/lavender/peach/ochre ↔ on-light ≥ 4.5
    - `--card-cream`은 `var(--color-paper-2)`라서 이 검사에서 뺀다.
- [ ] **Step 3: 실패 확인**
  - Run: `npx vitest run src/lib/cardTone.test.ts`
  - Expected: FAIL (모듈 없음)
- [ ] **Step 4: `cardTone`과 토큰 추가.** 대비가 모자라면 그 카드 hex의 밝기만 조정하고, 조정한 값을 Task 6 DESIGN.md에 적는다.
- [ ] **Step 5: 통과 확인**
  - Run: `npx vitest run src/lib/cardTone.test.ts && npx vitest run`
  - Expected: 모두 PASS (전체 518 + 새 테스트)
- [ ] **Step 6: Commit** `feat: clay 카드 색 토큰과 색 순서`

### Task 2: 공통 부품 (버튼·탭·배지·탭바·시트, 그림자 제거)

**Files:**
- Modify: `src/index.css` (버튼 `button` 규칙, `.ghost`, `.chip`, `.view-toggle`, `.view-tabs`, `.day-tabs/.tab`, `.cat-pick`, `.add-float`, `.sheet`, `.btn-link`, `.vault-upload/.voucher-add`, `.decor-pick`, `.vjw-copy`, `.viewer-original`, `.packing-*` 버튼)

clay 규칙을 이렇게 옮긴다(값 그대로):
- **주 버튼**: 바탕 `--color-ink`, 글자 `--color-accent-ink`, `border-radius: var(--radius-btn)`, 높이 44px, 좌우 여백 20px. hover/눌림은 `--color-ink-2`.
- **조용한 버튼**(`.comments button`, `.btn-link`, `.vjw-copy` 등): 크림 바탕(`--color-paper`), 1px `--color-rule` 테두리, 진한 글자, 12px.
- **탭 묶음**(`.tab`, `.cat-pick button`, `.view-toggle button`, `.view-tabs button`):
  - 안 고른 것: 투명 바탕, `--color-muted` 글자, 테두리 없음.
  - 고른 것(`.active` / `[aria-pressed='true']`): `--color-paper-2` 바탕, `--color-ink` 글자, 알약.
  - `.tab.active small`도 `--color-ink-2`로 바꾼다(밤색 바탕이 사라지므로).
- **아래 탭바** `.view-tabs`: 바탕은 `--color-paper` 대신 `color-mix(in oklab, var(--color-paper) 50%, var(--color-paper-2))`(=surface-soft). 테두리와 그림자는 없앤다.
- **`.add-float button`**: 그림자를 없애고 `--color-ink` 바탕으로 한다. 동그라미는 유지한다(아이콘 버튼은 clay에서 full radius).
- **시트** `.sheet`: 위 둥글기를 24px로 한다. 안의 버튼과 입력은 위 규칙을 따른다.
- **입력칸**: `--radius-input`(12px)을 쓴다. 테두리는 그대로 둔다.

- [ ] **Step 1: 위 규칙대로 index.css 수정.** 셀렉터는 그대로 두고 값만 바꾼다.
- [ ] **Step 2: 확인**
  - Run: `npx vitest run && npm run lint && npm run build`
  - Expected: 테스트 전부 PASS, lint 경고 0, build 성공
- [ ] **Step 3: 눈 확인**
  - 미리보기를 켠다: `npx vite --config .hallmark/preview/vite.config.ts`
  - 메인, 준비물, 보관함, 가계부, 일정 추가 창(시트)을 390px 폭 스크린샷으로 찍는다.
  - 확인할 것: 버튼이 12px 네모인지, 고른 탭이 크림 카드인지, 그림자가 없는지.
- [ ] **Step 4: Commit** `style: 버튼·탭·탭바를 clay 규칙으로 (12px, 크림 탭, 그림자 없음)`

### Task 3: 일정 카드 = 색 카드 + 화면 조각 + 등장 움직임

**Files:**
- Modify: `src/components/ItemCard.tsx`, `src/components/ItemList.tsx`, `src/index.css`(일정 카드 구역)
- Test: `src/components/ItemCard.test.tsx`, `src/components/ItemList.test.tsx`

**Interfaces:**
- Consumes: `cardTone(index, featured)` (Task 1)
- `ItemCard`에 props 추가:
  - `tone?: CardTone`: 기본 `'cream'`. `<article>`에 `tone-${tone}` 클래스로 붙는다.
  - `order?: number`: 기본 0. `style={{ '--i': order }}`로 들어가서 움직임 지연에 쓴다.
  - `mascotSlot?: 'coverA' | 'coverB' | 'day' | null`: 카드 모서리 캐릭터. `<Mascot slot size={64} className="card-mascot" />`. 사진이 없으면 Mascot이 null을 그린다.
- ItemList가 정한다:
  - 강조 카드: `tone='teal'`
  - 나머지: `cardTone(i,false)`. `i`는 `rest` 다음 `passed` 순서로 이어서 센다. `lead=false`면 `items` 순서대로 센다.
  - `mascotSlot`: 화면 순서 `n`(강조 포함, 0부터)에 대해 `n % 3 === 2`이면 `['coverA','coverB','day'][Math.floor(n/3) % 3]`, 아니면 `null`.
  - `order`: 화면 순서 `n`.

마크업 묶음(새 요소는 class만 추가하고, 문구·aria는 그대로):
- 카드 안의 정보는 크림 조각 `<div className="frag">`으로 묶는다.
  - 영업시간 경고(`.hours-warning`)
  - 메모 + 비용
  - 길찾기 + 예약(`go-link`, `.booking`)
  - 바우처(`.card-vouchers`)
  - 하트·댓글·수정(`.card-actions`)은 조각 밖, 카드 바닥에 둔다.
  - 댓글 스레드(`CommentThread`)는 조각 안에 둔다.
- 접힌 카드(`compact && !open`)는 `.row-sub` 대신 **조각 하나**만 보인다. 우선순위는 영업시간 경고 → 댓글(`💬 댓글 N개`) → 비용(`costLabel`) → 없으면 아무것도 없음.
  - 기존 `.row-sub`의 예약번호와 하트 개수 문구는 없어진다. 관련 기존 테스트가 있으면 새 규칙에 맞게 고친다. **테스트 이름에 "(clay: 조각 하나)"를 붙여서** 바뀐 이유를 남긴다.
- `.item-list::before` 점선 길을 지운다(clay 아님).

CSS:
- `.card`: `border: 0`, `border-radius: var(--radius-feature)`, `padding: 24px`, 그림자 없음. 이전의 시간 열 grid는 쓰지 않는다. 시간은 제목 위 작은 줄(15px, 불투명도 .85)로 둔다. 제목은 `--text-xl`이다.
  - 강조 카드는 `--text-3xl` 제목에 2px 테두리를 없앤다. 진청록이 강조 신호다.
- `.tone-*`: 바탕 `--card-*`, 글자 `--card-on-*`.
  - 카드 안 `.go-link`와 `.booking .chip`은 `button-on-color`처럼 `--color-paper` 바탕, 진한 글자, 12px로 한다.
  - 분홍 카드 안의 하트는 `--card-on-light`색으로 한다(분홍 위 분홍 하트는 안 보임). 진청록 카드 안의 하트는 `--card-pink`.
- `.frag`: `--color-paper` 바탕, `--color-ink` 글자, `--radius-frag`, 여백 12px 14px. 조각 사이 간격은 8px.
- `.card-mascot`: `position:absolute; right:16px; bottom:-14px; border:3px solid var(--color-paper); border-radius:50%`. 카드에는 `overflow: visible`을 준다.
- `.tight-warning`: 분홍 띠를 유지한다. 색 카드 사이에서 눈에 띄도록 `border-radius: var(--radius-frag)`, 여백 12px 16px.
- 등장 움직임:
  ```css
  .item-list .card { animation: card-in 650ms cubic-bezier(0.34,1.56,0.64,1) both; animation-delay: calc(var(--i, 0) * 70ms); }
  @keyframes card-in { from { transform: translateY(24px) scale(.96); opacity: 0 } to { transform: none; opacity: 1 } }
  .card:active { transform: scale(.96); transition: transform 350ms cubic-bezier(0.34,1.56,0.64,1); }
  ```
  - CSS 애니메이션은 요소가 처음 생길 때만 돈다. 그래서 TripPage에서 `<ItemList key={day} …/>`로 날짜를 바꿀 때만 새로 만든다. 지금 key가 없으면 추가한다. 종류별 모아 보기는 `key={category}`.

- [ ] **Step 1: 실패하는 테스트 쓰기**
  - ItemList `test('다음 일정은 진청록, 나머지는 분홍부터')`: 일정 3개(lead)를 그리면 첫 article에 `tone-teal`, 둘째에 `tone-pink`, 셋째에 `tone-lavender`.
  - ItemList `test('모아 보기는 진청록 없이 분홍부터')`: `lead={false}`로 2개면 `tone-pink`, `tone-lavender`.
  - ItemList `test('rerender keeps the same card nodes')`: 같은 items로 그린 뒤 `hearts`만 바꿔 `rerender`해도 첫 `article` 노드가 `toBe(before)`로 같다.
  - ItemCard `test('접힌 카드는 조각 하나: 영업 경고가 댓글보다 먼저')`: `compact` + `hoursWarning` + 댓글 1개면 경고 문구는 보이고 `댓글 1개`는 안 보인다.
  - ItemCard `test('접힌 카드: 경고 없으면 댓글 수')`: 댓글 2개면 `💬 댓글 2개`가 보인다.
- [ ] **Step 2: 실패 확인**
  - Run: `npx vitest run src/components/ItemList.test.tsx src/components/ItemCard.test.tsx`
  - Expected: 새 테스트 FAIL
- [ ] **Step 3: 위 Interfaces와 마크업대로 구현.** TripPage의 `ItemList`/`CategoryList`에 key를 추가한다.
- [ ] **Step 4: 통과 확인**
  - Run: `npx vitest run && npm run lint && npx tsc -b`
  - Expected: 모두 PASS, 경고 0
- [ ] **Step 5: 눈 확인**
  - 미리보기 390px에서 강조 카드, 색 순서, 접힌 카드의 조각 하나, 지난 일정 접기, 빠듯한 일정 띠를 본다.
  - `?photos=1`로 3번째 카드에 캐릭터 사진이 나오는지 본다.
- [ ] **Step 6: Commit** `feat: 일정 카드를 clay 색 카드로 (화면 조각, 등장 움직임)`

### Task 4: 숫자 올라가기 + 하트 퐁

**Files:**
- Create: `src/components/CountUp.tsx`, `src/components/CountUp.test.tsx`, `src/components/HeartBurst.tsx`, `src/components/HeartBurst.test.tsx`
- Modify: `src/components/ItemCard.tsx`(하트 버튼), `src/index.css`

**Interfaces:**
- Produces: `export function CountUp({ text, durationMs = 1000 }: { text: string; durationMs?: number }): JSX.Element`
  - `text` 안의 **첫 번째 숫자 덩어리**(쉼표 포함, 예: `D-12`의 `12`, `₩12,400`의 `12,400`)만 0에서 올라간다. 나머지 글자는 그대로 둔다.
  - 화면 읽기용으로 `aria-label={text}`를 붙인 바깥 span 하나를 두고, 움직이는 숫자는 `aria-hidden`으로 감싼다.
  - 처음 마운트될 때 한 번만 움직인다. 이후 `text`가 바뀌면 바로 최종값을 보여 준다.
  - 움직임 줄이기가 켜져 있거나 `window.matchMedia`가 없거나, 숫자가 없으면(`D-DAY`) 처음부터 최종 `text`를 보여 준다.
  - 이징은 ease-out cubic `1-(1-p)^3`, requestAnimationFrame을 쓴다.
- Produces: `export function HeartBurst({ fire }: { fire: number })`
  - `fire`가 0보다 크고 바뀔 때마다 작은 하트 7개(`<span className="burst" aria-hidden>`)를 원형으로 퍼뜨린다. 0.7초 뒤 지운다.
  - 움직임 줄이기가 켜져 있거나 matchMedia가 없으면 아무것도 그리지 않는다.
- ItemCard: 하트 버튼이 **꺼진 상태에서 켤 때만** `fire`를 1 올린다. `disabled`면 클릭 자체가 안 되므로 퐁도 없다.
  - 하트 아이콘은 Web Animations로 `scale 1 → 1.45 → 1`(420ms, spring)을 한다. 움직임 줄이기면 하지 않는다.

- [ ] **Step 1: 실패하는 테스트 쓰기**
  - `CountUp`
    - `test('matchMedia 없으면 처음부터 최종값')`: `D-12` 렌더 → 화면에 `12`, `aria-label="D-12"`.
    - `test('움직임 줄이기면 최종값')`: matchMedia mock `matches:true` → `₩12,400` 그대로.
    - `test('숫자 없는 글자는 그대로')`: `D-DAY`.
    - `test('움직임이 켜져 있으면 0에서 시작해 끝에 최종값')`: fake timers, matchMedia `matches:false`, rAF mock → 처음 `0`, 1000ms 뒤 `12`.
  - `HeartBurst`
    - `test('fire가 바뀌면 하트 7개')`
    - `test('움직임 줄이기면 안 그림')`
    - `test('0.7초 뒤 사라짐')`
  - ItemCard
    - `test('하트를 켤 때만 퐁')`: 꺼진 하트 클릭 → `.burst` 7개. 켜진 하트 클릭 → 새로 생기지 않음. matchMedia mock `matches:false`.
- [ ] **Step 2: 실패 확인**
  - Run: `npx vitest run src/components/CountUp.test.tsx src/components/HeartBurst.test.tsx src/components/ItemCard.test.tsx`
  - Expected: FAIL
- [ ] **Step 3: 구현.** `.burst` CSS는 시안의 `burst` keyframes(`--x`/`--y`, 0.7s ease-out)를 그대로 쓴다.
- [ ] **Step 4: 통과 확인**
  - Run: `npx vitest run && npm run lint && npx tsc -b`
  - Expected: 모두 PASS
- [ ] **Step 5: Commit** `feat: D-day·금액 숫자 올라가기, 하트 퐁`

### Task 5: 커버 히어로 + 비용 크림 카드 + 하루 끝 띠

**Files:**
- Modify: `src/components/HomeHeader.tsx`, `src/components/CostSummary.tsx`, `src/components/TripPage.tsx`, `src/index.css`
- Create: `src/components/DayEnd.tsx`, `src/components/DayEnd.test.tsx`
- Test: `src/components/HomeHeader.test.tsx`, `src/components/CostSummary.test.tsx`

**Interfaces:**
- Consumes: `CountUp` (Task 4)
- `HomeHeader`: props는 그대로 둔다. 구조만 바꾼다.
  - 바깥 `<header className="cover-hero">` 안에 차례로 둔다.
    1. 큰 손글씨 제목 `<h1>`: 여행 이름, 36px, line-height 1.05
    2. 작은 줄: 여행 기간. `trip.start_date~end_date`를 `M월 D일부터 N박 N+1일`로 쓴다. 기존 `src/lib/dates.ts`에 함수가 있으면 쓰고, 없으면 그 파일에 `tripRangeLabel(start, end): string`을 만들고 테스트를 단다.
    3. 사진 카드 `<div className="cover" data-testid="cover">`: 24px 둥글기, 높이 190px. 지금의 배경 레이어, 오른쪽 위 버튼 3개, 캐릭터 2개를 그대로 둔다.
  - D-day는 사진 카드 오른쪽 위가 아니라 **왼쪽 위 크림 배지**(`.badge`, 크림 알약)로 옮긴다. 내용은 `<CountUp text={tripPhaseLabel(...)} />`이다. 버튼 3개는 오른쪽 위에 그대로 둔다.
  - 제목이 사진 밖으로 나가므로 왼쪽 어둡게 하는 레이어(90deg)는 지운다. 아래 scrim과 오른쪽 위 레이어는 남긴다.
- `CostSummary`: 크림 색 카드(`--card-cream`, `--radius-feature`, 여백 24px)로 바꾼다.
  - "이 날" 금액은 `<CountUp>`으로 크게 보여 준다(`--text-3xl`).
  - "여행 전체"와 note는 그 아래 크림 조각(`.frag`)에 둔다. 문구는 그대로 둔다.
  - 자리는 지금처럼 목록 위다.
- Produces: `export function DayEnd({ index, total, onNext }: { index: number; total: number; onNext: () => void })`
  - `index`는 0부터 센다.
  - `<section className="day-end" aria-label="하루 끝">` 안에 `<h2>{index+1}일차 끝! 🌙</h2>`를 둔다.
  - 다음 날이 있으면 `<button onClick={onNext}>{index+2}일차 보기</button>`, 마지막 날이면 `<p>여행 마지막 날이에요</p>`.
  - 바탕은 surface-soft, `--radius-feature`, 여백 28px 20px, 가운데 정렬.
- TripPage: `view==='list' && !byCategory && dayItems.length > 0`일 때 `ItemList` 바로 뒤에 `DayEnd`를 놓는다. `onNext`는 `setSelected(days[i+1])`이고, 화면 맨 위로 스크롤한다(`window.scrollTo({ top: 0 })`).
  - 떠 있는 추가 버튼 자리 여백은 `.item-list` 대신 `.day-end` 아래로 옮긴다.

- [ ] **Step 1: 실패하는 테스트 쓰기**
  - DayEnd
    - `test('다음 날 버튼')`: `index=0,total=3` → `1일차 끝! 🌙`, 버튼 `2일차 보기` 클릭 → onNext 호출.
    - `test('마지막 날')`: `index=2,total=3` → `여행 마지막 날이에요`, 버튼 없음.
  - HomeHeader 기존 `D-9` 테스트가 그대로 통과해야 한다. CountUp은 jsdom에서 최종값이다.
  - HomeHeader 새 테스트 `test('제목은 사진 밖 큰 제목')`: `getByRole('heading', {level:1})`이 `getByTestId('cover')` 안에 있지 않다.
  - `tripRangeLabel`을 새로 만들면 `test('12월 27일부터 3박 4일')`.
- [ ] **Step 2: 실패 확인**
  - Run: `npx vitest run src/components/DayEnd.test.tsx src/components/HomeHeader.test.tsx`
  - Expected: FAIL
- [ ] **Step 3: 구현**
- [ ] **Step 4: 통과 확인**
  - Run: `npx vitest run && npm run lint && npm run build`
  - Expected: 모두 PASS
- [ ] **Step 5: Commit** `feat: 커버 히어로, 비용 크림 카드, 하루 끝 띠`

### Task 6: 문서 + 실제 화면 확인 + 미리보기 준비

**Files:**
- Modify: `DESIGN.md`, `.impeccable/design.json`, `.impeccable/surfaces/src-components-trippage-tsx.md`, `PRODUCT.md`, `README.md`, `CLAUDE.md`

- [ ] **Step 1: DESIGN.md 고치기**
  - 앞머리(colors/rounded/components)와 본문을 새 규칙으로 바꾼다. 카드 6색, 12/16/24 둥글기, 크림 탭, 그림자 없음, 움직임 4가지, 분홍의 새 역할, Task 1에서 바꾼 밝기 값을 넣는다.
  - North Star는 "만쥬 가게의 컬러 카드 보드"로 바꾸고, 출처(awesome-design-md의 clay)를 한 줄 적는다.
  - 바뀐 Don't를 지운다: 진한 그림자 금지는 "그림자 없음"으로 바뀌고, 알약 버튼 규칙은 없어진다.
- [ ] **Step 2: `.impeccable/design.json`을 같은 내용으로 맞춘다.**
- [ ] **Step 3: 방향 계약 고치기** (`src-components-trippage-tsx.md`)
  - THESIS, FIRST VIEWPORT, FORM을 새 모습으로 바꾼다: 큰 제목 → 사진 카드 → 날짜 탭 → 비용 크림 카드 → 진청록 다음 일정 → 색 카드들 → 하루 끝 띠.
- [ ] **Step 4: PRODUCT.md의 Brand Commitments는 그대로 둔다.** "2026-12-15 clay 참고 리디자인" 한 줄만 더한다.
- [ ] **Step 5: CLAUDE.md 디자인 규칙에 한 줄 더한다.** "카드 색은 `cardTone()`과 `--card-*` 토큰으로만, 버튼 12px·탭 크림·그림자 없음 (DESIGN.md)"
- [ ] **Step 6: README에 "디자인 되돌리기" 단락을 더한다.**
  - 합치기 전: 브랜치를 버리면 된다.
  - 합친 뒤: `git revert -m 1 <merge 커밋>` 다음 `git push`. 사용자가 `! git push`로 직접 한다.
  - 태그 `before-clay`가 예전 상태라는 것도 적는다.
- [ ] **Step 7: 실제 화면 확인**
  - 미리보기를 켜고 WebKit 스크린샷을 찍는다: `PLAYWRIGHT_BROWSERS_PATH=C:/dev/webkit-check/browsers node redesign-shots.mjs`. 필요하면 스크립트의 주소와 화면을 이 기능에 맞게 바꾼다.
  - 폭 320과 390에서 메인(`?photos=1` 포함), 빈 날(`?screen=empty`), 준비물, 보관함, 가계부, 일정 추가 창을 찍는다.
  - 확인할 것: 가로로 밀리지 않는다, 글자가 잘 읽힌다, 시안 `clay-full.html`과 같은 느낌이다.
  - impeccable 디자인 hook이 낸 지적은 고치거나 이유를 남긴다.
- [ ] **Step 8: 최종 확인**
  - Run: `npx vitest run && npm run lint && npm run build`
  - Expected: 모두 PASS
- [ ] **Step 9: Commit** `docs: clay 리디자인 규칙·되돌리기 방법 기록`
- [ ] **Step 10: 사용자에게 안내**
  - `! git push -u origin feat/clay-redesign`을 직접 실행해 달라고 한다.
  - Vercel 미리보기 주소를 찾는 법을 클릭 단위로 안내한다(Vercel 대시보드 → couple-trip → Deployments → 맨 위 Preview → Visit).
  - 미리보기에서는 지도, 장소 검색, 영업시간이 안 나온다는 것을 다시 알린다.
  - `main`에 합치기는 사용자가 아이폰으로 확인하고 OK한 뒤에만 한다.
