-- Add status column to connections table
ALTER TABLE public.connections 
ADD COLUMN status text NOT NULL DEFAULT 'pending';

-- Add check constraint for valid status values
ALTER TABLE public.connections
ADD CONSTRAINT connections_status_check 
CHECK (status IN ('pending', 'accepted', 'declined'));

-- Update RLS policies for connections
DROP POLICY IF EXISTS "Students can view their own connections" ON public.connections;
DROP POLICY IF EXISTS "Students can create connections" ON public.connections;
DROP POLICY IF EXISTS "Students can delete their own connections" ON public.connections;

-- Students can view their own connections
CREATE POLICY "Students can view their own connections"
ON public.connections
FOR SELECT
USING (auth.uid() = student_id OR auth.uid() = mentor_id);

-- Students can create connections (always pending)
CREATE POLICY "Students can create connections"
ON public.connections
FOR INSERT
WITH CHECK (auth.uid() = student_id AND status = 'pending');

-- Students can delete their own pending connections
CREATE POLICY "Students can delete their own connections"
ON public.connections
FOR DELETE
USING (auth.uid() = student_id AND status = 'pending');

-- Mentors can update connection status
CREATE POLICY "Mentors can update connection status"
ON public.connections
FOR UPDATE
USING (auth.uid() = mentor_id)
WITH CHECK (auth.uid() = mentor_id);