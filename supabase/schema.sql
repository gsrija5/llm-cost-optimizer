-- Run this once in the Supabase SQL editor (Project > SQL Editor > New query).

create table if not exists reports (
  id         text primary key,
  created_at timestamptz not null default now(),
  -- Public data only: models, volumes, savings. No email, no company name, no free-text labels.
  report     jsonb not null
);

create table if not exists leads (
  id         bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  report_id  text references reports(id) on delete set null,
  email      text not null,
  company    text,
  role       text,
  spend_band text,
  wants_call boolean not null default false,
  price_alert boolean not null default false
);
create index if not exists leads_email_idx on leads (email);

-- Row level security ON with no policies: the public (anon) key can read and write nothing.
-- Only the server, using the service-role key, can touch these tables.
alter table reports enable row level security;
alter table leads   enable row level security;
