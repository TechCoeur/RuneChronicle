-- ─── Forum ───────────────────────────────────────────────────────────────────

-- Categories (General, Bug Reports, etc.)
create table forum_categories (
  id          uuid primary key default gen_random_uuid(),
  name        text not null,
  slug        text not null unique,
  description text,
  icon        text,
  sort_order  int  not null default 0,
  created_at  timestamptz not null default now()
);

-- Threads (topics)
create table forum_threads (
  id           uuid primary key default gen_random_uuid(),
  category_id  uuid not null references forum_categories(id) on delete cascade,
  author_id    uuid not null references profiles(id) on delete cascade,
  title        text not null,
  body         text not null,
  is_pinned    boolean not null default false,
  is_locked    boolean not null default false,
  deleted_at   timestamptz,
  post_count   int not null default 0,
  last_post_at timestamptz,
  search_tsv   tsvector generated always as (
    to_tsvector('english', title || ' ' || body)
  ) stored,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

create index forum_threads_category_idx on forum_threads(category_id);
create index forum_threads_search_idx   on forum_threads using gin(search_tsv);

-- Posts (replies within a thread)
create table forum_posts (
  id         uuid primary key default gen_random_uuid(),
  thread_id  uuid not null references forum_threads(id) on delete cascade,
  author_id  uuid not null references profiles(id) on delete cascade,
  body       text not null,
  deleted_at timestamptz,
  search_tsv tsvector generated always as (
    to_tsvector('english', body)
  ) stored,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index forum_posts_thread_idx on forum_posts(thread_id);
create index forum_posts_search_idx on forum_posts using gin(search_tsv);

-- Reactions (upvotes + emoji) on threads or posts
create table forum_reactions (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references profiles(id) on delete cascade,
  thread_id  uuid references forum_threads(id) on delete cascade,
  post_id    uuid references forum_posts(id)   on delete cascade,
  emoji      text not null default '👍',
  created_at timestamptz not null default now(),
  constraint reactions_single_target check (
    (thread_id is not null)::int + (post_id is not null)::int = 1
  ),
  unique (user_id, thread_id, emoji),
  unique (user_id, post_id,   emoji)
);

-- Moderator role column on profiles (null = regular user, 'mod' = moderator)
alter table profiles
  add column if not exists forum_role text check (forum_role in ('mod', 'admin')) default null;

-- ─── Triggers ────────────────────────────────────────────────────────────────

-- Keep post_count and last_post_at on threads up to date
create or replace function forum_update_thread_stats()
returns trigger language plpgsql security definer as $$
begin
  if TG_OP = 'INSERT' then
    update forum_threads
    set post_count   = post_count + 1,
        last_post_at = NEW.created_at,
        updated_at   = now()
    where id = NEW.thread_id;
  elsif TG_OP = 'UPDATE' and NEW.deleted_at is not null and OLD.deleted_at is null then
    update forum_threads
    set post_count = greatest(post_count - 1, 0),
        updated_at = now()
    where id = NEW.thread_id;
  end if;
  return null;
end;
$$;

create trigger forum_posts_stats
after insert or update on forum_posts
for each row execute function forum_update_thread_stats();

-- updated_at triggers
create or replace function set_updated_at()
returns trigger language plpgsql as $$
begin NEW.updated_at = now(); return NEW; end;
$$;

create trigger forum_threads_updated_at before update on forum_threads
  for each row execute function set_updated_at();
create trigger forum_posts_updated_at before update on forum_posts
  for each row execute function set_updated_at();

-- ─── Seed categories ─────────────────────────────────────────────────────────

insert into forum_categories (name, slug, description, icon, sort_order) values
  ('General Discussion', 'general',     'Anything and everything about RuneChronicle',   '💬', 0),
  ('Game Discussion',    'game',        'Strategy, lore, rules, and in-game topics',     '⚔️', 1),
  ('Feedback',           'feedback',    'Suggestions and ideas for improving the app',   '💡', 2),
  ('Bug Reports',        'bugs',        'Found a bug? Report it here',                   '🐛', 3),
  ('Off Topic',          'off-topic',   'General chatter outside the game',              '🎲', 4);

-- ─── RLS ────────────────────────────────────────────────────────────────────

alter table forum_categories enable row level security;
alter table forum_threads    enable row level security;
alter table forum_posts      enable row level security;
alter table forum_reactions  enable row level security;

-- Categories: public read
create policy "forum_categories_read" on forum_categories for select using (true);

-- Threads: read non-deleted; authenticated users can insert; authors/mods can update; mods can hard-delete
create policy "forum_threads_read" on forum_threads for select
  using (deleted_at is null);

create policy "forum_threads_insert" on forum_threads for insert
  with check (auth.uid() = author_id);

create policy "forum_threads_update_author" on forum_threads for update
  using (auth.uid() = author_id and deleted_at is null);

create policy "forum_threads_update_mod" on forum_threads for update
  using (
    exists (
      select 1 from profiles
      where id = auth.uid() and forum_role in ('mod', 'admin')
    )
  );

create policy "forum_threads_delete_mod" on forum_threads for delete
  using (
    exists (
      select 1 from profiles
      where id = auth.uid() and forum_role in ('mod', 'admin')
    )
  );

-- Posts: mirror thread policies
create policy "forum_posts_read" on forum_posts for select
  using (deleted_at is null);

create policy "forum_posts_insert" on forum_posts for insert
  with check (
    auth.uid() = author_id
    and exists (
      select 1 from forum_threads
      where id = thread_id and is_locked = false and deleted_at is null
    )
  );

create policy "forum_posts_update_author" on forum_posts for update
  using (auth.uid() = author_id and deleted_at is null);

create policy "forum_posts_update_mod" on forum_posts for update
  using (
    exists (
      select 1 from profiles
      where id = auth.uid() and forum_role in ('mod', 'admin')
    )
  );

-- Reactions: public read, own insert/delete
create policy "forum_reactions_read" on forum_reactions for select using (true);

create policy "forum_reactions_insert" on forum_reactions for insert
  with check (auth.uid() = user_id);

create policy "forum_reactions_delete" on forum_reactions for delete
  using (auth.uid() = user_id);
