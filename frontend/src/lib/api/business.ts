
import { apiFetch } from "./client";

export interface BusinessType {
  id: string;
  slug: string;
  name: string;
  icon: string;
  description: string;
  enabled: boolean;
  sort_order: number;
}

export interface Business {
  id: string;
  owner_user_id: string;
  business_type_id: string;
  type_slug: string;
  type_name: string;
  type_icon: string;
  name: string;
  slug: string;
  status: string;
  plan: string;
  owner_email: string;
  created_at: string;
  updated_at: string;
}

export interface CreateBusinessInput {
  business_type_id: string;
  name: string;
  slug: string;
}

export async function listBusinessTypes(): Promise<BusinessType[]> {
  return apiFetch<BusinessType[]>("/public/business/types", { skipAuth: true });
}

export async function listMyBusinesses(): Promise<Business[]> {
  return apiFetch<Business[]>("/business");
}

export async function getBusiness(id: string): Promise<Business> {
  return apiFetch<Business>(`/business/${id}`);
}

export async function createBusiness(input: CreateBusinessInput): Promise<Business> {
  return apiFetch<Business>("/business", {
    method: "POST",
    body: input,
  });
}

export async function deleteBusiness(id: string): Promise<void> {
  return apiFetch<void>(`/business/${id}`, { method: "DELETE" });
}
