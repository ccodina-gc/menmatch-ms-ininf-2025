-- Add mentor profile fields to profiles table
ALTER TABLE public.profiles
ADD COLUMN avatar_url TEXT,
ADD COLUMN titulo TEXT,
ADD COLUMN empresa TEXT,
ADD COLUMN experiencia TEXT,
ADD COLUMN sobre_mi TEXT;

-- Add comment explaining the fields
COMMENT ON COLUMN public.profiles.avatar_url IS 'URL to user profile picture';
COMMENT ON COLUMN public.profiles.titulo IS 'Job title or position';
COMMENT ON COLUMN public.profiles.empresa IS 'Company or organization';
COMMENT ON COLUMN public.profiles.experiencia IS 'Professional experience description';
COMMENT ON COLUMN public.profiles.sobre_mi IS 'About me / bio section';