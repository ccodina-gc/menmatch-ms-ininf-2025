-- Drop the old restrictive policy
DROP POLICY IF EXISTS "Students can create connections" ON public.connections;

-- Create a new policy that allows both students and mentors to create connections
CREATE POLICY "Users can create connections they're part of"
ON public.connections
FOR INSERT
WITH CHECK (
  (auth.uid() = student_id OR auth.uid() = mentor_id) 
  AND status = 'pending'
);