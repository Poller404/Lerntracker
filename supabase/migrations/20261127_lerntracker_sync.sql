-- Studienplaner (Lerntracker): ein Dokumentspeicher pro Person
-- Am 27.11.2026 auf das Projekt kxrnwdzxypfepnaafdfn angewendet (Migration «lerntracker_sync»).
create table public.lt_docs (
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  col text not null check (col ~ '^[a-z]{2,20}$'),
  id text not null check (length(id) between 1 and 100),
  data jsonb,
  deleted boolean not null default false,
  updated_at timestamptz not null default clock_timestamp(),
  primary key (user_id, col, id)
);
create index lt_docs_user_updated_idx on public.lt_docs (user_id, updated_at);
alter table public.lt_docs enable row level security;

create policy "lt_docs: eigene lesen" on public.lt_docs for select to authenticated using ((select auth.uid()) = user_id);
create policy "lt_docs: eigene anlegen" on public.lt_docs for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "lt_docs: eigene ändern" on public.lt_docs for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "lt_docs: eigene löschen" on public.lt_docs for delete to authenticated using ((select auth.uid()) = user_id);

revoke all on public.lt_docs from anon;
grant select, insert, update, delete on public.lt_docs to authenticated;

create or replace function public.lt_touch() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.updated_at := clock_timestamp();
  return new;
end $$;
revoke execute on function public.lt_touch() from public, anon, authenticated;
create trigger lt_docs_touch before insert or update on public.lt_docs
  for each row execute function public.lt_touch();

alter publication supabase_realtime add table public.lt_docs;

-- PDF-Originale im Storage, Ordner = eigene User-ID
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('lerntracker', 'lerntracker', false, 52428800, array['application/pdf']);

create policy "lerntracker: eigene lesen" on storage.objects for select to authenticated
  using (bucket_id = 'lerntracker' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "lerntracker: eigene hochladen" on storage.objects for insert to authenticated
  with check (bucket_id = 'lerntracker' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "lerntracker: eigene ersetzen" on storage.objects for update to authenticated
  using (bucket_id = 'lerntracker' and (storage.foldername(name))[1] = (select auth.uid())::text)
  with check (bucket_id = 'lerntracker' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "lerntracker: eigene löschen" on storage.objects for delete to authenticated
  using (bucket_id = 'lerntracker' and (storage.foldername(name))[1] = (select auth.uid())::text);
