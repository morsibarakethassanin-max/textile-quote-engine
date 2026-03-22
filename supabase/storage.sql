-- Storage bucket for garment training images
insert into storage.buckets (id, name, public)
values ('training-images', 'training-images', false);

-- Only authenticated factory owners can upload
create policy "training_images_upload" on storage.objects
  for insert with check (
    bucket_id = 'training-images' and auth.role() = 'authenticated'
  );

-- Only the uploader can view their images
create policy "training_images_select" on storage.objects
  for select using (
    bucket_id = 'training-images' and auth.uid()::text = (storage.foldername(name))[1]
  );
