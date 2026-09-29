
CREATE TABLE waiter_calls (
	id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
	tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
	branch_id UUID REFERENCES branches(id) ON DELETE SET NULL,
	table_id UUID NOT NULL REFERENCES tables(id) ON DELETE CASCADE,
	session_id UUID REFERENCES table_sessions(id) ON DELETE SET NULL,
	table_number TEXT NOT NULL,
	reason TEXT NOT NULL DEFAULT 'waiter',
	note TEXT,
	status TEXT NOT NULL DEFAULT 'pending',
	priority INT NOT NULL DEFAULT 0,
	created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
	acknowledged_at TIMESTAMPTZ,
	acknowledged_by UUID REFERENCES users(id) ON DELETE SET NULL,
	resolved_at TIMESTAMPTZ,
	resolved_by UUID REFERENCES users(id) ON DELETE SET NULL,
	updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_calls_tenant_status ON waiter_calls(tenant_id, status, created_at DESC);
CREATE INDEX idx_calls_table ON waiter_calls(table_id, status);
CREATE INDEX idx_calls_session ON waiter_calls(session_id);
CREATE INDEX idx_calls_branch ON waiter_calls(branch_id, status);

ALTER TABLE waiter_calls ENABLE ROW LEVEL SECURITY;
ALTER TABLE waiter_calls FORCE ROW LEVEL SECURITY;

CREATE POLICY waiter_calls_isolation ON waiter_calls
  USING (current_setting('app.bypass_rls', true) = 'true'
    OR tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid)
  WITH CHECK (current_setting('app.bypass_rls', true) = 'true'
    OR tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid);

GRANT SELECT, INSERT, UPDATE, DELETE ON waiter_calls TO rsaas_app;
