import { SITE, INDEXAVEL } from "../lib/site.js";

/* No endereço provisório (*.vercel.app) nada é indexado — ver lib/site.js. */
export default function robots() {
  if (!INDEXAVEL) return { rules: [{ userAgent: "*", disallow: "/" }] };
  return {
    rules: [{ userAgent: "*", allow: "/" }],
    sitemap: `${SITE}/sitemap.xml`,
  };
}
