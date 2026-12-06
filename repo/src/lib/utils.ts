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

export function formatRupiah(amount?: number): string {
  if (!amount || amount <= 0) return "Gratis";
  return `Rp ${new Intl.NumberFormat("id-ID").format(amount)}`;
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

export function parseTimeRangeMinutes(
  timeRange: string
): { start: number; end: number } | null {
  const matches = timeRange.match(/(\d{1,2})[.:](\d{2})/g);
  if (!matches || matches.length < 2) return null;
  const toMin = (token: string) => {
    const [h, m] = token.split(/[.:]/).map(Number);
    if (Number.isNaN(h) || Number.isNaN(m)) return null;
    return h * 60 + m;
  };
  const start = toMin(matches[0]);
  const end = toMin(matches[1]);
  if (start === null || end === null || end <= start) return null;
  return { start, end };
}

export function isEventScheduleConflict(
  a: { date: string; timeRange: string },
  b: { date: string; timeRange: string }
): boolean {
  if (!a.date || !b.date || a.date !== b.date) return false;
  const rangeA = parseTimeRangeMinutes(a.timeRange);
  const rangeB = parseTimeRangeMinutes(b.timeRange);
  if (!rangeA || !rangeB) {
    // Jika format jam tidak standar namun tanggal sama, anggap berpotensi bentrok
    return true;
  }
  return rangeA.start < rangeB.end && rangeB.start < rangeA.end;
}

export function compressImageFileToDataUrl(
  file: File,
  maxWidth = 960,
  quality = 0.78
): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith("image/")) {
      reject(new Error("File harus berupa gambar (JPG, PNG, atau WebP)."));
      return;
    }
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Gagal membaca file gambar."));
    reader.onload = () => {
      const img = new window.Image();
      img.onerror = () => reject(new Error("Format gambar tidak dapat diproses."));
      img.onload = () => {
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const targetW = Math.max(1, Math.round(img.width * scale));
        const targetH = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement("canvas");
        canvas.width = targetW;
        canvas.height = targetH;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve(String(reader.result || ""));
          return;
        }
        ctx.drawImage(img, 0, 0, targetW, targetH);
        resolve(canvas.toDataURL("image/jpeg", quality));
      };
      img.src = String(reader.result || "");
    };
    reader.readAsDataURL(file);
  });
}
