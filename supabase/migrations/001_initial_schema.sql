-- Users (self-managed auth, no Supabase auth dependency)
create table users (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  password_hash text not null,
  display_name text,
  avatar_url text,
  created_at timestamptz default now()
);

-- Topics / Causes
create table topics (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  slug text not null unique,
  description text,
  icon text,
  created_at timestamptz default now()
);

-- Initiatives
create table initiatives (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  topic_id uuid references topics(id) on delete set null,
  location_name text,
  latitude double precision,
  longitude double precision,
  image_url text,
  organizer_name text,
  created_at timestamptz default now()
);

-- Scheduled demonstration dates
create table initiative_dates (
  id uuid primary key default gen_random_uuid(),
  initiative_id uuid references initiatives(id) on delete cascade not null,
  date_time timestamptz not null,
  end_time timestamptz,
  location_name text,
  notes text,
  created_at timestamptz default now()
);

-- User subscriptions to topics
create table user_topic_subscriptions (
  user_id uuid references users(id) on delete cascade,
  topic_id uuid references topics(id) on delete cascade,
  created_at timestamptz default now(),
  primary key (user_id, topic_id)
);

-- User subscriptions to initiatives
create table user_initiative_subscriptions (
  user_id uuid references users(id) on delete cascade,
  initiative_id uuid references initiatives(id) on delete cascade,
  created_at timestamptz default now(),
  primary key (user_id, initiative_id)
);

-- RSVPs to specific dates
create table user_date_rsvps (
  user_id uuid references users(id) on delete cascade,
  initiative_date_id uuid references initiative_dates(id) on delete cascade,
  status text default 'going' check (status in ('going', 'interested', 'not_going')),
  created_at timestamptz default now(),
  primary key (user_id, initiative_date_id)
);

-- Indexes for common queries
create index idx_initiatives_topic_id on initiatives(topic_id);
create index idx_initiative_dates_initiative_id on initiative_dates(initiative_id);
create index idx_initiative_dates_date_time on initiative_dates(date_time);
create index idx_user_topic_subscriptions_user_id on user_topic_subscriptions(user_id);
create index idx_user_initiative_subscriptions_user_id on user_initiative_subscriptions(user_id);
create index idx_user_date_rsvps_user_id on user_date_rsvps(user_id);
