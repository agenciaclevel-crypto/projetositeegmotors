import { MARCA } from "./marca.js";

/* Endereço público do site, num lugar só (layout, home, sitemap, robots e
   dados estruturados leem daqui). NEXT_PUBLIC_SITE_URL manda quando
   existe; senão vale o domínio final da loja em MARCA.dominio. */
export const SITE = (process.env.NEXT_PUBLIC_SITE_URL || MARCA.dominio).replace(/\/+$/, "");

/* Enquanto o site responde num endereço provisório (*.vercel.app), o
   Google não indexa: senão o endereço de teste entra na busca antes do
   domínio da loja e fica disputando com ele. Trocou NEXT_PUBLIC_SITE_URL
   pro domínio final e republicou → passa a indexar sozinho. */
export const INDEXAVEL = !/\.vercel\.app$/i.test(new URL(SITE).hostname);
