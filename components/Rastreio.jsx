"use client";

import { useEffect, useRef } from "react";
import Script from "next/script";
import { usePathname } from "next/navigation";
import { MARCA } from "../lib/marca.js";

/* Meta Pixel e Google Analytics DA LOJA (anúncios dela), além do pixel do
   C-LEVEL OS que já vai no layout. Os IDs moram em MARCA.rastreio — nunca
   aqui dentro: é o que impede o evento de uma loja cair na conta de outra.

   Conversão ("Lead" na Meta, "generate_lead" no GA4) dispara sozinha em:
     - envio de qualquer formulário do site (data-clevel-form);
     - cadastro do feirão (evento "clevel:lead" do FormFeirao).
   Clique em link de WhatsApp vira "Contact". Tudo silencioso: rastreio
   nunca pode atrapalhar quem está comprando carro. */

function avisar(evento, dados = {}) {
  try { window.fbq?.("track", evento === "lead" ? "Lead" : "Contact", dados); } catch { /* segue */ }
  try { window.gtag?.("event", evento === "lead" ? "generate_lead" : "contact", dados); } catch { /* segue */ }
}

export default function Rastreio() {
  const { metaPixel, ga4 } = MARCA.rastreio || {};
  const caminho = usePathname();
  const primeira = useRef(true);

  // O Next troca de página sem recarregar: a Meta precisa do PageView na mão.
  useEffect(() => {
    if (primeira.current) { primeira.current = false; return; }
    try { window.fbq?.("track", "PageView"); } catch { /* segue */ }
  }, [caminho]);

  useEffect(() => {
    const aoEnviar = (e) => {
      const f = e.target;
      if (f?.matches?.("form[data-clevel-form]")) avisar("lead", { content_name: document.title });
    };
    const aoCadastrar = (e) => avisar("lead", { content_name: e.detail?.nome || "Cadastro", content_category: e.detail?.categoria });
    const aoClicar = (e) => {
      const a = e.target?.closest?.('a[href*="wa.me"], a[href*="api.whatsapp.com"]');
      if (a) avisar("contato", { content_name: document.title });
    };
    // Em captura: o formulário troca de tela no próprio submit.
    document.addEventListener("submit", aoEnviar, true);
    document.addEventListener("click", aoClicar, true);
    window.addEventListener("clevel:lead", aoCadastrar);
    return () => {
      document.removeEventListener("submit", aoEnviar, true);
      document.removeEventListener("click", aoClicar, true);
      window.removeEventListener("clevel:lead", aoCadastrar);
    };
  }, []);

  return (
    <>
      {metaPixel && (
        <Script id="meta-pixel" strategy="afterInteractive">
          {`!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?
n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;
n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;
t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,
document,'script','https://connect.facebook.net/en_US/fbevents.js');
fbq('init','${metaPixel}');fbq('track','PageView');`}
        </Script>
      )}
      {ga4 && (
        <>
          <Script id="ga-lib" strategy="afterInteractive" src={`https://www.googletagmanager.com/gtag/js?id=${ga4}`} />
          <Script id="ga-config" strategy="afterInteractive">
            {`window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());
gtag('config', '${ga4}');`}
          </Script>
        </>
      )}
    </>
  );
}
