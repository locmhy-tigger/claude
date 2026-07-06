-- ============================================================
--  學霸精靈 · 育成衝關  —  Supabase schema
--  在 Supabase 專案的 SQL Editor 貼上並執行本檔即可建立
--  線上對戰 / 排行榜所需的資料表與安全政策 (RLS)。
-- ============================================================

-- 需要匿名登入：請於 Supabase → Authentication → Providers 開啟「Anonymous sign-ins」。

-- ---------- profiles：玩家個人檔案 ----------
create table if not exists public.profiles (
  id          uuid primary key references auth.users (id) on delete cascade,
  nick        text not null default '玩家',
  class_code  text,
  updated_at  timestamptz not null default now()
);

-- ---------- scores：衝關 / 對戰成績（排行榜來源） ----------
create table if not exists public.scores (
  id          bigint generated always as identity primary key,
  user_id     uuid not null references auth.users (id) on delete cascade,
  nick        text not null default '玩家',
  class_code  text,
  subject     text not null,                 -- chinese / english / math / ict
  score       integer not null check (score >= 0 and score <= 100000),
  combo       integer not null default 0,
  mode        text not null default 'stage', -- stage / versus
  created_at  timestamptz not null default now()
);
create index if not exists scores_subject_score_idx on public.scores (subject, score desc);
create index if not exists scores_score_idx on public.scores (score desc);
create index if not exists scores_class_idx on public.scores (class_code);

-- ---------- matchmaking：即時對戰配對佇列 ----------
create table if not exists public.matchmaking (
  id           bigint generated always as identity primary key,
  user_id      uuid not null references auth.users (id) on delete cascade,
  nick         text not null default '玩家',
  subject      text not null,
  seed         bigint not null,
  status       text not null default 'waiting',  -- waiting / matched
  opponent_id  uuid references auth.users (id) on delete set null,
  created_at   timestamptz not null default now()
);
create index if not exists matchmaking_wait_idx on public.matchmaking (subject, status);

-- ---------- matches：對戰結果紀錄（選用，供日後統計） ----------
create table if not exists public.matches (
  id          bigint generated always as identity primary key,
  subject     text not null,
  seed        bigint not null,
  player_a    uuid references auth.users (id) on delete set null,
  player_b    uuid references auth.users (id) on delete set null,
  score_a     integer,
  score_b     integer,
  created_at  timestamptz not null default now()
);

-- ============================================================
--  Row Level Security
-- ============================================================
alter table public.profiles    enable row level security;
alter table public.scores      enable row level security;
alter table public.matchmaking enable row level security;
alter table public.matches     enable row level security;

-- profiles：所有人可讀（顯示暱稱），僅本人可寫自己那筆
drop policy if exists profiles_read   on public.profiles;
drop policy if exists profiles_upsert on public.profiles;
drop policy if exists profiles_update on public.profiles;
create policy profiles_read   on public.profiles for select using (true);
create policy profiles_upsert on public.profiles for insert with check (auth.uid() = id);
create policy profiles_update on public.profiles for update using (auth.uid() = id);

-- scores：所有人可讀（排行榜），登入者只能插入「自己的」成績，不可改他人
drop policy if exists scores_read   on public.scores;
drop policy if exists scores_insert on public.scores;
create policy scores_read   on public.scores for select using (true);
create policy scores_insert on public.scores for insert with check (auth.uid() = user_id);

-- matchmaking：登入者可讀佇列、建立自己的排隊、更新配對狀態
drop policy if exists mm_read   on public.matchmaking;
drop policy if exists mm_insert on public.matchmaking;
drop policy if exists mm_update on public.matchmaking;
drop policy if exists mm_delete on public.matchmaking;
create policy mm_read   on public.matchmaking for select using (auth.role() = 'authenticated');
create policy mm_insert on public.matchmaking for insert with check (auth.uid() = user_id);
-- 允許認領等待中的對局（把對方那列標記為 matched）或改自己那列
create policy mm_update on public.matchmaking for update using (auth.role() = 'authenticated');
create policy mm_delete on public.matchmaking for delete using (auth.uid() = user_id);

-- matches：登入者可讀，參賽者可插入
drop policy if exists matches_read   on public.matches;
drop policy if exists matches_insert on public.matches;
create policy matches_read   on public.matches for select using (true);
create policy matches_insert on public.matches for insert with check (auth.role() = 'authenticated');

-- ============================================================
--  Realtime：讓 matchmaking 變更能即時推送給前端
-- ============================================================
-- 若尚未有 supabase_realtime publication，Supabase 預設已建立；以下加入資料表。
do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime') then
    execute 'alter publication supabase_realtime add table public.matchmaking';
  end if;
exception when duplicate_object then
  null;
end $$;

-- 完成。前端 config.js 填入 Project URL 與 anon key 後即可啟用線上功能。
