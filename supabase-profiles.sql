-- ============================================================
-- Loki · Supabase profiles 表 + RLS
-- 在 Supabase Dashboard → SQL Editor 里执行一次即可
-- 用途：登录用户存昵称 / 头像 / 各游戏最高分
-- ============================================================

create table if not exists public.profiles (
  id          uuid primary key references auth.users(id) on delete cascade,
  username     text,
  avatar_url   text,
  jump_best    integer default 0,
  rune_best    integer default 0,
  arena_best   integer default 0,
  express_best integer default 0,
  created_at   timestamptz default now()
);

-- 幂等补列：已跑过旧版脚本的项目再跑一次也不会报错
alter table public.profiles add column if not exists arena_best integer default 0;
alter table public.profiles add column if not exists express_best integer default 0;

-- 开启行级安全
alter table public.profiles enable row level security;

-- 所有人可读（公开展示排行榜用）
create policy "profiles 公开可读"
  on public.profiles for select
  using (true);

-- 只能插入/更新自己的行
create policy "只能写入自己"
  on public.profiles for insert
  with check (auth.uid() = id);

create policy "只能改自己"
  on public.profiles for update
  using (auth.uid() = id);

-- 新用户注册时自动建 profile
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer as $$
begin
  insert into public.profiles (id, username, avatar_url)
  values (new.id,
          coalesce(new.raw_user_meta_data->>'user_name', new.raw_user_meta_data->>'full_name', '旅人'),
          new.raw_user_meta_data->>'avatar_url')
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
