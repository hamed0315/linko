
CREATE TABLE kitchen_stations (
	id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
	tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
	branch_id UUID REFERENCES branches(id) ON DELETE CASCADE,
	name TEXT NOT NULL,
	code TEXT NOT NULL,
	sort_order INT NOT NULL DEFAULT 0,
	active BOOLEAN NOT NULL DEFAULT true,
	created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
	updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_stations_tenant ON kitchen_stations(tenant_id, sort_order);
CREATE UNIQUE INDEX idx_stations_tenant_code ON kitchen_stations(tenant_id, code) WHERE active = true;

CREATE TABLE item_stations (
	id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
	tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
	item_id UUID NOT NULL REFERENCES items(id) ON DELETE CASCADE,
	station_id UUID NOT NULL REFERENCES kitchen_stations(id) ON DELETE CASCADE,
	created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX idx_item_stations_pair ON item_stations(item_id, station_id);
CREATE INDEX idx_item_stations_tenant ON item_stations(tenant_id);

CREATE TABLE kitchen_tickets (
	id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
	tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
	branch_id UUID REFERENCES branches(id) ON DELETE SET NULL,
	order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
	session_id UUID NOT NULL REFERENCES table_sessions(id) ON DELETE CASCADE,
	station_id UUID NOT NULL REFERENCES kitchen_stations(id) ON DELETE CASCADE,
	table_number TEXT,
	status TEXT NOT NULL DEFAULT 'queued',
	priority INT NOT NULL DEFAULT 0,
	notes TEXT,
	queued_at TIMESTAMPTZ NOT NULL DEFAULT now(),
	started_at TIMESTAMPTZ,
	ready_at TIMESTAMPTZ,
	served_at TIMESTAMPTZ,
	created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
	updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_tickets_tenant_status ON kitchen_tickets(tenant_id, status, queued_at);
CREATE INDEX idx_tickets_station ON kitchen_tickets(station_id, status, queued_at);
CREATE INDEX idx_tickets_order ON kitchen_tickets(order_id);
CREATE INDEX idx_tickets_session ON kitchen_tickets(session_id);

CREATE TABLE kitchen_ticket_items (
	id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
	tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
	ticket_id UUID NOT NULL REFERENCES kitchen_tickets(id) ON DELETE CASCADE,
	order_item_id UUID NOT NULL REFERENCES order_items(id) ON DELETE CASCADE,
	item_name TEXT NOT NULL,
	quantity INT NOT NULL DEFAULT 1,
	modifiers JSONB NOT NULL DEFAULT '[]'::jsonb,
	notes TEXT,
	status TEXT NOT NULL DEFAULT 'pending',
	created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
	updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_ticket_items_ticket ON kitchen_ticket_items(ticket_id);
CREATE INDEX idx_ticket_items_order_item ON kitchen_ticket_items(order_item_id);

ALTER TABLE kitchen_stations ENABLE ROW LEVEL SECURITY;
ALTER TABLE kitchen_stations FORCE ROW LEVEL SECURITY;
ALTER TABLE item_stations ENABLE ROW LEVEL SECURITY;
ALTER TABLE item_stations FORCE ROW LEVEL SECURITY;
ALTER TABLE kitchen_tickets ENABLE ROW LEVEL SECURITY;
ALTER TABLE kitchen_tickets FORCE ROW LEVEL SECURITY;
ALTER TABLE kitchen_ticket_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE kitchen_ticket_items FORCE ROW LEVEL SECURITY;

CREATE POLICY kitchen_stations_isolation ON kitchen_stations
  USING (current_setting('app.bypass_rls', true) = 'true'
    OR tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid)
  WITH CHECK (current_setting('app.bypass_rls', true) = 'true'
    OR tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid);

CREATE POLICY item_stations_isolation ON item_stations
  USING (current_setting('app.bypass_rls', true) = 'true'
    OR tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid)
  WITH CHECK (current_setting('app.bypass_rls', true) = 'true'
    OR tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid);

CREATE POLICY kitchen_tickets_isolation ON kitchen_tickets
  USING (current_setting('app.bypass_rls', true) = 'true'
    OR tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid)
  WITH CHECK (current_setting('app.bypass_rls', true) = 'true'
    OR tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid);

CREATE POLICY kitchen_ticket_items_isolation ON kitchen_ticket_items
  USING (current_setting('app.bypass_rls', true) = 'true'
    OR tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid)
  WITH CHECK (current_setting('app.bypass_rls', true) = 'true'
    OR tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid);

GRANT SELECT, INSERT, UPDATE, DELETE ON kitchen_stations, item_stations, kitchen_tickets, kitchen_ticket_items TO rsaas_app;
GRANT REFERENCES ON kitchen_stations, kitchen_tickets TO rsaas_app;
