
CREATE TABLE IF NOT EXISTS business_types (
	id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
	slug TEXT NOT NULL UNIQUE,
	name TEXT NOT NULL,
	icon TEXT NOT NULL DEFAULT '🏪',
	description TEXT,
	enabled BOOLEAN NOT NULL DEFAULT true,
	sort_order INT NOT NULL DEFAULT 0,
	created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

INSERT INTO business_types (slug, name, icon, description, sort_order) VALUES
  ('cafe',       'کافه',        '☕', 'کافه، قهوه‌فروشی', 1),
  ('restaurant', 'رستوران',     '🍽️', 'رستوران، غذاخوری', 2),
  ('fastfood',   'فست‌فود',     '🍔', 'فست‌فود، برگر، ساندویچ', 3),
  ('salon',      'سالن زیبایی', '💇', 'سالن زیبایی، آرایشگاه', 90),
  ('clinic',     'مطب',         '🏥', 'مطب، کلینیک', 91),
  ('clothing',   'لباس‌فروشی',  '👕', 'پوشاک، بوتیک', 92)
ON CONFLICT (slug) DO NOTHING;

UPDATE business_types SET enabled = false WHERE slug IN ('salon', 'clinic', 'clothing');

ALTER TABLE tenants ADD COLUMN IF NOT EXISTS owner_user_id UUID REFERENCES users(id) ON DELETE SET NULL;
ALTER TABLE tenants ADD COLUMN IF NOT EXISTS business_type_id UUID REFERENCES business_types(id) ON DELETE RESTRICT;
ALTER TABLE tenants ADD COLUMN IF NOT EXISTS trial_ends_at TIMESTAMPTZ;
ALTER TABLE tenants ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMPTZ;

ALTER TABLE tenants ALTER COLUMN status SET DEFAULT 'pending_payment';

UPDATE tenants 
SET business_type_id = (SELECT id FROM business_types WHERE slug = 'cafe') 
WHERE business_type_id IS NULL;

CREATE INDEX IF NOT EXISTS idx_tenants_owner ON tenants(owner_user_id);
CREATE INDEX IF NOT EXISTS idx_tenants_type ON tenants(business_type_id);

DROP INDEX IF EXISTS idx_tenants_owner_slug;
CREATE UNIQUE INDEX idx_tenants_owner_slug ON tenants(owner_user_id, slug) WHERE deleted_at IS NULL AND owner_user_id IS NOT NULL;

ALTER TABLE business_types ENABLE ROW LEVEL SECURITY;
ALTER TABLE business_types FORCE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS business_types_read ON business_types;
DROP POLICY IF EXISTS business_types_admin ON business_types;

CREATE POLICY business_types_read ON business_types
  FOR SELECT
  USING (true);

CREATE POLICY business_types_admin ON business_types
  FOR ALL
  USING (current_setting('app.bypass_rls', true) = 'true')
  WITH CHECK (current_setting('app.bypass_rls', true) = 'true');

GRANT SELECT ON business_types TO rsaas_app;
GRANT REFERENCES ON business_types TO rsaas_app;
