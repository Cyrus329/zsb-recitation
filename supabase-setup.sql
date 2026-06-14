create table if not exists public.recitation_cloud_profiles (
  slug text primary key,
  display_name text,
  pin_hash text not null,
  is_public boolean not null default true,
  updated_at timestamptz not null default now()
);

create table if not exists public.recitation_cloud_snapshots (
  slug text primary key references public.recitation_cloud_profiles(slug) on delete cascade,
  snapshot jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.recitation_cloud_profiles enable row level security;
alter table public.recitation_cloud_snapshots enable row level security;

drop policy if exists "public can read public recitation profiles"
on public.recitation_cloud_profiles;
drop policy if exists "public can read public recitation snapshots"
on public.recitation_cloud_snapshots;

create policy "public can read public recitation profiles"
on public.recitation_cloud_profiles
for select
using (is_public = true);

create policy "public can read public recitation snapshots"
on public.recitation_cloud_snapshots
for select
using (
  exists (
    select 1
    from public.recitation_cloud_profiles p
    where p.slug = recitation_cloud_snapshots.slug
      and p.is_public = true
  )
);

revoke all on public.recitation_cloud_profiles from anon, authenticated;
revoke all on public.recitation_cloud_snapshots from anon, authenticated;

create or replace function public.save_recitation_cloud(
  p_slug text,
  p_pin text,
  p_snapshot jsonb,
  p_display_name text default null,
  p_is_public boolean default true
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_slug text := lower(trim(p_slug));
  v_hash text := md5(coalesce(p_pin, ''));
  v_existing_hash text;
begin
  if v_slug !~ '^[a-z0-9][a-z0-9_-]{2,31}$' then
    raise exception 'invalid slug';
  end if;

  if length(coalesce(p_pin, '')) < 4 then
    raise exception 'pin too short';
  end if;

  if jsonb_typeof(p_snapshot) <> 'object' then
    raise exception 'snapshot must be an object';
  end if;

  select pin_hash
  into v_existing_hash
  from public.recitation_cloud_profiles
  where slug = v_slug;

  if v_existing_hash is null then
    insert into public.recitation_cloud_profiles (
      slug,
      display_name,
      pin_hash,
      is_public,
      updated_at
    )
    values (
      v_slug,
      nullif(trim(coalesce(p_display_name, '')), ''),
      v_hash,
      p_is_public,
      now()
    );
  elsif v_existing_hash <> v_hash then
    raise exception 'wrong pin';
  else
    update public.recitation_cloud_profiles
    set display_name = coalesce(nullif(trim(coalesce(p_display_name, '')), ''), display_name),
        is_public = p_is_public,
        updated_at = now()
    where slug = v_slug;
  end if;

  insert into public.recitation_cloud_snapshots (slug, snapshot, updated_at)
  values (v_slug, p_snapshot, now())
  on conflict (slug) do update
  set snapshot = excluded.snapshot,
      updated_at = excluded.updated_at;

  return jsonb_build_object(
    'ok', true,
    'slug', v_slug,
    'updated_at', now()
  );
end;
$$;

revoke all on function public.save_recitation_cloud(text, text, jsonb, text, boolean) from public;
grant execute on function public.save_recitation_cloud(text, text, jsonb, text, boolean)
to anon, authenticated;

create or replace function public.verify_recitation_cloud_pin(
  p_slug text,
  p_pin text
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_slug text := lower(trim(p_slug));
  v_hash text := md5(coalesce(p_pin, ''));
  v_existing_hash text;
begin
  if v_slug !~ '^[a-z0-9][a-z0-9_-]{2,31}$' then
    raise exception 'invalid slug';
  end if;

  if length(coalesce(p_pin, '')) < 4 then
    raise exception 'pin too short';
  end if;

  select pin_hash
  into v_existing_hash
  from public.recitation_cloud_profiles
  where slug = v_slug;

  if v_existing_hash is null then
    raise exception 'cloud profile not found';
  end if;

  if v_existing_hash <> v_hash then
    raise exception 'wrong pin';
  end if;

  return jsonb_build_object('ok', true, 'slug', v_slug);
end;
$$;

revoke all on function public.verify_recitation_cloud_pin(text, text) from public;
grant execute on function public.verify_recitation_cloud_pin(text, text)
to anon, authenticated;

create or replace function public.load_recitation_cloud(
  p_slug text,
  p_pin text default null
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_slug text := lower(trim(p_slug));
  v_hash text := md5(coalesce(p_pin, ''));
  v_profile public.recitation_cloud_profiles%rowtype;
  v_snapshot jsonb := '{}'::jsonb;
begin
  if v_slug !~ '^[a-z0-9][a-z0-9_-]{2,31}$' then
    raise exception 'invalid slug';
  end if;

  select *
  into v_profile
  from public.recitation_cloud_profiles
  where slug = v_slug;

  if v_profile.slug is null then
    raise exception 'cloud profile not found';
  end if;

  if coalesce(p_pin, '') <> '' and v_profile.pin_hash <> v_hash then
    raise exception 'wrong pin';
  end if;

  if v_profile.is_public = false
     and (coalesce(p_pin, '') = '' or v_profile.pin_hash <> v_hash) then
    raise exception 'wrong pin';
  end if;

  select snapshot
  into v_snapshot
  from public.recitation_cloud_snapshots
  where slug = v_slug;

  return jsonb_build_object(
    'slug', v_profile.slug,
    'display_name', v_profile.display_name,
    'is_public', v_profile.is_public,
    'updated_at', v_profile.updated_at,
    'snapshot', coalesce(v_snapshot, '{}'::jsonb)
  );
end;
$$;

revoke all on function public.load_recitation_cloud(text, text) from public;
grant execute on function public.load_recitation_cloud(text, text)
to anon, authenticated;
