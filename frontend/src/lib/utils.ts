
import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function toPersianDigits(input: string | number): string {
  const digits = ["۰", "۱", "۲", "۳", "۴", "۵", "۶", "۷", "۸", "۹"];
  return String(input).replace(/\d/g, (d) => digits[Number(d)]);
}

export function formatPrice(amount: number): string {
  const formatted = amount.toLocaleString("en-US");
  return toPersianDigits(formatted) + " تومان";
}

export function formatNumber(n: number): string {
  return toPersianDigits(n.toLocaleString("en-US"));
}
