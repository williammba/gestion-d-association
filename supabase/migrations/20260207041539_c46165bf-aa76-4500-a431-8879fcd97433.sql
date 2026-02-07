
-- Create app_settings table for storing configurable settings like admin PIN
CREATE TABLE public.app_settings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  key text NOT NULL UNIQUE,
  value text NOT NULL,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.app_settings ENABLE ROW LEVEL SECURITY;

-- Allow all access (permissive as per user request)
CREATE POLICY "Allow all access to app_settings"
ON public.app_settings
FOR ALL
USING (true)
WITH CHECK (true);

-- Insert default admin PIN
INSERT INTO public.app_settings (key, value) VALUES ('admin_pin', '1234');

-- Add trigger for updated_at
CREATE TRIGGER update_app_settings_updated_at
BEFORE UPDATE ON public.app_settings
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();
