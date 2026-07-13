-- Add missing fields to users table
ALTER TABLE public.users 
  ADD COLUMN IF NOT EXISTS phone text,
  ADD COLUMN IF NOT EXISTS points integer DEFAULT 0,
  ADD COLUMN IF NOT EXISTS created_at timestamp with time zone DEFAULT now();

-- Reload the schema cache so PostgREST picks up the new columns
NOTIFY pgrst, 'reload schema';
