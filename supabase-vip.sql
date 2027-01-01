-- ============================================================
-- Loki · VIP 官方外挂：管理员特许名单
-- 在 Supabase Dashboard → SQL Editor 执行一次建表
-- 之后的「授予 / 撤销」也在 SQL Editor 里用本文件底部的语句操作
--
-- 安全模型：开启 RLS，只建 SELECT 策略，不建 INSERT/UPDATE/DELETE 策略
--   → 前端只读得到「自己是不是 VIP」，无法自己授予，也不会泄露整份名单
-- ============================================================

create table if not exists public.vip_grants (
  user_id     uuid primary key references auth.users(id) on delete cascade,
  granted_by  text default 'admin',
  note        text default '',
  created_at  timestamptz default now()
);

alter table public.vip_grants enable row level security;

-- 幂等建策略（不用 drop，避免触发编辑器的破坏性查询警告）
do $$
begin
  if not exists (
    select 1 from pg_policies
    where schemaname='public' and tablename='vip_grants'
      and policyname='只能查自己的 VIP 资格'
  ) then
    create policy "只能查自己的 VIP 资格"
      on public.vip_grants for select to authenticated
      using (auth.uid() = user_id);
  end if;
end $$;


-- ============================================================
-- 管理员操作区：把下面语句去掉注释后单独执行
-- ============================================================

-- ① 查已登录用户（先让对方登录一次，profiles 触发器会自动建档）
-- select id, username, created_at from public.profiles order by created_at desc;

-- ② 授予 VIP（把 GitHub 用户名换成实际值）
-- insert into public.vip_grants (user_id, granted_by, note)
-- select id, 'admin', '新年特许' from public.profiles where username='GitHub用户名'
-- on conflict (user_id) do nothing;

-- ②b 也可以直接按 user_id 授予
-- insert into public.vip_grants (user_id, note) values ('粘贴-uuid','特许说明')
-- on conflict (user_id) do nothing;

-- ③ 撤销
-- delete from public.vip_grants
-- where user_id in (select id from public.profiles where username='GitHub用户名');

-- ④ 查看当前名单
-- select v.user_id, p.username, v.granted_by, v.note, v.created_at
-- from public.vip_grants v left join public.profiles p on p.id = v.user_id;
