/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    // A cota de otimização de imagem da Vercel acabou (402 em 07/12/2026):
    // as fotos vão direto do storage, sem passar pelo /_next/image.
    unoptimized: true,
    // As fotos vivem no storage do CRM. Só este host é permitido.
    remotePatterns: [
      { protocol: "https", hostname: "pgdpjlzhiqsiaogyotje.supabase.co", pathname: "/storage/v1/object/public/**" },
    ],
    formats: ["image/avif", "image/webp"],
  },
  poweredByHeader: false,
  /* Endereços do site anterior (banco próprio + painel). As fichas mudaram
     de /veiculo/<slug> pra /estoque/<slug>-<id>: quem chega por link antigo
     (Google, anúncio, WhatsApp) cai no estoque em vez de num erro. O painel
     acabou: o estoque agora é cadastrado no C-LEVEL OS. */
  async redirects() {
    return [
      { source: "/veiculo/:slug*", destination: "/estoque", permanent: false },
      { source: "/painel", destination: "https://c-level-crm.vercel.app", permanent: false },
      { source: "/login", destination: "https://c-level-crm.vercel.app", permanent: false },
    ];
  },
};
export default nextConfig;
