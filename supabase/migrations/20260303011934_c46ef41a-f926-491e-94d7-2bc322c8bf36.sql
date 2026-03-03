
-- Drop the unique constraint on app_settings.key to allow same key for different associations
ALTER TABLE public.app_settings DROP CONSTRAINT IF EXISTS app_settings_key_key;

-- Add a unique constraint on (key, association_id) instead
ALTER TABLE public.app_settings ADD CONSTRAINT app_settings_key_association_unique UNIQUE (key, association_id);
