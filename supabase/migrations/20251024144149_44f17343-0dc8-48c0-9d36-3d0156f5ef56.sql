-- Create connections table to store student-mentor connections
CREATE TABLE public.connections (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  mentor_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(student_id, mentor_id)
);

-- Enable RLS
ALTER TABLE public.connections ENABLE ROW LEVEL SECURITY;

-- Students can view their own connections
CREATE POLICY "Students can view their own connections"
ON public.connections
FOR SELECT
TO authenticated
USING (auth.uid() = student_id);

-- Students can create their own connections
CREATE POLICY "Students can create connections"
ON public.connections
FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = student_id);

-- Students can delete their own connections
CREATE POLICY "Students can delete their own connections"
ON public.connections
FOR DELETE
TO authenticated
USING (auth.uid() = student_id);

-- Create index for faster queries
CREATE INDEX idx_connections_student_id ON public.connections(student_id);
CREATE INDEX idx_connections_mentor_id ON public.connections(mentor_id);