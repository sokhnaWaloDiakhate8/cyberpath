-- CyberPath : schéma Supabase (documents + rôles + quota IA)
create table if not exists public.user_roles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  email text, name text default '',
  role text not null default 'student' check (role in ('student','trainer','admin')),
  created_at timestamptz default now()
);
create table if not exists public.docs (
  path text primary key check (path ~ '^[A-Za-z0-9_.-]+(/[A-Za-z0-9_.-]+)*$' and length(path) < 300),
  parent text generated always as (regexp_replace(path, '/[^/]+$', '')) stored,
  data jsonb not null default '{}'::jsonb,
  owner uuid default auth.uid(),
  updated_at timestamptz default now()
);
create index if not exists docs_parent_idx on public.docs(parent);
create table if not exists public.ai_usage (
  user_id uuid references auth.users(id) on delete cascade,
  day date default current_date, count int default 0,
  primary key (user_id, day)
);

create or replace function public.cp_role() returns text language sql stable security definer set search_path = public as
$$ select coalesce((select role from public.user_roles where user_id = auth.uid()), 'none') $$;

-- premier compte créé = administrateur
create or replace function public.cp_new_user() returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.user_roles(user_id, email, name, role)
  values (new.id, new.email, coalesce(new.raw_user_meta_data->>'name',''),
          case when exists(select 1 from public.user_roles where role='admin') then 'student' else 'admin' end)
  on conflict (user_id) do nothing;
  return new;
end $$;
drop trigger if exists cp_on_signup on auth.users;
create trigger cp_on_signup after insert on auth.users for each row execute function public.cp_new_user();

-- règles d'accès par chemin (équivalent des règles claude.ai)
create or replace function public.cp_can(p text, op text) returns boolean language plpgsql stable security definer set search_path = public as $$
declare r text := public.cp_role(); u text := auth.uid()::text; s text[] := string_to_array(p, '/'); staff boolean;
begin
  if auth.uid() is null or r = 'none' then return false; end if;
  staff := r in ('admin','trainer');
  if s[1] = 'data' then return s[2] = 'users' and s[3] = u; end if;
  if s[1] = 'requests' then return staff or s[2] = u; end if;
  if s[1] = 'validations' then return staff or (op = 'read' and s[2] = u); end if;
  if s[1] = 'directory' then return (r = 'admin') or s[2] = u; end if;
  if s[1] = 'audit' then return (r = 'admin') or (staff and op = 'write'); end if;
  if s[1] in ('news','catalog','config') then return op = 'read' or staff; end if;
  return false;
end $$;

alter table public.docs enable row level security;
alter table public.user_roles enable row level security;
alter table public.ai_usage enable row level security;
drop policy if exists docs_read on public.docs;   create policy docs_read on public.docs for select using (public.cp_can(path,'read'));
drop policy if exists docs_ins on public.docs;    create policy docs_ins on public.docs for insert with check (public.cp_can(path,'write'));
drop policy if exists docs_upd on public.docs;    create policy docs_upd on public.docs for update using (public.cp_can(path,'write')) with check (public.cp_can(path,'write'));
drop policy if exists docs_del on public.docs;    create policy docs_del on public.docs for delete using (public.cp_can(path,'write'));
drop policy if exists roles_read on public.user_roles;
create policy roles_read on public.user_roles for select using (user_id = auth.uid() or public.cp_role() = 'admin');
-- les rôles se changent uniquement via cp_set_role (pas d'écriture directe)

create or replace function public.cp_set_role(target uuid, new_role text) returns void language plpgsql security definer set search_path = public as $$
begin
  if public.cp_role() <> 'admin' then raise exception 'forbidden'; end if;
  if new_role not in ('student','trainer','admin') then raise exception 'bad role'; end if;
  if target = auth.uid() and new_role <> 'admin' then raise exception 'cannot demote self'; end if;
  update public.user_roles set role = new_role where user_id = target;
end $$;
create or replace function public.cp_set_name(n text) returns void language sql security definer set search_path = public as
$$ update public.user_roles set name = left(n, 120) where user_id = auth.uid() $$;

-- quota quotidien du mentor IA (limite lue dans config/settings)
create or replace function public.cp_ai_bump() returns json language plpgsql security definer set search_path = public as $$
declare lim int; c int; en boolean;
begin
  if auth.uid() is null or public.cp_role() = 'none' then raise exception 'forbidden'; end if;
  select coalesce((data->>'aiDailyLimit')::int, 40), coalesce((data->>'aiEnabled')::boolean, true) into lim, en from public.docs where path = 'config/settings';
  lim := coalesce(lim, 40); en := coalesce(en, true);
  if not en then return json_build_object('ok', false, 'code', 'disabled'); end if;
  insert into public.ai_usage(user_id, day, count) values (auth.uid(), current_date, 1)
    on conflict (user_id, day) do update set count = ai_usage.count + 1 returning count into c;
  if c > lim then return json_build_object('ok', false, 'code', 'limit', 'limit', lim); end if;
  return json_build_object('ok', true, 'count', c, 'limit', lim);
end $$;

revoke all on function public.cp_set_role(uuid,text) from anon;
revoke all on function public.cp_ai_bump() from anon;
grant select, insert, update, delete on public.docs to authenticated;
grant select on public.user_roles to authenticated;

-- temps réel
do $$ begin
  begin alter publication supabase_realtime add table public.docs; exception when duplicate_object then null; end;
end $$;
