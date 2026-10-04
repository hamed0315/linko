
CREATE TABLE subscription_plans (
	id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
	name TEXT NOT NULL UNIQUE,
	slug TEXT NOT NULL UNIQUE,
	description TEXT,
	price BIGINT NOT NULL,
	vat_rate_bps INT NOT NULL DEFAULT 900,
	months INT NOT NULL DEFAULT 1,
	max_tables INT NOT NULL DEFAULT 10,
	max_items INT NOT NULL DEFAULT 100,
	max_branches INT NOT NULL DEFAULT 1,
	features JSONB NOT NULL DEFAULT '[]'::jsonb,
	sort_order INT NOT NULL DEFAULT 0,
	active BOOLEAN NOT NULL DEFAULT true,
	created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
	updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE tenant_subscriptions (
	id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
	tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
	plan_id UUID NOT NULL REFERENCES subscription_plans(id) ON DELETE RESTRICT,
	plan_name TEXT NOT NULL,
	plan_price BIGINT NOT NULL,
	months INT NOT NULL,
	started_at TIMESTAMPTZ NOT NULL DEFAULT now(),
	expires_at TIMESTAMPTZ NOT NULL,
	status TEXT NOT NULL DEFAULT 'active',
	cancelled_at TIMESTAMPTZ,
	created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
	updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_subscriptions_tenant ON tenant_subscriptions(tenant_id, expires_at DESC);
CREATE INDEX idx_subscriptions_status ON tenant_subscriptions(status, expires_at);

CREATE TABLE manual_payments (
	id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
	tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
	plan_id UUID NOT NULL REFERENCES subscription_plans(id) ON DELETE RESTRICT,
	plan_name TEXT NOT NULL,
	months INT NOT NULL,
	amount BIGINT NOT NULL,
	vat_amount BIGINT NOT NULL,
	total_amount BIGINT NOT NULL,
	tracking_code TEXT UNIQUE,
	card_number TEXT,
	receipt_url TEXT,
	note TEXT,
	status TEXT NOT NULL DEFAULT 'pending',
	approved_by UUID REFERENCES users(id) ON DELETE SET NULL,
	approved_at TIMESTAMPTZ,
	rejection_reason TEXT,
	subscription_id UUID REFERENCES tenant_subscriptions(id) ON DELETE SET NULL,
	created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
	updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_manual_payments_tenant ON manual_payments(tenant_id, created_at DESC);
CREATE INDEX idx_manual_payments_status ON manual_payments(status, created_at);
CREATE INDEX idx_manual_payments_tracking ON manual_payments(tracking_code);

ALTER TABLE subscription_plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE tenant_subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE manual_payments ENABLE ROW LEVEL SECURITY;

ALTER TABLE subscription_plans FORCE ROW LEVEL SECURITY;
ALTER TABLE tenant_subscriptions FORCE ROW LEVEL SECURITY;
ALTER TABLE manual_payments FORCE ROW LEVEL SECURITY;

CREATE POLICY plans_read_all ON subscription_plans
  FOR SELECT
  USING (true);

CREATE POLICY plans_admin_all ON subscription_plans
  FOR ALL
  USING (current_setting('app.bypass_rls', true) = 'true')
  WITH CHECK (current_setting('app.bypass_rls', true) = 'true');

CREATE POLICY subscriptions_isolation ON tenant_subscriptions
  USING (current_setting('app.bypass_rls', true) = 'true'
    OR tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid)
  WITH CHECK (current_setting('app.bypass_rls', true) = 'true'
    OR tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid);

CREATE POLICY payments_isolation ON manual_payments
  USING (current_setting('app.bypass_rls', true) = 'true'
    OR tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid)
  WITH CHECK (current_setting('app.bypass_rls', true) = 'true'
    OR tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid);

GRANT SELECT ON subscription_plans TO rsaas_app;
GRANT SELECT, INSERT, UPDATE, DELETE ON tenant_subscriptions TO rsaas_app;
GRANT SELECT, INSERT, UPDATE, DELETE ON manual_payments TO rsaas_app;
GRANT REFERENCES ON subscription_plans TO rsaas_app;
