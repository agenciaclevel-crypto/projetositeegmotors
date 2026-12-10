import Image from "next/image";
import Link from "next/link";
import { money, km as fmtKm, cambio, combustivel, titulo as fmtTitulo, caminhoVeiculo } from "../lib/formato.js";
import { parcelaDeVitrine } from "../lib/vitrine.js";

/* O cartão é o site inteiro pra maioria das pessoas: elas rolam a vitrine
   e decidem por foto e preço. Por isso a foto ocupa o topo inteiro, o
   preço é o maior número do cartão e o resto é sussurro. */

function Selo({ children, tom }) {
  // Texto em cima da cor da marca segue o token: branco sobre o azul
  // reprova (3,5:1), e o selo é a menor letra do cartão.
  const cores = {
    destaque: { bg: "var(--marca-cor)", cor: "var(--marca-cor-tinta)" },
    reservado: { bg: "rgba(232,163,61,.16)", cor: "var(--marca-atencao)", borda: "rgba(232,163,61,.4)" },
  }[tom];
  return (
    <span
      className="px-2 py-1 rounded-md text-[10px] font-bold tracking-wide uppercase"
      style={{ background: cores.bg, color: cores.cor, border: cores.borda ? `1px solid ${cores.borda}` : "none", fontFamily: "var(--fonte-mono)" }}
    >
      {children}
    </span>
  );
}

/* fin: condições de financiamento da loja (vitrineDe). Com elas, o cartão
   mostra "ou 48x de R$ X" embaixo do preço — é estimativa, o asterisco leva
   ao aviso do simulador na ficha. */
export default function CartaoVeiculo({ veiculo, prioridade = false, fin = null }) {
  const v = veiculo;
  const parcela = parcelaDeVitrine(v.preco, fin);
  const ficha = [v.ano, fmtKm(v.km), cambio(v.cambio), combustivel(v.combustivel)].filter(Boolean);

  return (
    <Link href={caminhoVeiculo(v)} className="cartao clicavel overflow-hidden flex flex-col group" aria-label={fmtTitulo(v.titulo)}>
      <div className="relative aspect-[4/3] overflow-hidden" style={{ background: "var(--marca-superficie-2)" }}>
        {v.foto_principal ? (
          <Image
            src={v.foto_principal}
            alt={fmtTitulo(v.titulo)}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            priority={prioridade}
            className="object-cover transition-transform duration-500 group-hover:scale-[1.04]"
          />
        ) : (
          /* Sem foto, um cinza neutro — nunca um carro genérico de outra
             cor, que mentiria sobre a unidade. */
          <div className="absolute inset-0 grid place-items-center">
            <span className="olho">Fotos em breve</span>
          </div>
        )}

        {(v.destaque || v.reservado) && (
          <div className="absolute top-2.5 left-2.5 flex gap-1.5">
            {v.destaque && <Selo tom="destaque">Destaque</Selo>}
            {v.reservado && <Selo tom="reservado">Reservado</Selo>}
          </div>
        )}
      </div>

      <div className="p-3.5 flex flex-col gap-2 flex-1">
        <h3 className="font-titulo font-semibold text-tinta text-[14px] leading-snug line-clamp-2" style={{ letterSpacing: "-.01em" }}>
          {fmtTitulo(v.titulo)}
        </h3>

        {/* Todo item leva o "·" na frente e a lista anda 12px pra esquerda
            dentro de um overflow-hidden: o ponto que cairia no começo de
            uma linha quebrada fica escondido ("· Flex" sozinho embaixo). */}
        <div className="overflow-hidden">
          <div className="-ml-3 flex flex-wrap gap-x-2 gap-y-1 text-[11.5px] text-suave">
            {ficha.map((f, i) => (
              <span key={i} className="flex items-center gap-2">
                <span aria-hidden className="w-1 text-center" style={{ opacity: .4 }}>·</span>
                {f}
              </span>
            ))}
          </div>
        </div>

        <div className="mt-auto pt-2.5 flex items-end justify-between gap-2" style={{ borderTop: "1px solid var(--marca-linha)" }}>
          <span className="flex flex-col">
            <span className="num font-bold text-tinta" style={{ fontSize: 17 }}>{money(v.preco)}</span>
            {parcela && (
              <span className="text-[11px] text-suave" title={`Estimativa com ${parcela.entradaPct}% de entrada. Não é proposta de crédito.`}>
                ou <span className="num">{parcela.prazo}x</span> de <span className="num text-texto font-semibold">{money(parcela.parcela)}</span>*
              </span>
            )}
          </span>
          <span className="text-[11.5px] font-semibold" style={{ color: "var(--marca-cor-texto)" }}>Ver detalhes</span>
        </div>
      </div>
    </Link>
  );
}
