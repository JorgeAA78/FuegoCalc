import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { MJ_PER_KCAL } from "@/shared/data/normativeTables";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatNumber(value: number, decimals = 2): string {
  return new Intl.NumberFormat("es-AR", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value);
}

export function formatInteger(value: number): string {
  return new Intl.NumberFormat("es-AR", {
    maximumFractionDigits: 0,
  }).format(Math.round(value));
}

export function kcalToMJ(kcal: number): number {
  return Number((kcal * MJ_PER_KCAL).toFixed(2));
}

export function mjToKcal(mj: number): number {
  return Math.round(mj / MJ_PER_KCAL);
}

export function formatCurrencyARS(amount: number): string {
  return new Intl.NumberFormat("es-AR", {
    style: "currency",
    currency: "ARS",
    maximumFractionDigits: 0,
  }).format(amount);
}
