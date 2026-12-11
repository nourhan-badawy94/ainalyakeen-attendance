-- شغّليه مرة واحدة في Supabase > SQL Editor (غيّري CHANGE_ME لكلمة سر قوية)
create table if not exists public.intake_requests(
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  data jsonb not null,
  status text not null default 'pending' check (status in ('pending','approved','rejected'))
);
alter table public.intake_requests enable row level security;
-- الزوار يقدروا يضيفوا طلب بس، مش يقروا ولا يعدلوا
create table if not exists public.form_config(id int primary key default 1 check(id=1), cfg jsonb not null default '{}'::jsonb);
alter table public.form_config enable row level security;
insert into public.form_config(id) values(1) on conflict do nothing;
create or replace function public.form_open() returns boolean language sql stable security definer set search_path=public as $$
  select coalesce((select coalesce((cfg->>'enabled')::boolean,true)
    and (coalesce(cfg->>'openAt','')='' or now()>=(cfg->>'openAt')::timestamptz)
    and (coalesce(cfg->>'closeAt','')='' or now()<=(cfg->>'closeAt')::timestamptz)
    from public.form_config where id=1),true)
$$;
create policy "anon can submit" on public.intake_requests for insert to anon
  with check (status='pending' and octet_length(data::text)<700000 and public.form_open());
create table if not exists public.admin_cfg(k text primary key, v text not null);
alter table public.admin_cfg enable row level security;
insert into public.admin_cfg values('pass','CHANGE_ME') on conflict (k) do update set v=excluded.v;
create or replace function public.admin_list(p text) returns setof public.intake_requests
language plpgsql security definer set search_path=public as $$
begin
  if p is distinct from (select v from public.admin_cfg where k='pass') then raise exception 'denied'; end if;
  return query select * from public.intake_requests order by created_at desc limit 300;
end $$;
create or replace function public.admin_set(p text, rid uuid, s text) returns void
language plpgsql security definer set search_path=public as $$
begin
  if p is distinct from (select v from public.admin_cfg where k='pass') then raise exception 'denied'; end if;
  if s not in ('approved','rejected') then raise exception 'bad status'; end if;
  update public.intake_requests set status=s where id=rid;
end $$;
revoke all on function public.admin_list(text), public.admin_set(text,uuid,text) from public;
grant execute on function public.admin_list(text), public.admin_set(text,uuid,text) to anon;

-- إعدادات الفورم (الحقول والمواعيد): الزوار بيقروها، والإدارة بس بتعدّلها
create or replace function public.get_form_config() returns jsonb
language sql stable security definer set search_path=public as $$
  select jsonb_build_object('cfg',(select cfg from public.form_config where id=1),'now',now(),'open',public.form_open())
$$;
create or replace function public.admin_set_config(p text, c jsonb) returns void
language plpgsql security definer set search_path=public as $$
begin
  if p is distinct from (select v from public.admin_cfg where k='pass') then raise exception 'denied'; end if;
  update public.form_config set cfg=c where id=1;
end $$;
revoke all on function public.form_open(), public.get_form_config(), public.admin_set_config(text,jsonb) from public;
grant execute on function public.form_open(), public.get_form_config(), public.admin_set_config(text,jsonb) to anon;
