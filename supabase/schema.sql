-- Share-Slides for Antigravity — Supabase PostgreSQL Schema
-- Run this SQL once in Supabase Dashboard -> SQL Editor.

create table if not exists public.templates (
  id text primary key,
  title text not null,
  description text not null,
  author jsonb not null,
  categories text[] not null default '{}',
  theme text not null default '',
  visual_style text not null,
  google_slides_url text not null,
  presentation_id text not null,
  is_mock_demo boolean not null default false,
  antigravity_score integer not null default 0,
  slide_count integer not null default 5,
  copy_count integer not null default 0,
  like_count integer not null default 0,
  created_at timestamptz not null default now(),
  tags text[] not null default '{}',
  pages jsonb not null default '[]'::jsonb,
  base_prompt text not null,
  showcase_examples jsonb not null default '[]'::jsonb,
  created_by_email text
);

create index if not exists idx_templates_created_at
  on public.templates (created_at desc);

create index if not exists idx_templates_copy_count
  on public.templates (copy_count desc);

create table if not exists public.template_likes (
  template_id text not null references public.templates(id) on delete cascade,
  user_key text not null,
  created_at timestamptz not null default now(),
  primary key (template_id, user_key)
);

-- Atomic like toggle RPC
create or replace function public.toggle_template_like(
  p_template_id text,
  p_user_key text
)
returns table (liked boolean, like_count integer)
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_exists boolean;
  v_next_count integer;
begin
  select exists(
    select 1
    from public.template_likes
    where template_id = p_template_id and user_key = p_user_key
  ) into v_exists;

  if v_exists then
    delete from public.template_likes
    where template_id = p_template_id and user_key = p_user_key;

    update public.templates
    set like_count = greatest(0, templates.like_count - 1)
    where id = p_template_id
    returning templates.like_count into v_next_count;

    return query select false, coalesce(v_next_count, 0);
  else
    insert into public.template_likes (template_id, user_key)
    values (p_template_id, p_user_key)
    on conflict do nothing;

    update public.templates
    set like_count = templates.like_count + 1
    where id = p_template_id
    returning templates.like_count into v_next_count;

    return query select true, coalesce(v_next_count, 0);
  end if;
end;
$$;

-- Atomic copy counter increment RPC
create or replace function public.increment_template_copy(
  p_template_id text
)
returns integer
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_next_count integer;
begin
  update public.templates
  set copy_count = templates.copy_count + 1
  where id = p_template_id
  returning templates.copy_count into v_next_count;

  return coalesce(v_next_count, 0);
end;
$$;

-- Restrict direct anon/authenticated browser access (server-only via SUPABASE_SECRET_KEY)
alter table public.templates enable row level security;
alter table public.template_likes enable row level security;

-- Grant explicit privileges for server-side service_role and restrict RPCs to service_role
grant usage on schema public to service_role;
grant select, insert, update, delete on table public.templates to service_role;
grant select, insert, update, delete on table public.template_likes to service_role;

revoke all on function public.toggle_template_like(text, text) from public, anon, authenticated;
grant execute on function public.toggle_template_like(text, text) to service_role;

revoke all on function public.increment_template_copy(text) from public, anon, authenticated;
grant execute on function public.increment_template_copy(text) to service_role;
