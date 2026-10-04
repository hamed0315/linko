ALTER TABLE tenants DROP COLUMN IF EXISTS deleted_at;
ALTER TABLE tenants DROP COLUMN IF EXISTS trial_ends_at;
ALTER TABLE tenants DROP COLUMN IF EXISTS status;
ALTER TABLE tenants DROP COLUMN IF EXISTS business_type_id;
ALTER TABLE tenants DROP COLUMN IF EXISTS owner_user_id;

DROP INDEX IF EXISTS idx_tenants_owner_slug;

DROP TABLE IF EXISTS business_types;
