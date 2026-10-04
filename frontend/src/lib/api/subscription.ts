
import { apiFetch } from "./client";

export interface Plan {
  id: string;
  name: string;
  slug: string;
  description: string;
  price: number;
  vat_rate_bps: number;
  months: number;
  max_tables: number;
  max_items: number;
  max_branches: number;
  features: string[];
  sort_order: number;
  active: boolean;
}

export interface Subscription {
  id: string;
  tenant_id: string;
  plan_id: string;
  plan_name: string;
  plan_price: number;
  months: number;
  started_at: string;
  expires_at: string;
  status: string;
}

export interface SubscriptionStatus {
  active: boolean;
  subscription?: Subscription;
  days_left: number;
  plan?: Plan;
}

export interface ManualPayment {
  id: string;
  tenant_id: string;
  plan_id: string;
  plan_name: string;
  months: number;
  amount: number;
  vat_amount: number;
  total_amount: number;
  tracking_code: string;
  card_number: string;
  receipt_url: string;
  note: string;
  status: "pending" | "approved" | "rejected";
  approved_at: string | null;
  rejection_reason: string;
  created_at: string;
}

export interface PaymentInfo {
  card_number: string;
  card_holder: string;
  bank_name: string;
  tracking_code: string;
}

export interface SubmitPaymentInput {
  plan_id: string;
  tracking_code: string;
  receipt_url: string;
  note?: string;
}

export async function listPlans(): Promise<Plan[]> {
  return apiFetch<Plan[]>("/subscription/plans");
}

export async function getStatus(): Promise<SubscriptionStatus> {
  return apiFetch<SubscriptionStatus>("/subscription/status");
}

export async function getPaymentInfo(): Promise<PaymentInfo> {
  return apiFetch<PaymentInfo>("/subscription/payment-info");
}

export async function submitPayment(input: SubmitPaymentInput): Promise<ManualPayment> {
  return apiFetch<ManualPayment>("/subscription/submit", {
    method: "POST",
    body: input,
  });
}

export async function listMyPayments(): Promise<ManualPayment[]> {
  return apiFetch<ManualPayment[]>("/subscription/payments");
}

export async function listPendingPayments(): Promise<ManualPayment[]> {
  return apiFetch<ManualPayment[]>("/admin/subscription/payments");
}

export async function approvePayment(id: string): Promise<Subscription> {
  return apiFetch<Subscription>(`/admin/subscription/payments/${id}/approve`, {
    method: "PATCH",
  });
}

export async function rejectPayment(id: string, reason: string): Promise<void> {
  return apiFetch<void>(`/admin/subscription/payments/${id}/reject`, {
    method: "PATCH",
    body: { reason },
  });
}
