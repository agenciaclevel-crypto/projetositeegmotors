import Link from "next/link";
import { MARCA } from "../../lib/marca.js";
import FormAvaliacao from "../../components/FormAvaliacao.jsx";

export const metadata = {
  title: "Venda ou troque seu carro",
  description: `Avaliação do seu carro na ${MARCA.nome}, em ${MARCA.contato.cidade}/${MARCA.contato.uf}: mande os dados pelo site e receba a proposta pelo WhatsApp, sem compromisso.`,
  alternates: { canonical: "/vender" },
};

const PONTOS = [
  ["Sem compromisso", "Pedir avaliação não obriga a vender. Você decide depois de ver a proposta."],
  ["Resposta pelo WhatsApp", "A proposta chega no número que você deixar, direto com a equipe da loja."],
  ["Troca", "Se quiser trocar, o valor do seu carro entra como parte do pagamento de um do estoque."],
];

/* Página de captação de carro (reposição de estoque). O lead entra no
   CRM pelo pixel, com a mensagem começando por "[Avaliação]" pra
   distinguir de interesse em compra. */
export default function Vender() {
  return (
    <div className="max-w-conteudo mx-auto px-4 sm:px-6 pt-10 sm:pt-14 pb-20 grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] lg:items-start">
      <div className="lg:sticky lg:top-24">
        <div className="olho mb-3">Avaliação sem compromisso</div>
        <h1 className="font-titulo font-bold text-tinta" style={{ fontSize: "clamp(28px, 4.6vw, 44px)", lineHeight: 1.05, letterSpacing: "-.03em" }}>
          Venda ou troque seu carro
        </h1>
        <p className="mt-4 text-[15px] leading-relaxed text-texto max-w-md">
          Mande os dados do seu carro e a {MARCA.nomeCurto} responde com uma avaliação pelo WhatsApp.
        </p>

        <ul className="mt-7 flex flex-col gap-4 max-w-md">
          {PONTOS.map(([titulo, texto]) => (
            <li key={titulo} className="flex gap-3.5">
              <span
                aria-hidden
                className="mt-0.5 grid place-items-center shrink-0"
                style={{ width: 24, height: 24, borderRadius: "999px", background: "var(--marca-cor-suave)", color: "var(--marca-cor-texto)" }}
              >
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6 9 17l-5-5" /></svg>
              </span>
              <div>
                <div className="font-titulo font-semibold text-tinta text-[14.5px]">{titulo}</div>
                <p className="text-[13px] leading-relaxed text-suave mt-0.5">{texto}</p>
              </div>
            </li>
          ))}
        </ul>

        <Link href="/estoque" className="inline-block mt-7 text-[13.5px] font-semibold" style={{ color: "var(--marca-cor-texto)" }}>
          Ver os carros do estoque →
        </Link>
      </div>

      <FormAvaliacao />
    </div>
  );
}
