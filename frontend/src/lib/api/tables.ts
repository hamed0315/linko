
import { apiFetch } from "./client";

export interface Table {
  id: string;
  tenant_id: string;
  branch_id: string;
  number: string;
  capacity: number;
  qr_token: string;
  location: string;
  active: boolean;
  created_at: string;
  updated_at: string;
}

export interface CreateTableInput {
  branch_id: string;
  number: string;
  capacity?: number;
  location?: string;
}

export interface UpdateTableInput {
  number?: string;
  capacity?: number;
  location?: string;
  active?: boolean;
}

export async function listTables(branchId?: string): Promise<Table[]> {
  const q = branchId ? `?branch_id=${branchId}` : "";
  return apiFetch<Table[]>(`/tables${q}`);
}

export async function createTable(input: CreateTableInput): Promise<Table> {
  return apiFetch<Table>("/tables", {
    method: "POST",
    body: input,
  });
}

export async function updateTable(id: string, input: UpdateTableInput): Promise<Table> {
  return apiFetch<Table>(`/tables/${id}`, {
    method: "PATCH",
    body: input,
  });
}

export async function deleteTable(id: string): Promise<void> {
  return apiFetch<void>(`/tables/${id}`, { method: "DELETE" });
}
