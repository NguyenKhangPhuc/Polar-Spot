-- Admin write access to the public 'attachments' storage bucket.
--
-- The bucket already exists and is public, so files are read through their public
-- URL (handleGetUrl) without a SELECT policy. These policies let admins upload,
-- replace and delete files anywhere in the bucket: event posters (<eventId>/...)
-- and group images (groups/<groupId>/...).
--
-- Storage policies are combined with OR, so existing policies keep working.
-- All statements are idempotent.

-- remove() runs DELETE ... RETURNING, so deleting also needs SELECT on the object.
DROP POLICY IF EXISTS "Admins can read attachments" ON storage.objects;
CREATE POLICY "Admins can read attachments"
ON storage.objects
FOR SELECT
TO authenticated
USING (bucket_id = 'attachments' AND public.is_admin());

DROP POLICY IF EXISTS "Admins can upload attachments" ON storage.objects;
CREATE POLICY "Admins can upload attachments"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'attachments' AND public.is_admin());

DROP POLICY IF EXISTS "Admins can update attachments" ON storage.objects;
CREATE POLICY "Admins can update attachments"
ON storage.objects
FOR UPDATE
TO authenticated
USING (bucket_id = 'attachments' AND public.is_admin())
WITH CHECK (bucket_id = 'attachments' AND public.is_admin());

DROP POLICY IF EXISTS "Admins can delete attachments" ON storage.objects;
CREATE POLICY "Admins can delete attachments"
ON storage.objects
FOR DELETE
TO authenticated
USING (bucket_id = 'attachments' AND public.is_admin());
