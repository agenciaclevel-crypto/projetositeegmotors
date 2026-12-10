"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { EVENTO_CARRO } from "../lib/feirao.js";

/* Todo o estoque na página do feirão. Tocar num carro já o escolhe no
   cadastro e leva a pessoa até lá; "ver fotos e detalhes" abre a ficha em
   outra aba, pra ela não perder o formulário. Recebe os carros já
   formatados pelo servidor (nome, ano, km, preço em texto). */
export default function VitrineFeirao({ carros }) {
  const [busca, setBusca] = useState("");
  const [marca, setMarca] = useState("");
  const [escolhido, setEscolhido] = useState("");

  const marcas = useMemo(() => [...new Set(carros.map((c) => c.marca).filter(Boolean))].sort((a, b) => a.localeCompare(b)), [carros]);
  const lista = useMemo(() => {
    const termos = busca.trim().toLowerCase().split(/\s+/).filter(Boolean);
    return carros.filter((c) => {
      if (marca && c.marca !== marca) return false;
      const alvo = `${c.nome} ${c.ano || ""}`.toLowerCase();
      return termos.every((t) => alvo.includes(t));
    });
  }, [carros, busca, marca]);

  // O formulário também troca o carro (pelo seletor): a vitrine acompanha.
  useEffect(() => {
    const ouvir = (e) => setEscolhido(e.detail?.id || "");
    window.addEventListener(EVENTO_CARRO, ouvir);
    return () => window.removeEventListener(EVENTO_CARRO, ouvir);
  }, []);

  function escolher(id) {
    window.dispatchEvent(new CustomEvent(EVENTO_CARRO, { detail: { id, origem: "vitrine" } }));
    document.getElementById("cadastro")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <div>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <input
          type="search"
          value={busca}
          onChange={(e) => setBusca(e.target.value)}
          placeholder="Buscar modelo"
          aria-label="Buscar modelo"
          className="h-11 px-4 rounded-full text-[14px] outline-none sm:w-[300px]"
          style={{ background: "var(--marca-fundo)", border: "1px solid var(--marca-linha-forte)", color: "var(--marca-tinta)" }}
        />
        {marcas.length > 1 && (
          <div className="-mx-4 px-4 sm:mx-0 sm:px-0 flex gap-2 overflow-x-auto pb-1 sm:flex-wrap">
            {["", ...marcas].map((m) => (
              <button
                key={m || "todas"}
                type="button"
                onClick={() => setMarca(m)}
                aria-pressed={marca === m}
                className="shrink-0 h-8 px-3.5 rounded-full text-[12px] font-medium"
                style={marca === m
                  ? { border: "1px solid var(--marca-cor)", background: "var(--marca-cor-suave)", color: "var(--marca-tinta)" }
                  : { border: "1px solid var(--marca-linha)", color: "var(--marca-texto)" }}
              >
                {m || "Todas"}
              </button>
            ))}
          </div>
        )}
      </div>

      <p className="olho mt-4">{lista.length} {lista.length === 1 ? "carro" : "carros"} · toque no seu para escolher</p>

      <div className="mt-4 grid gap-3 sm:gap-4 grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
        {lista.map((c, i) => {
          const ativo = escolhido === c.id;
          return (
            <div
              key={c.id}
              className="flex flex-col overflow-hidden rounded-2xl"
              style={{
                background: "var(--marca-superficie)",
                border: `1px solid ${ativo ? "var(--marca-cor)" : "var(--marca-linha)"}`,
                boxShadow: ativo ? "0 0 0 1px var(--marca-cor), 0 0 28px rgba(199,162,92,.25)" : "none",
              }}
            >
              <button type="button" onClick={() => escolher(c.id)} aria-pressed={ativo} className="flex flex-1 flex-col text-left">
                <span className="relative block w-full aspect-[4/3] overflow-hidden" style={{ background: "var(--marca-superficie-2)" }}>
                  {c.foto ? (
                    <Image src={c.foto} alt={c.nome} fill loading={i < 4 ? "eager" : "lazy"} sizes="(max-width: 768px) 50vw, (max-width: 1024px) 33vw, 290px" className="object-cover" />
                  ) : (
                    <span className="absolute inset-0 grid place-items-center"><span className="olho">Fotos em breve</span></span>
                  )}
                  {ativo && (
                    <span className="ouro absolute left-2 top-2 rounded-full px-2.5 py-1 text-[11px] font-bold">✓ Escolhido</span>
                  )}
                </span>
                <span className="flex flex-1 flex-col p-3">
                  <span className="feirao font-extrabold text-tinta leading-[1.05]" style={{ fontSize: 19 }}>{c.nome}</span>
                  <span className="mt-1.5 text-[11px] text-suave">{[c.ano, c.km, c.cambio].filter(Boolean).join(" · ")}</span>
                  <span className="feirao font-black leading-none mt-2" style={{ fontSize: 24, color: "var(--marca-cor-texto)" }}>{c.preco}</span>
                  <span
                    className={`feirao mt-3 block rounded-full py-1.5 text-center font-extrabold ${ativo ? "" : "ouro"}`}
                    style={{ fontSize: 15, letterSpacing: ".03em", ...(ativo ? { border: "1px solid var(--marca-cor)", color: "var(--marca-cor-texto)" } : {}) }}
                  >
                    {ativo ? "Escolhido" : "Quero este"}
                  </span>
                </span>
              </button>
              <Link href={c.caminho} target="_blank" className="py-2 text-center text-[11px] text-suave hover:text-tinta" style={{ borderTop: "1px solid var(--marca-linha)" }}>
                Ver fotos e detalhes
              </Link>
            </div>
          );
        })}
      </div>

      {lista.length === 0 && (
        <p className="cartao mt-6 p-6 text-center text-[13.5px] text-texto">
          Nenhum carro com esse filtro. Limpe a busca ou cadastre-se sem escolher: a gente te ajuda na loja.
        </p>
      )}
    </div>
  );
}
