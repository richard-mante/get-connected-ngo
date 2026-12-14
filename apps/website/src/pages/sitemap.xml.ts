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
  "/content",
  "/get-involved",
  "/contact",
  "/privacy",
];

const escapeXml = (value: string) =>
  value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;");

const apiBase=(import.meta.env.PUBLIC_API_BASE_URL??"").replace(/\/$/,"");
type PublishedContent={slug:string};
export const GET: APIRoute = async ({ url }) => {
  const paths=new Set(publicPaths);
  try{
    const [storiesResponse,programmesResponse]=await Promise.all([
      fetch(apiBase+"/api/v1/content?type=story"),
      fetch(apiBase+"/api/v1/content?type=program")
    ]);
    if(storiesResponse.ok){
      const data=await storiesResponse.json() as {items?:PublishedContent[]};
      for(const item of data.items??[])if(/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(item.slug))paths.add("/content?type=story&slug="+encodeURIComponent(item.slug));
    }
    if(programmesResponse.ok){
      const data=await programmesResponse.json() as {items?:PublishedContent[]};
      for(const item of data.items??[])if(/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(item.slug))paths.add("/content?type=program&slug="+encodeURIComponent(item.slug));
    }
  }catch{}
  const locations = [...paths]
    .map((path) => `<url><loc>${escapeXml(new URL(path, url.origin).toString())}</loc></url>`)
    .join("");

  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${locations}</urlset>`,
    { headers: { "content-type": "application/xml; charset=utf-8", "cache-control": "public, max-age=3600" } },
  );
};