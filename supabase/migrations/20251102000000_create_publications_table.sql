-- Publications table
create table if not exists public.publications (
  id uuid primary key default gen_random_uuid(),
  author_id uuid references public.profiles(id) on delete cascade,
  title text not null,
  abstract text not null,
  research_field text not null,
  keywords text[] default '{}',
  co_authors text[] default '{}',
  ardrive_metadata_uri text,
  ardrive_content_uri text not null,
  content_hash text not null,
  license text not null,
  publication_date date not null,
  github_repository text,
  doi text,
  supplementary_materials text,
  cover_image_url text,
  published_at timestamptz default now(),
  version int default 1,
  onchain_pub_tx text
);

-- Enable RLS
alter table public.publications enable row level security;

-- Anyone can read publications
create policy "Publications are viewable by everyone"
  on public.publications for select
  using (true);

-- Authors can insert their own publications
create policy "Users can insert their own publications"
  on public.publications for insert
  with check (auth.uid() = author_id);

-- Authors can update their own publications
create policy "Users can update their own publications"
  on public.publications for update
  using (auth.uid() = author_id);

-- Create index for search
create index publications_title_search_idx on public.publications using gin(to_tsvector('english', title));
create index publications_abstract_search_idx on public.publications using gin(to_tsvector('english', abstract));