
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";
CREATE EXTENSION IF NOT EXISTS "citext";

CREATE TABLE tenants (
	id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
	name TEXT NOT NULL,
	slug CITEXT NOT NULL UNIQUE,
	type TEXT NOT NULL DEFAULT 'cafe',
	plan TEXT NOT NULL DEFAULT 'basic',
	status TEXT NOT NULL DEFAULT 'active',
	owner_email CITEXT NOT NULL,
	created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
	updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_tenants_status ON tenants(status);

CREATE TABLE branches (
	id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
	tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
	name TEXT NOT NULL,
	address TEXT,
	phone TEXT,
	timezone TEXT NOT NULL DEFAULT 'Asia/Tehran',
	is_default BOOLEAN NOT NULL DEFAULT false,
	created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
	updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_branches_tenant ON branches(tenant_id);

CREATE TABLE users (
	id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
	tenant_id UUID REFERENCES tenants(id) ON DELETE CASCADE,
	branch_id UUID REFERENCES branches(id) ON DELETE SET NULL,
	email CITEXT NOT NULL,
	password_hash TEXT NOT NULL,
	name TEXT NOT NULL,
	role TEXT NOT NULL DEFAULT 'staff',
	status TEXT NOT NULL DEFAULT 'active',
	is_super_admin BOOLEAN NOT NULL DEFAULT false,
	last_login_at TIMESTAMPTZ,
	created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
	updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX idx_users_email_tenant ON users(tenant_id, email) WHERE tenant_id IS NOT NULL;
CREATE UNIQUE INDEX idx_users_email_super ON users(email) WHERE tenant_id IS NULL;
CREATE INDEX idx_users_tenant ON users(tenant_id);

CREATE TABLE staff_identities (
	id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
	phone TEXT UNIQUE,
	name TEXT,
	created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE customers (
	id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
	phone TEXT UNIQUE,
	google_id TEXT UNIQUE,
	telegram_id TEXT UNIQUE,
	name TEXT,
	created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE sessions (
	id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
	user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
	tenant_id UUID REFERENCES tenants(id) ON DELETE CASCADE,
	refresh_token_hash TEXT NOT NULL UNIQUE,
	user_agent TEXT,
	ip INET,
	expires_at TIMESTAMPTZ NOT NULL,
	revoked_at TIMESTAMPTZ,
	created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_sessions_user ON sessions(user_id);
CREATE INDEX idx_sessions_expires ON sessions(expires_at);
