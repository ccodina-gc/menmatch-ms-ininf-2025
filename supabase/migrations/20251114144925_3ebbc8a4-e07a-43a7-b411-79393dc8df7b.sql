-- Update RLS policy to allow creating connections with 'accepted' status
DROP POLICY IF EXISTS "Users can create connections they're part of" ON public.connections;

CREATE POLICY "Users can create connections they're part of"
ON public.connections
FOR INSERT
TO authenticated
WITH CHECK (
  (auth.uid() = student_id OR auth.uid() = mentor_id)
);