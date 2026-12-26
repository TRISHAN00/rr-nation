import { NextResponse } from "next/server";

const BASE_URL = process.env.NEXT_PUBLIC_CMS_API_BASE_URL;

const getBaseUrl = () => {
  if (!BASE_URL) return null;
  try {
    const url = new URL(BASE_URL);
    if (!["http:", "https:"].includes(url.protocol)) return null;
    const basePath = url.pathname.replace(/\/+$/, "");
    return `${url.origin}${basePath}`;
  } catch {
    return null;
  }
};

export async function GET(request, { params }) {
  const baseUrl = getBaseUrl();
  if (!baseUrl) {
    return NextResponse.json(
      { error: "CMS base URL is not configured" },
      { status: 500 },
    );
  }

  const { path } = await params;
  const segments = (Array.isArray(path) ? path : [path])
    .map((segment) => {
      try {
        return decodeURIComponent(segment);
      } catch {
        return "";
      }
    })
    .filter(Boolean);

  const isSafe =
    segments.length > 0 &&
    segments.every(
      (segment) =>
        segment !== "." &&
        segment !== ".." &&
        !segment.includes("/") &&
        !segment.includes("\\") &&
        !/[\u0000-\u001f\u007f]/.test(segment),
    );

  if (!isSafe) {
    return NextResponse.json({ error: "Invalid CMS path" }, { status: 400 });
  }

  const { searchParams } = new URL(request.url);
  const query = searchParams.toString();
  const url = `${baseUrl}/api/${segments.join("/")}${query ? `?${query}` : ""}`;

  try {
    // Settings and other CMS reads change rarely: cache on the server for a
    // minute and let browsers/CDN reuse the answer, instead of a CMS round
    // trip on every page view.
    const response = await fetch(url, { next: { revalidate: 60 } });
    if (!response.ok) {
      return NextResponse.json(
        { error: `HTTP error! status: ${response.status}` },
        { status: response.status },
      );
    }
    const data = await response.json();
    return NextResponse.json(data, {
      headers: {
        "Cache-Control": "public, max-age=60, s-maxage=60, stale-while-revalidate=300",
      },
    });
  } catch {
    return NextResponse.json(
      { error: "Failed to fetch CMS data" },
      { status: 502 },
    );
  }
}
