-- Articles écrits par Jason dans l'espace admin, publiés dans le blog existant du
-- site (/blog), à côté des articles déjà en ligne, et leur photothèque.
-- Accès uniquement par la clé secrète côté serveur (RLS activé, aucune politique).
-- Les photos sont dans un stockage public (lecture seule), car le site les affiche.

create table if not exists public.site_media (
  id uuid primary key default gen_random_uuid(),
  path text not null unique check (char_length(path) <= 300),
  filename text not null check (char_length(filename) <= 200),
  alt_text text not null default '' check (char_length(alt_text) <= 200),
  mime_type text not null check (mime_type in ('image/jpeg', 'image/png', 'image/webp', 'image/avif')),
  size_bytes integer not null check (size_bytes > 0 and size_bytes <= 4718592),
  created_at timestamptz not null default now()
);
alter table public.site_media enable row level security;

create table if not exists public.site_posts (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(slug) <= 120),
  title text not null default '' check (char_length(title) <= 200),
  excerpt text not null default '' check (char_length(excerpt) <= 400),
  content text not null default '' check (char_length(content) <= 60000),
  city text not null default '' check (char_length(city) <= 120),
  author text not null default 'Jason Robba' check (char_length(author) <= 80),
  cover_media_id uuid references public.site_media (id) on delete set null,
  gallery jsonb not null default '[]'::jsonb check (jsonb_typeof(gallery) = 'array' and jsonb_array_length(gallery) <= 24),
  status text not null default 'draft' check (status in ('draft', 'published')),
  published_on date,
  seo_title text not null default '' check (char_length(seo_title) <= 120),
  seo_description text not null default '' check (char_length(seo_description) <= 320),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint site_posts_published_complete check (
    status = 'draft' or (published_on is not null and char_length(title) > 0 and char_length(excerpt) > 0 and char_length(content) > 0)
  )
);
create index if not exists site_posts_published_idx on public.site_posts (status, published_on desc);
alter table public.site_posts enable row level security;

revoke all on public.site_media, public.site_posts from anon, authenticated;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('site-media', 'site-media', true, 4718592, array['image/jpeg', 'image/png', 'image/webp', 'image/avif'])
on conflict (id) do update set public = true, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;
