-- KE358 website back end (PostgreSQL / Supabase). Deliberately holds no child records:
-- those stay in Compassion's approved systems.
create type enquiry_kind   as enum ('general','partner','volunteer');
create type enquiry_status as enum ('new','in_progress','answered','closed');
create type gift_status    as enum ('pending','confirmed','failed','refunded');

create table enquiries (
  id           bigint generated always as identity primary key,
  kind         enquiry_kind not null,
  name         text not null check (length(name) between 1 and 120),
  reply_to     text not null check (length(reply_to) between 3 and 200),
  organisation text check (length(organisation) <= 200),
  message      text not null check (length(message) between 1 and 4000),
  details      jsonb not null default '{}',
  status       enquiry_status not null default 'new',
  owner        text,
  due_on       date not null default (current_date + 3),
  created_at   timestamptz not null default now()
);

create table supporters (
  id            bigint generated always as identity primary key,
  name          text not null,
  email         text unique,
  phone         text,
  is_org        boolean not null default false,
  news_opt_in   boolean not null default false,
  created_at    timestamptz not null default now()
);

create table gifts (
  id            bigint generated always as identity primary key,
  supporter_id  bigint references supporters(id),
  amount        numeric(12,2) not null check (amount > 0),
  currency      char(3) not null default 'KES',
  purpose       text not null default 'general',
  method        text not null check (method in ('mpesa','card','cash','bank')),
  provider_ref  text unique,
  status        gift_status not null default 'pending',
  receipt_no    text unique,
  created_at    timestamptz not null default now(),
  check (receipt_no is null or status in ('confirmed','refunded'))
);

-- A reference to the signed paper form. No child name is stored here.
create table consents (
  id          bigint generated always as identity primary key,
  form_ref    text not null unique,
  signed_on   date not null,
  expires_on  date,
  withdrawn   boolean not null default false
);

create table posts (
  id           bigint generated always as identity primary key,
  title        text not null,
  body         text not null,
  shows_child  boolean not null,
  consent_id   bigint references consents(id),
  published_at timestamptz,
  check (published_at is null or not shows_child or consent_id is not null)
);

-- Deny by default. The website's server writes enquiries and gifts with its own
-- service key; browsers get no direct table access except published posts.
alter table enquiries  enable row level security;
alter table supporters enable row level security;
alter table gifts      enable row level security;
alter table consents   enable row level security;
alter table posts      enable row level security;

create view public_posts as
  select p.id, p.title, p.body, p.published_at
  from posts p left join consents c on c.id = p.consent_id
  where p.published_at <= now()
    and (not p.shows_child
         or (not c.withdrawn and (c.expires_on is null or c.expires_on >= current_date)));
-- Staff policies are added with staff sign-in; grant select on public_posts then.
