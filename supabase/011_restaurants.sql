-- 맛집 저장소: 날짜 없이 모아 두는 맛집 후보
-- Supabase 대시보드 → SQL Editor → New query 에 붙여넣고 Run (여러 번 실행해도 괜찮아요)

create table if not exists restaurants (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid not null references trips(id) on delete cascade,
  name text not null check (length(name) between 1 and 200),
  memo text not null default '' check (length(memo) <= 500),
  lat double precision,
  lng double precision,
  google_place_id text,
  created_by text not null check (created_by in ('a', 'b')),
  liked_a boolean not null default false, -- 밍석 하트
  liked_b boolean not null default false, -- 밍하 하트
  created_at timestamptz not null default now()
);

create index if not exists restaurants_trip_id_idx on restaurants (trip_id);

-- 보안: 로그인한 사람(= 우리 둘)만 읽고 쓰기
alter table restaurants enable row level security;
drop policy if exists "us only" on restaurants;
create policy "us only" on restaurants for all to authenticated using (true) with check (true);

-- 한 명이 저장하면 상대 화면에도 바로
do $$ begin
  alter publication supabase_realtime add table restaurants;
exception when duplicate_object then null;
end $$;
