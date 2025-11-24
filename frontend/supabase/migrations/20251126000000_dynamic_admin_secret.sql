-- Create app_settings table for dynamic configuration
CREATE TABLE IF NOT EXISTS app_settings (
  key text PRIMARY KEY,
  value text NOT NULL,
  description text,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_by uuid references profiles(id) on delete set null
);

-- Enable RLS
ALTER TABLE app_settings ENABLE ROW LEVEL SECURITY;

-- Only admins can view settings
CREATE POLICY "Admins can view app settings."
  ON app_settings FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- Only admins can update settings
CREATE POLICY "Admins can update app settings."
  ON app_settings FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- Only admins can insert settings
CREATE POLICY "Admins can insert app settings."
  ON app_settings FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- Insert default admin_secret
INSERT INTO app_settings (key, value, description)
VALUES (
  'admin_secret',
  'blog_admin_2024',
  'Secret key for admin registration'
)
ON CONFLICT (key) DO NOTHING;

-- Update handle_new_user function to use dynamic secret
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
DECLARE
  is_first_user boolean;
  new_role user_role;
  stored_secret text;
BEGIN
  -- Check if this is the first user
  SELECT NOT EXISTS (SELECT 1 FROM public.profiles) INTO is_first_user;
  
  -- Get the current admin secret from app_settings
  SELECT value INTO stored_secret 
  FROM app_settings 
  WHERE key = 'admin_secret';
  
  -- Determine role
  IF is_first_user THEN
    new_role := 'admin';
  ELSIF new.raw_user_meta_data->>'admin_secret' = stored_secret THEN
    new_role := 'admin';
  ELSE
    new_role := 'author';
  END IF;

  INSERT INTO public.profiles (id, full_name, username, avatar_url, role)
  VALUES (
    new.id,
    new.raw_user_meta_data->>'full_name',
    new.raw_user_meta_data->>'username',
    new.raw_user_meta_data->>'avatar_url',
    new_role
  );
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to update updated_at timestamp
CREATE TRIGGER update_app_settings_updated_at 
  BEFORE UPDATE ON app_settings
  FOR EACH ROW 
  EXECUTE PROCEDURE update_updated_at_column();
