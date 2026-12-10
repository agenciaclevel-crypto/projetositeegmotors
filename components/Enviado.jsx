import { linkWhatsApp } from "../lib/marca.js";
import IconeWhats from "./IconeWhats.jsx";

/* Tela de "recebemos" dos formulários. Sempre oferece o WhatsApp com a
   mesma mensagem: quem quer resposta agora não fica esperando, e se o
   lead não tiver chegado ao CRM (bloqueador de anúncio, pixel desligado)
   a conversa começa do mesmo jeito. */
export default function Enviado({ titulo, texto, mensagemWhats }) {
  return (
    <div className="cartao p-6 sm:p-7 sobe" role="status">
      <div
        className="grid place-items-center mb-4"
        style={{ width: 44, height: 44, borderRadius: "999px", background: "var(--marca-cor-suave)", border: "1px solid var(--marca-cor-borda)", color: "var(--marca-cor-texto)" }}
        aria-hidden
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6 9 17l-5-5" /></svg>
      </div>
      <h2 className="font-titulo font-bold text-tinta text-[19px]" style={{ letterSpacing: "-.02em" }}>{titulo}</h2>
      <p className="text-[13.5px] leading-relaxed text-texto mt-2">{texto}</p>
      <a
        href={linkWhatsApp(mensagemWhats)}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-5 inline-flex items-center gap-2 h-11 px-5 rounded-xl font-semibold text-[13.5px]"
        style={{ background: "var(--marca-cor)", color: "var(--marca-cor-tinta)" }}
      >
        <IconeWhats tamanho={17} />
        Adiantar pelo WhatsApp
      </a>
    </div>
  );
}
