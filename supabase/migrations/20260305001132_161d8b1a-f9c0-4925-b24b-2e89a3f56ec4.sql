-- Add date_fin to tontines
ALTER TABLE public.tontines ADD COLUMN IF NOT EXISTS date_fin date;

-- Add date_reception to tontine_members (when they received the tontine)
ALTER TABLE public.tontine_members ADD COLUMN IF NOT EXISTS date_reception date;

-- Add phone and email to associations
ALTER TABLE public.associations ADD COLUMN IF NOT EXISTS phone text;
ALTER TABLE public.associations ADD COLUMN IF NOT EXISTS email text;

-- Create storage bucket for association logos
INSERT INTO storage.buckets (id, name, public)
VALUES ('association-logos', 'association-logos', true)
ON CONFLICT (id) DO NOTHING;

-- Allow public read access to logos
CREATE POLICY "Public read access for logos"
ON storage.objects FOR SELECT
USING (bucket_id = 'association-logos');

-- Allow authenticated insert/update/delete for logos
CREATE POLICY "Allow upload logos"
ON storage.objects FOR INSERT
WITH CHECK (bucket_id = 'association-logos');

CREATE POLICY "Allow update logos"
ON storage.objects FOR UPDATE
USING (bucket_id = 'association-logos');

CREATE POLICY "Allow delete logos"
ON storage.objects FOR DELETE
USING (bucket_id = 'association-logos');

-- Add prochain_beneficiaire_date to tontines
ALTER TABLE public.tontines ADD COLUMN IF NOT EXISTS prochain_beneficiaire_date date;