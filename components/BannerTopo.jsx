"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";

/* Banners que o gestor sobe no CRM (Site da loja › Vitrine do site). Giram
   a cada 5 s no topo da home; param quando a pessoa passa o mouse ou pediu
   menos movimento no sistema. O link é opcional e pode ser um filtro do
   próprio estoque (/estoque?precoMax=100000) ou um endereço de fora. */

const INTERVALO = 5000;

export default function BannerTopo({ banners }) {
  const [atual, setAtual] = useState(0);
  const [parado, setParado] = useState(false);
  const total = banners?.length || 0;

  useEffect(() => {
    if (total < 2 || parado) return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => setAtual((i) => (i + 1) % total), INTERVALO);
    return () => clearInterval(t);
  }, [total, parado]);

  if (!total) return null;

  return (
    <section
      className="max-w-conteudo mx-auto px-4 sm:px-6 pt-5"
      aria-roledescription="carrossel"
      aria-label="Destaques da loja"
      onMouseEnter={() => setParado(true)}
      onMouseLeave={() => setParado(false)}
    >
      <div className="relative overflow-hidden rounded-2xl" style={{ aspectRatio: "16 / 5", minHeight: 150, background: "var(--marca-superficie-2)" }}>
        {banners.map((b, i) => {
          const visivel = i === atual;
          const corpo = (
            <>
              <Image src={b.imagem} alt={b.titulo || ""} fill sizes="(max-width: 1280px) 100vw, 1280px" priority={i === 0} className="object-cover" />
              {b.titulo && (
                <span
                  className="absolute left-4 bottom-4 sm:left-6 sm:bottom-6 max-w-[80%] font-titulo font-bold px-3 py-1.5 rounded-lg"
                  style={{ fontSize: "clamp(15px, 2.4vw, 24px)", background: "rgba(0,0,0,.55)", color: "#fff", letterSpacing: "-.01em" }}
                >
                  {b.titulo}
                </span>
              )}
            </>
          );
          const estilo = { opacity: visivel ? 1 : 0, transition: "opacity .6s ease", pointerEvents: visivel ? "auto" : "none" };
          if (!b.link) return <div key={b.imagem} className="absolute inset-0" style={estilo} aria-hidden={!visivel}>{corpo}</div>;
          const fora = /^https?:\/\//.test(b.link);
          return fora ? (
            <a key={b.imagem} href={b.link} target="_blank" rel="noopener noreferrer" className="absolute inset-0" style={estilo}
              aria-hidden={!visivel} tabIndex={visivel ? 0 : -1}>{corpo}</a>
          ) : (
            <Link key={b.imagem} href={b.link} className="absolute inset-0" style={estilo} aria-hidden={!visivel} tabIndex={visivel ? 0 : -1}>{corpo}</Link>
          );
        })}

        {total > 1 && (
          <div className="absolute right-3 bottom-3 flex gap-1.5">
            {banners.map((b, i) => (
              <button
                key={b.imagem}
                type="button"
                onClick={() => setAtual(i)}
                aria-label={`Mostrar destaque ${i + 1} de ${total}`}
                aria-current={i === atual}
                className="h-2 rounded-full transition-all"
                style={{ width: i === atual ? 22 : 8, background: i === atual ? "#fff" : "rgba(255,255,255,.55)" }}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
