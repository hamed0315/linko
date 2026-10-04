
export interface ApiError {
  error: string;
  message?: string;
  code?: string;
}

export interface User {
  id: string;
  tenant_id: string | null;
  branch_id: string | null;
  email: string;
  name: string;
  role: string;
  status: string;
  is_super_admin: boolean;
  last_login_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface TokenPair {
  access_token: string;
  refresh_token: string;
  expires_in: number;
  token_type: string;
}

export interface AuthResponse {
  user: User;
  tokens: TokenPair;
}

export interface LoginInput {
  email: string;
  password: string;
}

export interface RegisterInput {
  email: string;
  password: string;
  name: string;
}

export interface Tenant {
  id: string;
  name: string;
  slug: string;
  type: string;
  plan: string;
  status: string;
  owner_email: string;
  created_at: string;
  updated_at: string;
}

export interface CreateTenantInput {
  name: string;
  slug: string;
  type?: string;
  owner_email: string;
  branch_name?: string;
}

export interface Branch {
  id: string;
  tenant_id: string;
  name: string;
  address: string;
  phone: string;
  timezone: string;
  is_default: boolean;
  created_at: string;
  updated_at: string;
}
