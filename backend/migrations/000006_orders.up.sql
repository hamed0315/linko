
CREATE TABLE orders (
	id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
	tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
	session_id UUID NOT NULL REFERENCES table_sessions(id) ON DELETE CASCADE,
	order_number INT NOT NULL,
	status TEXT NOT NULL DEFAULT 'pending',
	subtotal BIGINT NOT NULL DEFAULT 0,
	total BIGINT NOT NULL DEFAULT 0,
	customer_id UUID REFERENCES customers(id) ON DELETE SET NULL,
	notes TEXT,
	placed_at TIMESTAMPTZ NOT NULL DEFAULT now(),
	confirmed_at TIMESTAMPTZ,
	served_at TIMESTAMPTZ,
	cancelled_at TIMESTAMPTZ,
	created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
	updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_orders_tenant ON orders(tenant_id, placed_at DESC);
CREATE INDEX idx_orders_session ON orders(session_id);
CREATE INDEX idx_orders_status ON orders(tenant_id, status) WHERE status != 'served' AND status != 'cancelled';

CREATE TABLE order_items (
	id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
	tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
	order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
	item_id UUID NOT NULL REFERENCES items(id) ON DELETE RESTRICT,
	item_name TEXT NOT NULL,
	quantity INT NOT NULL DEFAULT 1,
	unit_price BIGINT NOT NULL,
	modifiers JSONB NOT NULL DEFAULT '[]'::jsonb,
	modifiers_price BIGINT NOT NULL DEFAULT 0,
	line_total BIGINT NOT NULL,
	status TEXT NOT NULL DEFAULT 'pending',
	notes TEXT,
	created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
	updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_order_items_order ON order_items(order_id);
CREATE INDEX idx_order_items_tenant ON order_items(tenant_id);

CREATE TABLE order_counters (
	tenant_id UUID PRIMARY KEY REFERENCES tenants(id) ON DELETE CASCADE,
	next_number INT NOT NULL DEFAULT 1
);

ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders FORCE ROW LEVEL SECURITY;
ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_items FORCE ROW LEVEL SECURITY;
ALTER TABLE order_counters ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_counters FORCE ROW LEVEL SECURITY;

CREATE POLICY orders_isolation ON orders
  USING (
    current_setting('app.bypass_rls', true) = 'true'
    OR tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid
  )
  WITH CHECK (
    current_setting('app.bypass_rls', true) = 'true'
    OR tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid
  );

CREATE POLICY order_items_isolation ON order_items
  USING (
    current_setting('app.bypass_rls', true) = 'true'
    OR tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid
  )
  WITH CHECK (
    current_setting('app.bypass_rls', true) = 'true'
    OR tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid
  );

CREATE POLICY order_counters_isolation ON order_counters
  USING (current_setting('app.bypass_rls', true) = 'true'
    OR tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid)
  WITH CHECK (current_setting('app.bypass_rls', true) = 'true'
    OR tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid);

GRANT SELECT, INSERT, UPDATE, DELETE ON orders, order_items, order_counters TO rsaas_app;
GRANT REFERENCES ON orders TO rsaas_app;
