-- Storage remove() needs a SELECT policy to see the rows it deletes; without it admin deletes silently remove nothing.
create policy "admin select" on storage.objects for select to authenticated
  using (bucket_id in ('media', 'cv') and (select public.is_admin()));
