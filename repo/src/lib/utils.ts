import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

export function formatCompactNumber(n: number): string {
  if (n >= 1000) {
    const val = n / 1000;
    return `${val % 1 === 0 ? val.toFixed(0) : val.toFixed(1)}K`;
  }
  return new Intl.NumberFormat("id-ID").format(n);
}

export function formatDateId(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return isoDate;
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
}

export function formatDayMonthParts(isoDate: string): { day: string; month: string } {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return { day: "01", month: "Mei" };
  const day = new Intl.DateTimeFormat("id-ID", { day: "numeric" }).format(date);
  const month = new Intl.DateTimeFormat("id-ID", { month: "short" }).format(date);
  return { day, month };
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}
