/**
 * Tashqi poster manzilini brauzer to'g'ridan-to'g'ri yuklaydigan ko'rinishga keltiradi.
 * Posterlarni /api/proxy/image orqali o'tkazmang: har bir rasm hosting trafigini
 * (Vercel Fast Origin Transfer) sarflaydi.
 */
export function directImageUrl(src: string | null | undefined): string | null {
  if (!src) return null;
  try {
    const url = new URL(src.startsWith("//") ? `https:${src}` : src);
    if (url.protocol === "http:") url.protocol = "https:";
    return url.protocol === "https:" ? url.href : null;
  } catch {
    return null;
  }
}

/** Brauzerda to'g'ridan-to'g'ri ochilmaydigan manbalar (faqat MangaDex) uchun proksi manzili. */
export function proxiedImageUrl(src: string): string {
  return `/api/proxy/image?url=${encodeURIComponent(src)}`;
}
