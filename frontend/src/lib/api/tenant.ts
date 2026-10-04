
import { apiFetch } from "./client";
import type { Branch, CreateTenantInput, Tenant } from "./types";

export interface UpdateBranchInput {
  name?: string;
  address?: string;
  phone?: string;
}

export async function createTenant(input: CreateTenantInput): Promise<Tenant> {
  return apiFetch<Tenant>("/tenants", {
    method: "POST",
    body: input,
    skipAuth: true,
  });
}

export async function getTenant(id: string): Promise<Tenant> {
  return apiFetch<Tenant>(`/tenants/${id}`);
}

export async function listBranches(tenantId: string): Promise<Branch[]> {
  return apiFetch<Branch[]>(`/tenants/${tenantId}/branches`);
}

export async function updateBranch(
  tenantId: string,
  branchId: string,
  input: UpdateBranchInput
): Promise<Branch> {
  return apiFetch<Branch>(`/tenants/${tenantId}/branches/${branchId}`, {
    method: "PATCH",
    body: input,
  });
}
