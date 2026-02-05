-- Enum for member roles
CREATE TYPE public.member_role AS ENUM (
  'president', 
  'vice-president', 
  'secretaire', 
  'secretaire-adjoint', 
  'commissaire', 
  'commissaire-adjoint',
  'tresorier',
  'senseur',
  'vice-senseur',
  'membre'
);

-- Enum for event types
CREATE TYPE public.event_type AS ENUM ('naissance', 'mariage', 'deces', 'promotion', 'autre');

-- Enum for bank types
CREATE TYPE public.bank_type AS ENUM ('scolaire', 'annuelle');

-- Enum for transaction types
CREATE TYPE public.transaction_type AS ENUM ('depot', 'retrait', 'achat', 'emprunt', 'remboursement');

-- Enum for caisse types
CREATE TYPE public.caisse_type AS ENUM ('secours', 'sanctions');

-- Enum for seance status
CREATE TYPE public.seance_status AS ENUM ('planifiee', 'terminee', 'annulee');

-- Enum for presence status
CREATE TYPE public.presence_status AS ENUM ('present', 'absent', 'excuse');

-- Enum for document types
CREATE TYPE public.document_type AS ENUM ('statuts', 'reglement', 'liste_membres', 'pv_reunion');

-- Members table
CREATE TABLE public.members (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  first_name TEXT NOT NULL,
  last_name TEXT NOT NULL,
  phone TEXT NOT NULL UNIQUE,
  email TEXT,
  date_naissance DATE,
  date_adhesion DATE NOT NULL DEFAULT CURRENT_DATE,
  role member_role NOT NULL DEFAULT 'membre',
  position_tontine_hebdo INTEGER,
  is_active BOOLEAN NOT NULL DEFAULT true,
  pin TEXT NOT NULL,
  solde_scolaire NUMERIC(12,2) NOT NULL DEFAULT 0,
  solde_annuelle NUMERIC(12,2) NOT NULL DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Bank accounts table
CREATE TABLE public.bank_accounts (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  type bank_type NOT NULL UNIQUE,
  solde_total NUMERIC(12,2) NOT NULL DEFAULT 0,
  taux_interet NUMERIC(4,2) NOT NULL DEFAULT 0,
  conditions_retrait TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Bank transactions table
CREATE TABLE public.bank_transactions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  member_id UUID REFERENCES public.members(id) ON DELETE CASCADE NOT NULL,
  type transaction_type NOT NULL,
  montant NUMERIC(12,2) NOT NULL,
  bank_type bank_type NOT NULL,
  date DATE NOT NULL DEFAULT CURRENT_DATE,
  description TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Loans/Emprunts table
CREATE TABLE public.loans (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  member_id UUID REFERENCES public.members(id) ON DELETE CASCADE NOT NULL,
  bank_type bank_type NOT NULL,
  montant_emprunte NUMERIC(12,2) NOT NULL,
  taux_interet NUMERIC(5,2) NOT NULL,
  montant_a_rembourser NUMERIC(12,2) NOT NULL,
  date_emprunt DATE NOT NULL DEFAULT CURRENT_DATE,
  date_remboursement DATE NOT NULL,
  is_rembourse BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Caisse accounts table
CREATE TABLE public.caisse_accounts (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  type caisse_type NOT NULL UNIQUE,
  solde_total NUMERIC(12,2) NOT NULL DEFAULT 0,
  description TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Caisse transactions table
CREATE TABLE public.caisse_transactions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  member_id UUID REFERENCES public.members(id) ON DELETE CASCADE,
  type TEXT NOT NULL CHECK (type IN ('entree', 'sortie')),
  montant NUMERIC(12,2) NOT NULL,
  caisse_type caisse_type NOT NULL,
  date DATE NOT NULL DEFAULT CURRENT_DATE,
  description TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Tontines table
CREATE TABLE public.tontines (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  type TEXT NOT NULL CHECK (type IN ('hebdomadaire', 'presence')),
  name TEXT NOT NULL,
  montant_cotisation NUMERIC(12,2) NOT NULL,
  cycle_actuel INTEGER NOT NULL DEFAULT 1,
  total_cycles INTEGER NOT NULL,
  prochain_beneficiaire_id UUID REFERENCES public.members(id),
  total_collecte NUMERIC(12,2) NOT NULL DEFAULT 0,
  date_debut DATE NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Tontine payments table
CREATE TABLE public.tontine_payments (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  tontine_id UUID REFERENCES public.tontines(id) ON DELETE CASCADE NOT NULL,
  member_id UUID REFERENCES public.members(id) ON DELETE CASCADE NOT NULL,
  montant NUMERIC(12,2) NOT NULL,
  semaine INTEGER NOT NULL,
  date DATE NOT NULL DEFAULT CURRENT_DATE,
  is_paid BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Seances table
CREATE TABLE public.seances (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  date DATE NOT NULL,
  heure TIME NOT NULL,
  lieu TEXT NOT NULL,
  president_seance_id UUID REFERENCES public.members(id),
  secretaire_seance_id UUID REFERENCES public.members(id),
  ordre_jour TEXT[] NOT NULL DEFAULT '{}',
  status seance_status NOT NULL DEFAULT 'planifiee',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Seance presences table
CREATE TABLE public.seance_presences (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  seance_id UUID REFERENCES public.seances(id) ON DELETE CASCADE NOT NULL,
  member_id UUID REFERENCES public.members(id) ON DELETE CASCADE NOT NULL,
  status presence_status NOT NULL DEFAULT 'absent',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(seance_id, member_id)
);

-- Nouvelles de famille table
CREATE TABLE public.nouvelles_famille (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  member_id UUID REFERENCES public.members(id) ON DELETE CASCADE NOT NULL,
  type event_type NOT NULL,
  titre TEXT NOT NULL,
  description TEXT NOT NULL,
  date DATE NOT NULL DEFAULT CURRENT_DATE,
  montant_solidarite NUMERIC(12,2),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Documents table
CREATE TABLE public.documents (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  type document_type NOT NULL,
  titre TEXT NOT NULL,
  description TEXT,
  file_url TEXT NOT NULL,
  file_name TEXT NOT NULL,
  uploaded_by UUID REFERENCES public.members(id),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Recent transactions view-like table for homepage
CREATE TABLE public.recent_transactions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  member_id UUID REFERENCES public.members(id) ON DELETE CASCADE NOT NULL,
  type TEXT NOT NULL,
  category TEXT NOT NULL,
  montant NUMERIC(12,2) NOT NULL,
  date DATE NOT NULL DEFAULT CURRENT_DATE,
  description TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on all tables
ALTER TABLE public.members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bank_accounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bank_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.loans ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.caisse_accounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.caisse_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tontines ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tontine_payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.seances ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.seance_presences ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.nouvelles_famille ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.recent_transactions ENABLE ROW LEVEL SECURITY;

-- Create permissive policies for all tables (as per user request: Always allow)
CREATE POLICY "Allow all access to members" ON public.members FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all access to bank_accounts" ON public.bank_accounts FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all access to bank_transactions" ON public.bank_transactions FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all access to loans" ON public.loans FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all access to caisse_accounts" ON public.caisse_accounts FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all access to caisse_transactions" ON public.caisse_transactions FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all access to tontines" ON public.tontines FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all access to tontine_payments" ON public.tontine_payments FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all access to seances" ON public.seances FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all access to seance_presences" ON public.seance_presences FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all access to nouvelles_famille" ON public.nouvelles_famille FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all access to documents" ON public.documents FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all access to recent_transactions" ON public.recent_transactions FOR ALL USING (true) WITH CHECK (true);

-- Insert default bank accounts
INSERT INTO public.bank_accounts (type, solde_total, taux_interet, conditions_retrait) VALUES
  ('scolaire', 875000, 5, 'Retrait autorisé uniquement en période de rentrée scolaire'),
  ('annuelle', 450000, 3, 'Retrait autorisé en fin d''année');

-- Insert default caisse accounts
INSERT INTO public.caisse_accounts (type, solde_total, description) VALUES
  ('secours', 250000, 'Caisse de secours pour les urgences'),
  ('sanctions', 75000, 'Caisse des sanctions et amendes');

-- Trigger for updated_at
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_members_updated_at BEFORE UPDATE ON public.members FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_bank_accounts_updated_at BEFORE UPDATE ON public.bank_accounts FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_caisse_accounts_updated_at BEFORE UPDATE ON public.caisse_accounts FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_tontines_updated_at BEFORE UPDATE ON public.tontines FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_seances_updated_at BEFORE UPDATE ON public.seances FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_documents_updated_at BEFORE UPDATE ON public.documents FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();