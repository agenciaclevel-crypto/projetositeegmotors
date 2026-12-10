"use client";

import { useEffect, useState } from "react";
import { MARCA, linkWhatsApp } from "../lib/marca.js";
import { money } from "../lib/formato.js";
import { parcelaPrice } from "../lib/vitrine.js";

/* Simulador de parcela da ficha.

   Tabela Price com a taxa de vitrine de MARCA.financiamento — é uma
   estimativa pra pessoa ter noção da parcela, não proposta de crédito, e
   a tela diz isso com todas as letras. O que ela gera de útil pra loja:
   o botão leva a simulação pronta pro WhatsApp, e o formulário da ficha
   (FormInteresse) recebe a última simulação pelo evento
   "clevel:simulacao" e manda junto pro CRM.

   Veio do site da EG Motors (Simulador.tsx), sem o formulário embutido:
   aqui o formulário é um só, embaixo da ficha técnica. */

// O cálculo mora em lib/vitrine.js (o cartão da home também usa, no servidor).
export { parcelaPrice };

/* fin: as condições da loja que vêm do CRM (vitrineDe(loja).financiamento);
   sem elas, o padrão de MARCA.financiamento. */
export default function Simulador({ preco, carro, fin }) {
  const F = fin || MARCA.financiamento;
  const valor = Number(preco) || 0;
  const passo = valor > 150000 ? 5000 : 1000;
  const maxEntrada = Math.max(0, Math.floor((valor * F.entradaMaxima) / passo) * passo);

  const [entrada, setEntrada] = useState(Math.min(maxEntrada, Math.round((valor * F.entradaPadrao) / passo) * passo));
  const [prazo, setPrazo] = useState(F.prazos.includes(F.prazoPadrao) ? F.prazoPadrao : F.prazos[0]);
  const [mexeu, setMexeu] = useState(false);

  const financiado = Math.max(valor - entrada, 0);
  const parcela = parcelaPrice(financiado, F.taxaMes, prazo);
  const taxa = (F.taxaMes * 100).toFixed(2).replace(".", ",");

  // Só avisa o formulário depois que a pessoa mexeu: simulação padrão que
  // ninguém olhou não é informação pro vendedor.
  useEffect(() => {
    if (!mexeu) return;
    window.dispatchEvent(new CustomEvent("clevel:simulacao", { detail: { entrada, prazo, parcela } }));
  }, [mexeu, entrada, prazo, parcela]);

  if (!(valor > 0)) return null;

  const texto = `Olá! Simulei o ${carro} no site: entrada de ${money(entrada)} e ${prazo}x de ${money(parcela)}. Pode analisar pra mim?`;

  return (
    <div className="cartao p-4">
      <div className="flex items-baseline justify-between gap-3">
        <div className="olho">Simule a parcela</div>
        <div className="text-[11.5px] text-suave">taxa estimada {taxa}% a.m.</div>
      </div>

      <label className="block mt-3.5">
        <span className="flex items-baseline justify-between gap-3 text-[12.5px] text-suave">
          Entrada
          <span className="num text-tinta font-semibold text-[14.5px]">{money(entrada)}</span>
        </span>
        <input
          type="range"
          min={0}
          max={maxEntrada}
          step={passo}
          value={entrada}
          onChange={(e) => { setEntrada(Number(e.target.value)); setMexeu(true); }}
          aria-valuetext={money(entrada)}
          className="w-full mt-2 cursor-pointer"
          style={{ accentColor: "var(--marca-cor)" }}
        />
      </label>

      <div role="radiogroup" aria-label="Prazo" className="grid gap-1.5 mt-3" style={{ gridTemplateColumns: `repeat(${F.prazos.length}, minmax(0, 1fr))` }}>
        {F.prazos.map((p) => {
          const ativo = prazo === p;
          return (
            <button
              key={p}
              type="button"
              role="radio"
              aria-checked={ativo}
              onClick={() => { setPrazo(p); setMexeu(true); }}
              className="h-9 rounded-lg text-[13px] num transition-colors"
              style={{
                border: `1px solid ${ativo ? "var(--marca-cor-borda)" : "var(--marca-linha)"}`,
                background: ativo ? "var(--marca-cor-suave)" : "transparent",
                color: ativo ? "var(--marca-tinta)" : "var(--marca-texto)",
                fontWeight: ativo ? 700 : 500,
              }}
            >
              {p}x
            </button>
          );
        })}
      </div>

      <div className="mt-4 pt-3.5 flex items-end justify-between gap-3" style={{ borderTop: "1px solid var(--marca-linha)" }}>
        <div>
          <div className="text-[12px] text-suave">{prazo} parcelas de</div>
          <div className="num font-bold text-tinta" style={{ fontSize: 25, letterSpacing: "-.02em" }} aria-live="polite">
            {money(parcela)}
          </div>
        </div>
        <div className="text-right text-[11.5px] text-suave leading-snug">
          financiando
          <div className="num text-texto text-[13px]">{money(financiado)}</div>
        </div>
      </div>

      <a
        href={linkWhatsApp(texto)}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-3.5 h-11 grid place-items-center rounded-xl font-semibold text-[13.5px] text-tinta transition-colors"
        style={{ border: "1px solid var(--marca-cor-borda)", background: "var(--marca-cor-suave)" }}
      >
        Quero essa condição
      </a>

      <p className="mt-2.5 text-[11px] leading-relaxed text-suave">
        Estimativa pela tabela Price, sem IOF e tarifas. Não é proposta de crédito: parcela e taxa finais dependem da análise do banco.
      </p>
    </div>
  );
}
