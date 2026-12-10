/* Fontes vindas do npm (@fontsource) em vez do next/font.

   O next/font baixa do Google no momento do build — o que faz o build
   depender de rede externa e quebrar em qualquer ambiente sem saída pra
   fonts.googleapis.com. Pelo pacote, o .woff2 já vem no repositório: build
   offline, servido do próprio domínio, mesma performance e nenhuma
   requisição a terceiro no carregamento. */
import "@fontsource/inter/400.css";
import "@fontsource/inter/500.css";
import "@fontsource/inter/600.css";
import "@fontsource/oswald/500.css";
import "@fontsource/oswald/600.css";
import "@fontsource/jetbrains-mono/400.css";
import "@fontsource/jetbrains-mono/500.css";
import "@fontsource/jetbrains-mono/600.css";
import "./globals.css";
import Script from "next/script";
import { MARCA } from "../lib/marca.js";
import { URL_PIXEL } from "../lib/estoque.js";
import { SITE, INDEXAVEL } from "../lib/site.js";
import Cabecalho from "../components/Cabecalho.jsx";
import Rodape from "../components/Rodape.jsx";
import BotaoWhats from "../components/BotaoWhats.jsx";
import Rastreio from "../components/Rastreio.jsx";


export const metadata = {
  metadataBase: new URL(SITE),
  title: {
    default: `${MARCA.nome} — Carros novos e seminovos em ${MARCA.contato.cidade}/${MARCA.contato.uf}`,
    template: `%s · ${MARCA.nomeCurto}`,
  },
  description: MARCA.discurso.apoio,
  openGraph: {
    type: "website",
    locale: "pt_BR",
    siteName: MARCA.nome,
    title: `${MARCA.nome} — Carros novos e seminovos em ${MARCA.contato.cidade}/${MARCA.contato.uf}`,
    description: MARCA.discurso.apoio,
    // A imagem da prévia (WhatsApp, Instagram, Google) sai de
    // app/opengraph-image.jsx — o Next registra sozinha.
  },
  // Endereço provisório (*.vercel.app) fica fora do Google — lib/site.js.
  robots: { index: INDEXAVEL, follow: INDEXAVEL },
  // Ícones do símbolo "EG" (os mesmos do site anterior da loja).
  icons: {
    icon: [
      { url: "/marca/favicon-32.png", sizes: "32x32", type: "image/png" },
      { url: "/marca/icone-192.png", sizes: "192x192", type: "image/png" },
    ],
    apple: [{ url: "/marca/apple-touch-icon.png", sizes: "180x180" }],
  },
};

export const viewport = {
  themeColor: MARCA.cores.fundo,
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }) {
  return (
    <html lang="pt-BR">
      <body className="min-h-dvh flex flex-col">
        {/* Teclado antes de tudo: quem navega por tab não deve percorrer o
            menu inteiro pra chegar na vitrine. */}
        <a
          href="#conteudo"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2 focus:rounded-lg"
          style={{ background: "var(--marca-cor)", color: "var(--marca-cor-tinta)" }}
        >
          Ir para o estoque
        </a>
        <Cabecalho />
        <main id="conteudo" className="flex-1">{children}</main>
        <Rodape />
        <BotaoWhats />
        <Rastreio />

        {/* Pixel do C-LEVEL OS. É ele que faz visita, carro visto e clique
            no WhatsApp aparecerem no painel da loja — com a origem (UTM,
            gclid, fbclid) de quem veio de anúncio. Sem isso, tráfego pago
            não tem conversão medida em lugar nenhum. O script é servido
            pela própria função pra agência corrigir o tracker sem
            republicar o site; a chave é pública e só identifica a loja. */}
        {MARCA.chavePixel && (
          <Script src={`${URL_PIXEL}/px.js`} data-chave={MARCA.chavePixel} strategy="afterInteractive" />
        )}
      </body>
    </html>
  );
}
