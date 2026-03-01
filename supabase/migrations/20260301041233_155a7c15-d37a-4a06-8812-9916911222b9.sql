
-- Create associations table
CREATE TABLE public.associations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  identifier text NOT NULL UNIQUE,
  name text NOT NULL,
  description text,
  location text,
  created_by uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.associations ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Allow all access to associations" ON public.associations FOR ALL USING (true) WITH CHECK (true);

-- Add updated_at trigger
CREATE TRIGGER update_associations_updated_at
  BEFORE UPDATE ON public.associations
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Add association_id to all relevant tables (nullable for backward compat)
ALTER TABLE public.members ADD COLUMN association_id uuid REFERENCES public.associations(id) ON DELETE CASCADE;
ALTER TABLE public.bank_accounts ADD COLUMN association_id uuid REFERENCES public.associations(id) ON DELETE CASCADE;
ALTER TABLE public.bank_transactions ADD COLUMN association_id uuid REFERENCES public.associations(id) ON DELETE CASCADE;
ALTER TABLE public.caisse_accounts ADD COLUMN association_id uuid REFERENCES public.associations(id) ON DELETE CASCADE;
ALTER TABLE public.caisse_transactions ADD COLUMN association_id uuid REFERENCES public.associations(id) ON DELETE CASCADE;
ALTER TABLE public.loans ADD COLUMN association_id uuid REFERENCES public.associations(id) ON DELETE CASCADE;
ALTER TABLE public.seances ADD COLUMN association_id uuid REFERENCES public.associations(id) ON DELETE CASCADE;
ALTER TABLE public.tontines ADD COLUMN association_id uuid REFERENCES public.associations(id) ON DELETE CASCADE;
ALTER TABLE public.documents ADD COLUMN association_id uuid REFERENCES public.associations(id) ON DELETE CASCADE;
ALTER TABLE public.nouvelles_famille ADD COLUMN association_id uuid REFERENCES public.associations(id) ON DELETE CASCADE;
ALTER TABLE public.recent_transactions ADD COLUMN association_id uuid REFERENCES public.associations(id) ON DELETE CASCADE;
ALTER TABLE public.app_settings ADD COLUMN association_id uuid REFERENCES public.associations(id) ON DELETE CASCADE;
