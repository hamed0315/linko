
import { apiFetch } from "./client";

export interface Category {
  id: string;
  tenant_id: string;
  parent_id: string | null;
  name: string;
  description: string;
  sort_order: number;
  active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Item {
  id: string;
  tenant_id: string;
  category_id: string;
  name: string;
  description: string;
  price: number;
  image_url: string;
  available: boolean;
  sort_order: number;
  calories: number | null;
  prep_minutes: number | null;
  tags: string[];
  created_at: string;
  updated_at: string;
}

export interface CreateCategoryInput {
  name: string;
  description?: string;
  sort_order?: number;
}

export interface UpdateCategoryInput {
  name?: string;
  description?: string;
  sort_order?: number;
  active?: boolean;
}

export interface CreateItemInput {
  category_id: string;
  name: string;
  description?: string;
  price: number;
  image_url?: string;
  sort_order?: number;
}

export interface UpdateItemInput {
  category_id?: string;
  name?: string;
  description?: string;
  price?: number;
  image_url?: string;
  available?: boolean;
  sort_order?: number;
}

export async function listCategories(): Promise<Category[]> {
  return apiFetch<Category[]>("/menu/categories");
}

export async function createCategory(input: CreateCategoryInput): Promise<Category> {
  return apiFetch<Category>("/menu/categories", {
    method: "POST",
    body: input,
  });
}

export async function updateCategory(id: string, input: UpdateCategoryInput): Promise<Category> {
  return apiFetch<Category>(`/menu/categories/${id}`, {
    method: "PATCH",
    body: input,
  });
}

export async function deleteCategory(id: string): Promise<void> {
  return apiFetch<void>(`/menu/categories/${id}`, { method: "DELETE" });
}

export async function listItems(categoryId?: string): Promise<Item[]> {
  const q = categoryId ? `?category_id=${categoryId}` : "";
  return apiFetch<Item[]>(`/menu/items${q}`);
}

export async function createItem(input: CreateItemInput): Promise<Item> {
  return apiFetch<Item>("/menu/items", {
    method: "POST",
    body: input,
  });
}

export async function updateItem(id: string, input: UpdateItemInput): Promise<Item> {
  return apiFetch<Item>(`/menu/items/${id}`, {
    method: "PATCH",
    body: input,
  });
}

export async function deleteItem(id: string): Promise<void> {
  return apiFetch<void>(`/menu/items/${id}`, { method: "DELETE" });
}
