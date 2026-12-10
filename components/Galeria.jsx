"use client";

import Image from "next/image";
import { useEffect, useState, useCallback } from "react";

/* Galeria da ficha. A foto grande manda; as miniaturas existem pra
   navegar, não pra enfeitar. Abre em tela cheia porque é o gesto que a
   pessoa já espera de qualquer vitrine de carro — e no celular é a única
   forma de ver detalhe de lataria. */

export default function Galeria({ fotos = [], alt }) {
  const [atual, setAtual] = useState(0);
  const [cheia, setCheia] = useState(false);
  const total = fotos.length;

  const ir = useCallback((passo) => setAtual((i) => (i + passo + total) % total), [total]);

  useEffect(() => {
    if (!cheia) return;
    const aoTeclar = (e) => {
      if (e.key === "Escape") setCheia(false);
      if (e.key === "ArrowRight") ir(1);
      if (e.key === "ArrowLeft") ir(-1);
    };
    document.addEventListener("keydown", aoTeclar);
    const antes = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", aoTeclar);
      document.body.style.overflow = antes;
    };
  }, [cheia, ir]);

  if (total === 0) {
    return (
      <div className="cartao aspect-[4/3] grid place-items-center">
        <span className="olho">Fotos em breve</span>
      </div>
    );
  }

  const Seta = ({ dir, onClick }) => (
    <button
      onClick={onClick}
      aria-label={dir === 1 ? "Próxima foto" : "Foto anterior"}
      className="absolute top-1/2 -translate-y-1/2 grid place-items-center rounded-full"
      style={{
        [dir === 1 ? "right" : "left"]: 10,
        width: 38, height: 38,
        background: "rgba(var(--marca-fundo-rgb), .68)", backdropFilter: "blur(6px)",
        border: "1px solid var(--marca-linha-forte)", color: "#fff",
      }}
    >
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        {dir === 1 ? <path d="m9 18 6-6-6-6" /> : <path d="m15 18-6-6 6-6" />}
      </svg>
    </button>
  );

  return (
    <>
      <div className="flex flex-col gap-2.5 min-w-0">
        <div
          className="relative aspect-[4/3] overflow-hidden rounded-2xl cursor-zoom-in"
          style={{ background: "var(--marca-superficie-2)", border: "1px solid var(--marca-linha)" }}
          onClick={() => setCheia(true)}
        >
          <Image
            src={fotos[atual]}
            alt={`${alt} — foto ${atual + 1} de ${total}`}
            fill
            sizes="(max-width: 1024px) 100vw, 60vw"
            priority={atual === 0}
            className="object-cover"
          />
          {total > 1 && (
            <>
              <Seta dir={-1} onClick={(e) => { e.stopPropagation(); ir(-1); }} />
              <Seta dir={1} onClick={(e) => { e.stopPropagation(); ir(1); }} />
              <span
                className="num absolute bottom-3 right-3 px-2.5 py-1 rounded-md text-[11.5px]"
                style={{ background: "rgba(8,9,12,.72)", color: "#fff", border: "1px solid var(--marca-linha-forte)" }}
              >
                {atual + 1}/{total}
              </span>
            </>
          )}
        </div>

        {total > 1 && (
          <div className="flex gap-2 overflow-x-auto pb-1" role="tablist" aria-label="Fotos do veículo">
            {fotos.map((f, i) => (
              <button
                key={f}
                role="tab"
                aria-selected={i === atual}
                aria-label={`Foto ${i + 1}`}
                onClick={() => setAtual(i)}
                className="relative shrink-0 overflow-hidden rounded-lg"
                style={{
                  width: 84, height: 62,
                  border: `2px solid ${i === atual ? "var(--marca-cor)" : "var(--marca-linha)"}`,
                  opacity: i === atual ? 1 : 0.62,
                  transition: "opacity .15s, border-color .15s",
                }}
              >
                <Image src={f} alt="" fill sizes="84px" className="object-cover" />
              </button>
            ))}
          </div>
        )}
      </div>

      {cheia && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ background: "rgba(var(--marca-fundo-rgb), .94)" }}
          onClick={() => setCheia(false)}
          role="dialog"
          aria-modal="true"
          aria-label={`${alt} — foto ${atual + 1} de ${total}`}
        >
          <button
            onClick={() => setCheia(false)}
            aria-label="Fechar"
            className="absolute top-4 right-4 grid place-items-center rounded-full"
            style={{ width: 40, height: 40, border: "1px solid var(--marca-linha-forte)", color: "#fff" }}
          >
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <path d="M18 6 6 18" /><path d="m6 6 12 12" />
            </svg>
          </button>

          <div className="relative w-full max-w-5xl aspect-[4/3]" onClick={(e) => e.stopPropagation()}>
            <Image src={fotos[atual]} alt={`${alt} — foto ${atual + 1}`} fill sizes="100vw" className="object-contain" />
            {total > 1 && (
              <>
                <Seta dir={-1} onClick={() => ir(-1)} />
                <Seta dir={1} onClick={() => ir(1)} />
              </>
            )}
          </div>
        </div>
      )}
    </>
  );
}
