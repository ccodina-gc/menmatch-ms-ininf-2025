-- Create table for scheduled meetings
CREATE TABLE public.scheduled_meetings (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  student_id uuid NOT NULL,
  mentor_id uuid NOT NULL,
  scheduled_at timestamp with time zone NOT NULL,
  duration_minutes integer NOT NULL DEFAULT 20,
  created_by uuid NOT NULL,
  status text NOT NULL DEFAULT 'pending',
  notes text,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now(),
  CONSTRAINT valid_status CHECK (status IN ('pending', 'confirmed', 'cancelled', 'completed'))
);

-- Enable Row Level Security
ALTER TABLE public.scheduled_meetings ENABLE ROW LEVEL SECURITY;

-- Create policies for scheduled meetings
CREATE POLICY "Users can view their own scheduled meetings"
ON public.scheduled_meetings
FOR SELECT
USING (auth.uid() = student_id OR auth.uid() = mentor_id);

CREATE POLICY "Users can create scheduled meetings"
ON public.scheduled_meetings
FOR INSERT
WITH CHECK (auth.uid() = created_by AND (auth.uid() = student_id OR auth.uid() = mentor_id));

CREATE POLICY "Users can update their own scheduled meetings"
ON public.scheduled_meetings
FOR UPDATE
USING (auth.uid() = student_id OR auth.uid() = mentor_id);

-- Create function to update timestamps
CREATE OR REPLACE FUNCTION public.update_scheduled_meetings_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- Create trigger for automatic timestamp updates
CREATE TRIGGER update_scheduled_meetings_updated_at
BEFORE UPDATE ON public.scheduled_meetings
FOR EACH ROW
EXECUTE FUNCTION public.update_scheduled_meetings_updated_at();

-- Add index for better query performance
CREATE INDEX idx_scheduled_meetings_student_mentor ON public.scheduled_meetings(student_id, mentor_id);
CREATE INDEX idx_scheduled_meetings_scheduled_at ON public.scheduled_meetings(scheduled_at);