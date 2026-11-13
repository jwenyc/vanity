-- Vanity MVP database schema
-- Run this once in the Supabase SQL Editor (Dashboard -> SQL Editor -> New query -> Run).
-- Safe to re-run: uses "if not exists" / "or replace" everywhere possible.

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------------
-- profiles
-- One row per auth user. Created automatically by the handle_new_user
-- trigger below whenever someone signs up via Supabase Auth, so the app
-- never has to insert this row itself.
-- ---------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null,
  email_domain text not null,
  display_name text,
  school_or_company text,
  created_at timestamptz not null default now()
);

comment on column public.profiles.email_domain is
  'Domain portion of the signup email, e.g. "google.com". Shown as a verified-domain trust badge.';

alter table public.profiles enable row level security;

drop policy if exists "profiles_select_authenticated" on public.profiles;
create policy "profiles_select_authenticated"
  on public.profiles for select
  to authenticated
  using (true);

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own"
  on public.profiles for update
  to authenticated
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- ---------------------------------------------------------------------------
-- listings
-- ---------------------------------------------------------------------------
create table if not exists public.listings (
  id uuid primary key default gen_random_uuid(),
  host_id uuid not null references public.profiles (id) on delete cascade,
  neighborhood text not null,
  price_monthly numeric(10, 2) not null,
  start_date date not null,
  end_date date not null,
  bedrooms int not null default 0,
  bathrooms numeric(3, 1) not null default 1,
  description text not null default '',
  photos text[] not null default '{}',
  status text not null default 'active' check (status in ('active', 'booked', 'expired')),
  approved boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint listings_dates_valid check (end_date > start_date)
);

create index if not exists listings_host_id_idx on public.listings (host_id);
create index if not exists listings_neighborhood_idx on public.listings (neighborhood);
create index if not exists listings_approved_status_idx on public.listings (approved, status);

alter table public.listings enable row level security;

-- Anyone signed in can see approved + active listings; a host can always see
-- their own listings (even pending review or expired) so they can manage them.
drop policy if exists "listings_select" on public.listings;
create policy "listings_select"
  on public.listings for select
  to authenticated
  using (approved = true or host_id = auth.uid());

drop policy if exists "listings_insert_own" on public.listings;
create policy "listings_insert_own"
  on public.listings for insert
  to authenticated
  with check (host_id = auth.uid());

drop policy if exists "listings_update_own" on public.listings;
create policy "listings_update_own"
  on public.listings for update
  to authenticated
  using (host_id = auth.uid())
  with check (host_id = auth.uid());

drop policy if exists "listings_delete_own" on public.listings;
create policy "listings_delete_own"
  on public.listings for delete
  to authenticated
  using (host_id = auth.uid());

-- Keep updated_at fresh on every edit.
create or replace function public.set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists listings_set_updated_at on public.listings;
create trigger listings_set_updated_at
  before update on public.listings
  for each row execute function public.set_updated_at();

-- Hosts can edit their own listing, but only an admin using the service-role
-- key (the manual review step) can flip `approved`. This blocks a host from
-- self-approving even if they tamper with the client.
create or replace function public.guard_listing_approval()
returns trigger as $$
begin
  if new.approved is distinct from old.approved and auth.role() <> 'service_role' then
    new.approved := old.approved;
  end if;
  return new;
end;
$$ language plpgsql security definer set search_path = public;

drop trigger if exists listings_guard_approval on public.listings;
create trigger listings_guard_approval
  before update on public.listings
  for each row execute function public.guard_listing_approval();

-- ---------------------------------------------------------------------------
-- message_threads + messages
-- One thread per (listing, renter) pair; messages belong to a thread.
-- ---------------------------------------------------------------------------
create table if not exists public.message_threads (
  id uuid primary key default gen_random_uuid(),
  listing_id uuid not null references public.listings (id) on delete cascade,
  renter_id uuid not null references public.profiles (id) on delete cascade,
  host_id uuid not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (listing_id, renter_id)
);

alter table public.message_threads enable row level security;

drop policy if exists "threads_select_participant" on public.message_threads;
create policy "threads_select_participant"
  on public.message_threads for select
  to authenticated
  using (auth.uid() = renter_id or auth.uid() = host_id);

-- A thread can only be started by the renter, and only with the real host
-- of that listing (prevents spoofing a conversation between two other users).
drop policy if exists "threads_insert_as_renter" on public.message_threads;
create policy "threads_insert_as_renter"
  on public.message_threads for insert
  to authenticated
  with check (
    auth.uid() = renter_id
    and host_id = (select l.host_id from public.listings l where l.id = listing_id)
  );

create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  thread_id uuid not null references public.message_threads (id) on delete cascade,
  sender_id uuid not null references public.profiles (id) on delete cascade,
  body text not null,
  created_at timestamptz not null default now()
);

create index if not exists messages_thread_id_idx on public.messages (thread_id, created_at);

alter table public.messages enable row level security;

drop policy if exists "messages_select_participant" on public.messages;
create policy "messages_select_participant"
  on public.messages for select
  to authenticated
  using (
    exists (
      select 1 from public.message_threads t
      where t.id = thread_id
        and (auth.uid() = t.renter_id or auth.uid() = t.host_id)
    )
  );

drop policy if exists "messages_insert_participant" on public.messages;
create policy "messages_insert_participant"
  on public.messages for insert
  to authenticated
  with check (
    sender_id = auth.uid()
    and exists (
      select 1 from public.message_threads t
      where t.id = thread_id
        and (auth.uid() = t.renter_id or auth.uid() = t.host_id)
    )
  );

-- ---------------------------------------------------------------------------
-- Auto-create a profile row (with email domain captured) whenever someone
-- signs up through Supabase Auth. This is what makes the "verified @domain"
-- badge work with zero extra onboarding steps.
-- ---------------------------------------------------------------------------
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, email, email_domain)
  values (new.id, new.email, split_part(new.email, '@', 2))
  on conflict (id) do nothing;
  return new;
end;
$$ language plpgsql security definer set search_path = public;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------------
-- Storage: a public bucket for listing photos. Files are keyed as
-- "<user id>/<random name>" so the RLS policies below can tell who owns
-- what without a separate lookup table.
-- ---------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'listing-photos',
  'listing-photos',
  true,
  5242880, -- 5MB per file
  array['image/png', 'image/jpeg', 'image/webp', 'image/gif']
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "listing_photos_public_read" on storage.objects;
create policy "listing_photos_public_read"
  on storage.objects for select
  using (bucket_id = 'listing-photos');

drop policy if exists "listing_photos_insert_own" on storage.objects;
create policy "listing_photos_insert_own"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'listing-photos'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "listing_photos_update_own" on storage.objects;
create policy "listing_photos_update_own"
  on storage.objects for update
  to authenticated
  using (
    bucket_id = 'listing-photos'
    and (storage.foldername(name))[1] = auth.uid()::text
  )
  with check (
    bucket_id = 'listing-photos'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "listing_photos_delete_own" on storage.objects;
create policy "listing_photos_delete_own"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'listing-photos'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

-- ---------------------------------------------------------------------------
-- Realtime: let an open conversation update live (new messages appear
-- without a manual refresh) instead of requiring a page reload. The
-- existing RLS policies on public.messages still apply to who receives
-- which change events.
-- ---------------------------------------------------------------------------
do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'messages'
  ) then
    alter publication supabase_realtime add table public.messages;
  end if;
end $$;

-- ---------------------------------------------------------------------------
-- Admin: a plain allowlist of emails that can use /admin — deliberately not
-- a real roles/permissions system, per the MVP scope. Add more admins later
-- with: insert into public.admins (email) values ('someone@example.com');
--
-- The table itself is locked down (RLS, zero policies) so nobody can read
-- it directly, even other admins — everything goes through is_admin()
-- below, which runs with elevated privileges (security definer) regardless
-- of who calls it.
-- ---------------------------------------------------------------------------
create table if not exists public.admins (
  email text primary key
);

alter table public.admins enable row level security;

insert into public.admins (email) values ('jerrywen2003@gmail.com')
on conflict (email) do nothing;

create or replace function public.is_admin()
returns boolean as $$
  select exists (
    select 1 from public.admins where email = auth.jwt() ->> 'email'
  );
$$ language sql security definer set search_path = public stable;

-- Admins can see every listing (not just approved-or-own) for review.
drop policy if exists "listings_select" on public.listings;
create policy "listings_select"
  on public.listings for select
  to authenticated
  using (approved = true or host_id = auth.uid() or public.is_admin());

-- Let an admin's own session flip `approved` too, alongside service_role —
-- this means the admin page never needs the service-role secret key at all.
create or replace function public.guard_listing_approval()
returns trigger as $$
begin
  if new.approved is distinct from old.approved
     and auth.role() <> 'service_role'
     and not public.is_admin()
  then
    new.approved := old.approved;
  end if;
  return new;
end;
$$ language plpgsql security definer set search_path = public;

-- ---------------------------------------------------------------------------
-- Read tracking for message_threads, so the app can show an unread-message
-- indicator. Each thread has exactly two participants, so two timestamp
-- columns (rather than a separate join table) keep this simple.
-- ---------------------------------------------------------------------------
alter table public.message_threads
  add column if not exists renter_last_read_at timestamptz,
  add column if not exists host_last_read_at timestamptz;

drop policy if exists "threads_update_participant" on public.message_threads;
create policy "threads_update_participant"
  on public.message_threads for update
  to authenticated
  using (auth.uid() = renter_id or auth.uid() = host_id)
  with check (auth.uid() = renter_id or auth.uid() = host_id);

-- A participant can only ever move their own *_last_read_at column —
-- everything else about a thread (who it's between, which listing) is
-- immutable once created.
create or replace function public.guard_thread_update()
returns trigger as $$
begin
  if auth.role() = 'service_role' then
    return new;
  end if;
  new.listing_id := old.listing_id;
  new.renter_id := old.renter_id;
  new.host_id := old.host_id;
  new.created_at := old.created_at;
  if auth.uid() <> new.renter_id then
    new.renter_last_read_at := old.renter_last_read_at;
  end if;
  if auth.uid() <> new.host_id then
    new.host_last_read_at := old.host_last_read_at;
  end if;
  return new;
end;
$$ language plpgsql security definer set search_path = public;

drop trigger if exists threads_guard_update on public.message_threads;
create trigger threads_guard_update
  before update on public.message_threads
  for each row execute function public.guard_thread_update();

-- ---------------------------------------------------------------------------
-- reviews: double-blind, tied to a message_thread (which already uniquely
-- ties one renter + one host + one listing together). Each side can leave
-- at most one review per thread. A review stays hidden from everyone
-- (including its own subject, and the public) until the *other* side's
-- review for the same thread also exists — then both become visible.
-- ---------------------------------------------------------------------------
create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  thread_id uuid not null references public.message_threads (id) on delete cascade,
  reviewer_id uuid not null references public.profiles (id) on delete cascade,
  reviewee_id uuid not null references public.profiles (id) on delete cascade,
  rating int not null check (rating between 1 and 5),
  body text not null default '',
  created_at timestamptz not null default now(),
  unique (thread_id, reviewer_id)
);

create index if not exists reviews_reviewee_id_idx on public.reviews (reviewee_id);

alter table public.reviews enable row level security;

-- You can only review a thread you're actually part of, and only the other
-- participant (never yourself, never a stranger).
drop policy if exists "reviews_insert_participant" on public.reviews;
create policy "reviews_insert_participant"
  on public.reviews for insert
  to authenticated
  with check (
    reviewer_id = auth.uid()
    and exists (
      select 1 from public.message_threads t
      where t.id = thread_id
        and (
          (t.renter_id = auth.uid() and t.host_id = reviewee_id)
          or (t.host_id = auth.uid() and t.renter_id = reviewee_id)
        )
    )
  );

-- The double-blind rule: you can always see your own review, and anyone
-- can see either review once both exist for that thread.
drop policy if exists "reviews_select_own_or_revealed" on public.reviews;
create policy "reviews_select_own_or_revealed"
  on public.reviews for select
  to authenticated
  using (
    reviewer_id = auth.uid()
    or exists (
      select 1 from public.reviews other
      where other.thread_id = reviews.thread_id
        and other.reviewer_id <> reviews.reviewer_id
    )
  );

-- ---------------------------------------------------------------------------
-- Profile photos. This is a plain display photo, not identity
-- verification — same bucket-per-user-folder pattern as listing-photos.
-- ---------------------------------------------------------------------------
alter table public.profiles add column if not exists avatar_url text;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'avatars',
  'avatars',
  true,
  5242880, -- 5MB
  array['image/png', 'image/jpeg', 'image/webp']
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "avatars_public_read" on storage.objects;
create policy "avatars_public_read"
  on storage.objects for select
  using (bucket_id = 'avatars');

drop policy if exists "avatars_write_own" on storage.objects;
create policy "avatars_write_own"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "avatars_update_own" on storage.objects;
create policy "avatars_update_own"
  on storage.objects for update
  to authenticated
  using (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = auth.uid()::text
  )
  with check (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "avatars_delete_own" on storage.objects;
create policy "avatars_delete_own"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

-- ---------------------------------------------------------------------------
-- Public teaser count for /companies/[domain] landing pages — lets a
-- signed-out visitor see "N active listings" without exposing any row
-- data (everything else about listings still requires being signed in).
-- ---------------------------------------------------------------------------
create or replace function public.count_active_listings_for_domain(target_domain text)
returns integer as $$
  select count(*)::integer
  from public.listings l
  join public.profiles p on p.id = l.host_id
  where l.approved = true
    and l.status = 'active'
    and lower(p.email_domain) = lower(target_domain);
$$ language sql security definer set search_path = public stable;

grant execute on function public.count_active_listings_for_domain(text) to anon, authenticated;

-- ---------------------------------------------------------------------------
-- Public listing previews: lets a shared listing link show something to a
-- signed-out visitor instead of just a login wall. Only approved, active
-- listings — never pending/booked/expired ones. profiles stays
-- authenticated-only (see profiles_select_authenticated above), so an
-- anonymous viewer's host-profile join naturally comes back empty — no
-- separate column-level restriction needed to keep host contact info out
-- of the public preview.
-- ---------------------------------------------------------------------------
drop policy if exists "listings_select_anon_preview" on public.listings;
create policy "listings_select_anon_preview"
  on public.listings for select
  to anon
  using (approved = true and status = 'active');

-- ---------------------------------------------------------------------------
-- listing_views: a lightweight "N people have viewed this" signal for
-- hosts. One row per (listing, signed-in viewer) — repeat visits from the
-- same person don't inflate the count, and the app skips recording a
-- host's own views of their own listing. Anonymous (signed-out preview)
-- visitors aren't tracked here at all — viewer_id requires a real profile.
-- ---------------------------------------------------------------------------
create table if not exists public.listing_views (
  listing_id uuid not null references public.listings (id) on delete cascade,
  viewer_id uuid not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (listing_id, viewer_id)
);

create index if not exists listing_views_listing_id_idx on public.listing_views (listing_id);

alter table public.listing_views enable row level security;

drop policy if exists "listing_views_insert_own" on public.listing_views;
create policy "listing_views_insert_own"
  on public.listing_views for insert
  to authenticated
  with check (viewer_id = auth.uid());

-- Counts aren't identity-revealing (nobody sees *who* viewed, just how
-- many), so this stays simple: any signed-in user can read the count for
-- any listing. The UI only actually shows it to the listing's own host.
drop policy if exists "listing_views_select_authenticated" on public.listing_views;
create policy "listing_views_select_authenticated"
  on public.listing_views for select
  to authenticated
  using (true);

-- ---------------------------------------------------------------------------
-- favorites: a renter bookmarking a listing to come back to later. Purely
-- personal — nobody but the favoriter (not even the host) can see whose
-- favorites list a listing is on.
-- ---------------------------------------------------------------------------
create table if not exists public.favorites (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  listing_id uuid not null references public.listings (id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (user_id, listing_id)
);

create index if not exists favorites_user_id_idx on public.favorites (user_id, created_at);

alter table public.favorites enable row level security;

drop policy if exists "favorites_select_own" on public.favorites;
create policy "favorites_select_own"
  on public.favorites for select
  to authenticated
  using (user_id = auth.uid());

drop policy if exists "favorites_insert_own" on public.favorites;
create policy "favorites_insert_own"
  on public.favorites for insert
  to authenticated
  with check (user_id = auth.uid());

drop policy if exists "favorites_delete_own" on public.favorites;
create policy "favorites_delete_own"
  on public.favorites for delete
  to authenticated
  using (user_id = auth.uid());

-- ---------------------------------------------------------------------------
-- offers: structured rent-price negotiation attached to a message thread.
-- Each row is one offer/counter-offer in a back-and-forth; only one 'pending'
-- offer can exist per thread at a time (enforced by the partial unique index
-- below), so it's always clear whose turn it is to respond. A "counter" is
-- just the old row moving to 'countered' plus a fresh 'pending' row from the
-- other side — see counterOffer() in src/app/messages/[id]/offer-actions.ts.
-- ---------------------------------------------------------------------------
create table if not exists public.offers (
  id uuid primary key default gen_random_uuid(),
  thread_id uuid not null references public.message_threads (id) on delete cascade,
  listing_id uuid not null references public.listings (id) on delete cascade,
  amount numeric(10, 2) not null check (amount > 0),
  proposed_by text not null check (proposed_by in ('renter', 'host')),
  status text not null default 'pending' check (status in ('pending', 'accepted', 'declined', 'countered')),
  note text,
  created_at timestamptz not null default now()
);

create index if not exists offers_thread_id_idx on public.offers (thread_id, created_at);

-- Only one open offer per conversation at a time.
drop index if exists offers_one_pending_per_thread;
create unique index offers_one_pending_per_thread on public.offers (thread_id) where status = 'pending';

alter table public.offers enable row level security;

drop policy if exists "offers_select_participant" on public.offers;
create policy "offers_select_participant"
  on public.offers for select
  to authenticated
  using (
    exists (
      select 1 from public.message_threads t
      where t.id = thread_id
        and (auth.uid() = t.renter_id or auth.uid() = t.host_id)
    )
  );

-- You can only ever propose "as" the side you actually are in the thread —
-- stops a renter from pretending to counter as the host, or vice versa.
drop policy if exists "offers_insert_participant" on public.offers;
create policy "offers_insert_participant"
  on public.offers for insert
  to authenticated
  with check (
    exists (
      select 1 from public.message_threads t
      where t.id = thread_id
        and t.listing_id = listing_id
        and (
          (proposed_by = 'renter' and auth.uid() = t.renter_id)
          or (proposed_by = 'host' and auth.uid() = t.host_id)
        )
    )
  );

drop policy if exists "offers_update_participant" on public.offers;
create policy "offers_update_participant"
  on public.offers for update
  to authenticated
  using (
    exists (
      select 1 from public.message_threads t
      where t.id = thread_id
        and (auth.uid() = t.renter_id or auth.uid() = t.host_id)
    )
  )
  with check (
    exists (
      select 1 from public.message_threads t
      where t.id = thread_id
        and (auth.uid() = t.renter_id or auth.uid() = t.host_id)
    )
  );

-- Only the *other* side of an offer can respond to it (accept/decline/mark
-- countered) while it's still pending, and only `status` ever changes on an
-- update — everything else about a past offer is a fixed record. Mirrors the
-- guard_thread_update / guard_listing_approval pattern above.
create or replace function public.guard_offer_update()
returns trigger as $$
declare
  v_renter uuid;
  v_host uuid;
begin
  if auth.role() = 'service_role' then
    return new;
  end if;

  select renter_id, host_id into v_renter, v_host
  from public.message_threads where id = old.thread_id;

  new.thread_id := old.thread_id;
  new.listing_id := old.listing_id;
  new.amount := old.amount;
  new.proposed_by := old.proposed_by;
  new.note := old.note;
  new.created_at := old.created_at;

  if old.status <> 'pending' then
    new.status := old.status;
    return new;
  end if;

  if old.proposed_by = 'renter' and auth.uid() <> v_host then
    new.status := old.status;
  elsif old.proposed_by = 'host' and auth.uid() <> v_renter then
    new.status := old.status;
  elsif new.status not in ('accepted', 'declined', 'countered') then
    new.status := old.status;
  end if;

  return new;
end;
$$ language plpgsql security definer set search_path = public;

drop trigger if exists offers_guard_update on public.offers;
create trigger offers_guard_update
  before update on public.offers
  for each row execute function public.guard_offer_update();

-- Accepting an offer books the listing automatically — same end state as a
-- host manually flipping status via the listing page — regardless of which
-- side (renter or host) clicked Accept.
create or replace function public.apply_accepted_offer()
returns trigger as $$
begin
  if new.status = 'accepted' and old.status is distinct from 'accepted' then
    update public.listings
    set status = 'booked'
    where id = new.listing_id and status = 'active';
  end if;
  return new;
end;
$$ language plpgsql security definer set search_path = public;

drop trigger if exists offers_apply_accepted on public.offers;
create trigger offers_apply_accepted
  after update on public.offers
  for each row execute function public.apply_accepted_offer();

do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'offers'
  ) then
    alter publication supabase_realtime add table public.offers;
  end if;
end $$;

-- ---------------------------------------------------------------------------
-- Trust & safety: reports (users flagging a listing or another user) and a
-- suspension flag on profiles (the actual "ban" a report can lead to).
-- Reports feed the existing manual /admin review queue rather than acting
-- automatically — a single report never takes anything down by itself.
-- ---------------------------------------------------------------------------
create table if not exists public.reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid not null references public.profiles (id) on delete cascade,
  listing_id uuid references public.listings (id) on delete cascade,
  reported_user_id uuid references public.profiles (id) on delete cascade,
  reason text not null check (
    reason in ('scam_or_fraud', 'inappropriate_content', 'harassment', 'fake_listing', 'other')
  ),
  details text,
  status text not null default 'open' check (status in ('open', 'resolved')),
  created_at timestamptz not null default now(),
  -- Exactly one target: a report is about a listing OR a user, never both,
  -- never neither.
  constraint reports_exactly_one_target check (
    (listing_id is not null) <> (reported_user_id is not null)
  )
);

create index if not exists reports_status_idx on public.reports (status, created_at);

alter table public.reports enable row level security;

drop policy if exists "reports_insert_own" on public.reports;
create policy "reports_insert_own"
  on public.reports for insert
  to authenticated
  with check (reporter_id = auth.uid());

-- Only admins ever read reports back — a reporter doesn't need to see their
-- own submission again, and nobody else should see who reported what.
drop policy if exists "reports_select_admin" on public.reports;
create policy "reports_select_admin"
  on public.reports for select
  to authenticated
  using (public.is_admin());

drop policy if exists "reports_update_admin" on public.reports;
create policy "reports_update_admin"
  on public.reports for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

alter table public.profiles add column if not exists suspended boolean not null default false;

-- Lets an admin's own session flip any profile's `suspended` flag, the same
-- way is_admin() already lets an admin flip a listing's `approved` flag.
drop policy if exists "profiles_update_admin" on public.profiles;
create policy "profiles_update_admin"
  on public.profiles for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

create or replace function public.is_suspended()
returns boolean as $$
  select coalesce((select suspended from public.profiles where id = auth.uid()), false);
$$ language sql security definer set search_path = public stable;

-- Re-declare the insert policies that create new user-facing content, each
-- with "and not suspended" appended, so a suspended account is effectively
-- muted (can't post listings, start conversations, send messages, or make
-- offers) without needing a separate site-wide ban gate. They can still
-- read/browse and respond to things already in flight.
drop policy if exists "listings_insert_own" on public.listings;
create policy "listings_insert_own"
  on public.listings for insert
  to authenticated
  with check (host_id = auth.uid() and not public.is_suspended());

drop policy if exists "threads_insert_as_renter" on public.message_threads;
create policy "threads_insert_as_renter"
  on public.message_threads for insert
  to authenticated
  with check (
    auth.uid() = renter_id
    and host_id = (select l.host_id from public.listings l where l.id = listing_id)
    and not public.is_suspended()
  );

drop policy if exists "messages_insert_participant" on public.messages;
create policy "messages_insert_participant"
  on public.messages for insert
  to authenticated
  with check (
    sender_id = auth.uid()
    and exists (
      select 1 from public.message_threads t
      where t.id = thread_id
        and (auth.uid() = t.renter_id or auth.uid() = t.host_id)
    )
    and not public.is_suspended()
  );

drop policy if exists "offers_insert_participant" on public.offers;
create policy "offers_insert_participant"
  on public.offers for insert
  to authenticated
  with check (
    exists (
      select 1 from public.message_threads t
      where t.id = thread_id
        and t.listing_id = listing_id
        and (
          (proposed_by = 'renter' and auth.uid() = t.renter_id)
          or (proposed_by = 'host' and auth.uid() = t.host_id)
        )
    )
    and not public.is_suspended()
  );

-- ---------------------------------------------------------------------------
-- Sublet permission disclosure
-- Hosts own the risk of whether they're allowed to sublet; this records that
-- they confirmed it when posting, and lets them optionally tell renters
-- whether their landlord/building is aware.
-- ---------------------------------------------------------------------------
alter table public.listings
  add column if not exists landlord_aware text not null default 'unspecified'
    check (landlord_aware in ('unspecified', 'yes', 'no', 'not_required'));

alter table public.listings
  add column if not exists sublet_rights_confirmed_at timestamptz;

-- ---------------------------------------------------------------------------
-- listing_passes: a renter tapping the X on a listing in the Discover feed.
-- Remembered so a passed listing does not keep coming back. Purely personal,
-- same privacy model as favorites: nobody but the person who passed (not even
-- the host) can see it. "Start over" in Discover deletes a user's own rows.
-- ---------------------------------------------------------------------------
create table if not exists public.listing_passes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  listing_id uuid not null references public.listings (id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (user_id, listing_id)
);

create index if not exists listing_passes_user_id_idx on public.listing_passes (user_id);

alter table public.listing_passes enable row level security;

drop policy if exists "listing_passes_select_own" on public.listing_passes;
create policy "listing_passes_select_own"
  on public.listing_passes for select
  to authenticated
  using (user_id = auth.uid());

drop policy if exists "listing_passes_insert_own" on public.listing_passes;
create policy "listing_passes_insert_own"
  on public.listing_passes for insert
  to authenticated
  with check (user_id = auth.uid());

drop policy if exists "listing_passes_delete_own" on public.listing_passes;
create policy "listing_passes_delete_own"
  on public.listing_passes for delete
  to authenticated
  using (user_id = auth.uid());

notify pgrst, 'reload schema';

-- ---------------------------------------------------------------------------
-- Let an admin edit any listing. The only UPDATE rule on listings used to be
-- "the host can edit their own", so an admin's Approve click on someone else's
-- listing matched zero rows and silently did nothing. The guard trigger
-- (guard_listing_approval) already lets an admin change `approved`; this is
-- the row-level permission that lets the update reach the row at all.
-- ---------------------------------------------------------------------------
drop policy if exists "listings_update_admin" on public.listings;
create policy "listings_update_admin"
  on public.listings for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

notify pgrst, 'reload schema';

-- ---------------------------------------------------------------------------
-- Amenities: a fixed set of short keys (see src/lib/amenities.ts) a host ticks
-- on a listing, e.g. {furnished,wifi_included}. A GIN index makes the Browse
-- filter ("has all of these") fast via the array-contains operator.
-- Existing listings simply start with none ticked.
-- ---------------------------------------------------------------------------
alter table public.listings add column if not exists amenities text[] not null default '{}';

create index if not exists listings_amenities_idx on public.listings using gin (amenities);

notify pgrst, 'reload schema';

-- ---------------------------------------------------------------------------
-- Auto-expire finished listings. Once a sublet's end date has passed (New York
-- time) there is nothing left to rent, so an active listing flips to 'expired'.
-- Booked listings are left alone as a record. Called once a day from the
-- /api/keepalive cron job. It only ever does what would happen anyway, so it is
-- safe for the anon key to run it, and it is a no-op when nothing has ended.
-- Hosts can still flip a listing back to Active themselves.
-- ---------------------------------------------------------------------------
create or replace function public.expire_finished_listings()
returns int as $$
declare
  expired_count int;
begin
  update public.listings
  set status = 'expired'
  where status = 'active'
    and end_date < (now() at time zone 'America/New_York')::date;
  get diagnostics expired_count = row_count;
  return expired_count;
end;
$$ language plpgsql security definer set search_path = public;

grant execute on function public.expire_finished_listings() to anon, authenticated;

notify pgrst, 'reload schema';
