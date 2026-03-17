-- User subscriptions for topics/keywords
create table if not exists user_subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users not null,
  keyword text not null,
  created_at timestamp with time zone default now()
);
