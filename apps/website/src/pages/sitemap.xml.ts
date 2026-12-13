import type { APIRoute } from "astro";

const publicPaths = [
  "/",
  "/about",
  "/programs",
  "/programs/career-development",
  "/programs/mentorship-personal-branding",
  "/programs/leadership-entrepreneurship",
  "/programs/skills-digital-development",
  "/programs/youth-civic-engagement",
  "/programs/women-youth-empowerment",
  "/opportunities",
  "/mentorship",
  "/community",
  "/events",
  "/stories",
  "/get-involved",
  "/contact",
  "/privacy",
];

const escapeXml = (value: string) =>
  value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;");

export const GET: APIRoute = async ({ url }) => {
  const locations = publicPaths
    .map((path) => `<url><loc>${escapeXml(new URL(path, url.origin).toString())}</loc></url>`)
    .join("");

  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${locations}</urlset>`,
    { headers: { "content-type": "application/xml; charset=utf-8", "cache-control": "public, max-age=3600" } },
  );
};