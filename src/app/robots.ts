import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", allow: "/", disallow: ["/admin", "/busca", "/previa", "/assinar", "/ingressos/pedido", "/termo-menores", "/aprovacao", "/painel"] }, sitemap: `${SITE_URL}/sitemap.xml` };
}
