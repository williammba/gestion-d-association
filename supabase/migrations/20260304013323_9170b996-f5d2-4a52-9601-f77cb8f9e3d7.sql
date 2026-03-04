-- Add member_status enum
CREATE TYPE public.member_status AS ENUM ('actif', 'inactif', 'demissionnaire', 'decede');

-- Add status column to members
ALTER TABLE public.members ADD COLUMN status public.member_status NOT NULL DEFAULT 'actif';

-- Add tontine_rate_type to tontines
ALTER TABLE public.tontines ADD COLUMN rate_type text NOT NULL DEFAULT 'unique';

-- Add tontine_members junction table
CREATE TABLE public.tontine_members (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tontine_id uuid NOT NULL REFERENCES public.tontines(id) ON DELETE CASCADE,
  member_id uuid NOT NULL REFERENCES public.members(id) ON DELETE CASCADE,
  position integer NOT NULL DEFAULT 0,
  has_received boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(tontine_id, member_id)
);

ALTER TABLE public.tontine_members ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Allow all access to tontine_members" ON public.tontine_members FOR ALL USING (true) WITH CHECK (true);

-- Add logo_url and primary_color to associations
ALTER TABLE public.associations ADD COLUMN logo_url text;
ALTER TABLE public.associations ADD COLUMN primary_color text;

-- Add location column to members
ALTER TABLE public.members ADD COLUMN IF NOT EXISTS location text;