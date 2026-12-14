import type { Plan } from "./types";

export const FALLBACK_PLANS: Plan[] = [
  {
    id: "free",
    name: "Free",
    price_inr: 0,
    questions_per_month: 50,
    max_datasets: 1,
    max_rows: 50_000,
  },
  {
    id: "pro",
    name: "Pro",
    price_inr: 999,
    questions_per_month: 1_000,
    max_datasets: 10,
    max_rows: 1_000_000,
  },
  {
    id: "business",
    name: "Business",
    price_inr: 4999,
    questions_per_month: 10_000,
    max_datasets: 50,
    max_rows: 10_000_000,
  },
];

export function formatInr(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatNumber(value: number): string {
  return new Intl.NumberFormat("en-IN").format(value);
}

export function formatPlanName(planId: string): string {
  if (!planId) {
    return "Free";
  }
  return planId.charAt(0).toUpperCase() + planId.slice(1).toLowerCase();
}
