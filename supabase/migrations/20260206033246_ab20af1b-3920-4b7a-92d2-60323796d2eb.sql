-- Ajouter la colonne solde_secours aux membres pour la caisse individuelle
ALTER TABLE public.members ADD COLUMN IF NOT EXISTS solde_secours numeric NOT NULL DEFAULT 0;

-- Ajouter la colonne total_sanctions aux membres
ALTER TABLE public.members ADD COLUMN IF NOT EXISTS total_sanctions numeric NOT NULL DEFAULT 0;

-- Modifier la table caisse_transactions pour associer à un membre (déjà fait via member_id)
-- Aucune modification nécessaire car member_id existe déjà

-- Ajouter un champ PV (procès verbal) à la table seances
ALTER TABLE public.seances ADD COLUMN IF NOT EXISTS pv_content text;

-- Créer une table pour les emprunts individuels des membres (déjà créée via loans)
-- Vérifier que la structure est correcte