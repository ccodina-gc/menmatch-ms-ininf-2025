-- Create a function to handle mutual matches
CREATE OR REPLACE FUNCTION public.handle_mutual_match()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  mutual_connection_id uuid;
BEGIN
  -- Only process if the new connection is pending
  IF NEW.status = 'pending' THEN
    -- Look for a pending connection in the opposite direction
    SELECT id INTO mutual_connection_id
    FROM public.connections
    WHERE student_id = NEW.mentor_id
      AND mentor_id = NEW.student_id
      AND status = 'pending'
      AND id != NEW.id;
    
    -- If a mutual connection exists, accept both
    IF mutual_connection_id IS NOT NULL THEN
      -- Update the existing connection to accepted
      UPDATE public.connections
      SET status = 'accepted'
      WHERE id = mutual_connection_id;
      
      -- Update the new connection to accepted
      NEW.status := 'accepted';
    END IF;
  END IF;
  
  RETURN NEW;
END;
$$;

-- Create a trigger that runs before insert on connections
DROP TRIGGER IF EXISTS on_connection_mutual_match ON public.connections;
CREATE TRIGGER on_connection_mutual_match
  BEFORE INSERT ON public.connections
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_mutual_match();