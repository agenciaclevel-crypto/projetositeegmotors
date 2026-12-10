import { MARCA } from "../../lib/marca.js";
import FormAgenciamento from "../../components/FormAgenciamento.jsx";

export const metadata = {
  title: `Agenciamento de veículos em ${MARCA.contato.cidade}`,
  description: `Deixe seu carro com a ${MARCA.nome}, em ${MARCA.contato.cidade}/${MARCA.contato.uf}, para anunciar, negociar e vender — sem precisar vendê-lo direto para a loja.`,
  alternates: { canonical: "/agenciamento" },
};

const BENEFICIOS = [
  "Seu carro anunciado nos principais canais, com fotos profissionais",
  "Nossa equipe cuida da negociação e da qualificação de quem se interessa",
  "Você acompanha tudo e só decide quando chegar uma proposta",
  "Cuidamos da parte burocrática da transferência no fechamento",
];

/* Agenciamento: serviço que a loja já oferecia no site anterior (mesmos
   textos). O lead entra no CRM pelo pixel, com "[Agenciamento]" na frente. */
export default function Agenciamento() {
  return (
    <div className="max-w-conteudo mx-auto px-4 sm:px-6 pt-10 sm:pt-14 pb-20 grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] lg:items-start">
      <div className="lg:sticky lg:top-24">
        <div className="flex items-center gap-3 mb-3"><span className="fio-ouro" /><span className="olho" style={{ color: "var(--marca-cor-texto)" }}>Agenciamento</span></div>
        <h1 className="font-titulo text-tinta" style={{ fontSize: "clamp(28px, 4.6vw, 44px)", lineHeight: 1.08 }}>
          Seu carro anunciado e vendido, sem sair da sua garagem.
        </h1>
        <p className="mt-4 text-[15px] leading-relaxed text-texto max-w-md">
          No agenciamento, a {MARCA.nome} cuida de todo o processo de venda do seu carro — anúncio, negociação e
          burocracia — sem que você precise vender o veículo diretamente para a loja.
        </p>
        <ul className="mt-7 flex flex-col gap-3.5 max-w-md">
          {BENEFICIOS.map((b) => (
            <li key={b} className="flex gap-3 text-[14px] leading-relaxed text-texto">
              <span aria-hidden className="mt-0.5 grid place-items-center shrink-0" style={{ width: 22, height: 22, borderRadius: "999px", background: "var(--marca-cor-suave)", color: "var(--marca-cor-texto)" }}>
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6 9 17l-5-5" /></svg>
              </span>
              {b}
            </li>
          ))}
        </ul>
      </div>
      <FormAgenciamento />
    </div>
  );
}
