import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

// Proksi faqat MangaDex uchun. Boshqa posterlar brauzerda to'g'ridan-to'g'ri yuklanadi.
const ALLOWED_HOSTS = ["mangadex.org", "mangadex.network"];

// Vercel CDN funksiya javobini faqat s-maxage bo'lsa keshlaydi, max-age yetarli emas.
const IMAGE_CACHE = "public, max-age=31536000, s-maxage=31536000, immutable";
// Manba xato bersa, har bir ko'rishda qayta so'ramaslik uchun qisqa kesh.
const ERROR_CACHE = "public, max-age=60, s-maxage=300";

function isAllowed(url: URL): boolean {
  const host = url.hostname.toLowerCase();
  return url.protocol === "https:" && ALLOWED_HOSTS.some((h) => host === h || host.endsWith(`.${h}`));
}

function fail(message: string, status: number) {
  return new NextResponse(message, { status, headers: { "Cache-Control": ERROR_CACHE } });
}

export async function GET(request: Request) {
  const raw = new URL(request.url).searchParams.get("url");
  if (!raw) return fail("Missing url parameter", 400);

  let target: URL;
  try {
    target = new URL(raw);
  } catch {
    return fail("Invalid url parameter", 400);
  }
  if (!isAllowed(target)) return fail("Forbidden domain", 403);

  try {
    const imageRes = await fetch(target, {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36",
        Referer: "https://mangadex.org/",
      },
      cache: "no-store",
      // Redirect ruxsat etilmagan domenga olib chiqmasin
      redirect: "manual",
    });

    const contentType = imageRes.headers.get("content-type") || "";
    if (!imageRes.ok || !contentType.startsWith("image/")) {
      await imageRes.body?.cancel();
      const status = imageRes.status >= 400 ? imageRes.status : 502;
      return fail(`Failed to fetch image from source: ${imageRes.status}`, status);
    }

    return new NextResponse(imageRes.body, {
      status: 200,
      headers: { "Content-Type": contentType, "Cache-Control": IMAGE_CACHE },
    });
  } catch (error) {
    console.error(
      `[API_ERROR] operation=proxyImage status=502 url=/api/proxy/image message=${error instanceof Error ? error.message : "Unknown error"}`
    );
    return fail("Failed to fetch image from source", 502);
  }
}
