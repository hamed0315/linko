
CREATE TABLE tables (
	id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
	tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
	branch_id UUID NOT NULL REFERENCES branches(id) ON DELETE CASCADE,
	number TEXT NOT NULL,
	capacity INT NOT NULL DEFAULT 4,
	qr_token TEXT NOT NULL UNIQUE,
	location TEXT,
	active BOOLEAN NOT NULL DEFAULT true,
	created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
	updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_tables_tenant_branch ON tables(tenant_id, branch_id);
CREATE UNIQUE INDEX idx_tables_branch_number ON tables(branch_id, number) WHERE active = true;

CREATE TABLE table_sessions (
	id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
	tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
	table_id UUID NOT NULL REFERENCES tables(id) ON DELETE CASCADE,
	status TEXT NOT NULL DEFAULT 'open',
	opened_at TIMESTAMPTZ NOT NULL DEFAULT now(),
	closed_at TIMESTAMPTZ,
	created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
	updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_table_sessions_tenant ON table_sessions(tenant_id);
CREATE INDEX idx_table_sessions_table ON table_sessions(table_id);
CREATE UNIQUE INDEX idx_table_sessions_active ON table_sessions(table_id) WHERE status = 'open';

ALTER TABLE tables ENABLE ROW LEVEL SECURITY;
ALTER TABLE tables FORCE ROW LEVEL SECURITY;
ALTER TABLE table_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE table_sessions FORCE ROW LEVEL SECURITY;

CREATE POLICY tables_isolation ON tables
  USING (
    current_setting('app.bypass_rls', true) = 'true'
    OR tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid
  )
  WITH CHECK (
    current_setting('app.bypass_rls', true) = 'true'
    OR tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid
  );

CREATE POLICY table_sessions_isolation ON table_sessions
  USING (
    current_setting('app.bypass_rls', true) = 'true'
    OR tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid
  )
  WITH CHECK (
    current_setting('app.bypass_rls', true) = 'true'
    OR tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid
  );

GRANT SELECT, INSERT, UPDATE, DELETE ON tables, table_sessions TO rsaas_app;
GRANT REFERENCES ON tables TO rsaas_app;
GRANT REFERENCES ON table_sessions TO rsaas_app;
