
-- Fix unique constraints for multi-tenancy
ALTER TABLE public.bank_accounts DROP CONSTRAINT IF EXISTS bank_accounts_type_key;
ALTER TABLE public.bank_accounts ADD CONSTRAINT bank_accounts_type_association_unique UNIQUE (type, association_id);

-- Check and fix caisse_accounts too
ALTER TABLE public.caisse_accounts DROP CONSTRAINT IF EXISTS caisse_accounts_type_key;
ALTER TABLE public.caisse_accounts ADD CONSTRAINT caisse_accounts_type_association_unique UNIQUE (type, association_id);
