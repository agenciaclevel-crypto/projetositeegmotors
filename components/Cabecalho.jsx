"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { MARCA, linkWhatsApp } from "../lib/marca.js";
import IconeWhats from "./IconeWhats.jsx";
import { feiraoEncerrado } from "../lib/feirao.js";

/* O símbolo "EG" (branco, recortado do ícone do site anterior) com o
   letreiro "MOTORS" escrito ao lado, na fonte de título. */
function Marca() {
  return (
    <Link href="/" className="flex items-center gap-2.5 shrink-0" aria-label={`${MARCA.nome} — início`}>
      <Image
        src={MARCA.logo.escuro}
        alt=""
        width={MARCA.logo.largura}
        height={MARCA.logo.altura}
        priority
        style={{ height: 26, width: "auto" }}
      />
      <span className="text-tinta uppercase" style={{ fontFamily: "var(--fonte-titulo)", fontWeight: 600, fontSize: 19, letterSpacing: ".16em" }}>{MARCA.logo.letreiro}</span>
    </Link>
  );
}

const LINKS = [
  { href: "/estoque", texto: "Estoque" },
  { href: "/vender", texto: "Venda seu carro" },
  { href: "/agenciamento", texto: "Agenciamento" },
  { href: "/contato", texto: "Contato" },
];

export default function Cabecalho() {
  const [rolou, setRolou] = useState(false);
  const [aberto, setAberto] = useState(false);
  const caminho = usePathname() || "/";
  // "Feirão" fica no menu até o fim do evento (decidido no navegador, pra
  // página estática não guardar o link depois que acabar).
  const [comFeirao, setComFeirao] = useState(false);
  useEffect(() => setComFeirao(!feiraoEncerrado()), []);
  const links = comFeirao ? [{ href: "/feirao", texto: "Feirão", ouro: true }, ...LINKS] : LINKS;
  const atual = (href) => caminho === href || caminho.startsWith(`${href}/`);

  useEffect(() => {
    const aoRolar = () => setRolou(window.scrollY > 8);
    aoRolar();
    window.addEventListener("scroll", aoRolar, { passive: true });
    return () => window.removeEventListener("scroll", aoRolar);
  }, []);

  // Menu aberto no celular trava o fundo, senão a página rola por baixo.
  useEffect(() => {
    document.body.style.overflow = aberto ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [aberto]);

  return (
    <header
      className="sticky top-0 z-40"
      style={{
        background: rolou ? "rgba(var(--marca-fundo-rgb), .86)" : "transparent",
        backdropFilter: rolou ? "blur(12px)" : "none",
        borderBottom: `1px solid ${rolou ? "var(--marca-linha)" : "transparent"}`,
        transition: "background .2s var(--curva), border-color .2s var(--curva)",
      }}
    >
      <div className="max-w-conteudo mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <Marca />

        <nav className="hidden md:flex items-center gap-7" aria-label="Principal">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              aria-current={atual(l.href) ? "page" : undefined}
              className={`text-[13.5px] transition-colors ${atual(l.href) ? "text-tinta font-semibold" : "text-texto hover:text-tinta"}`}
              style={l.ouro ? { color: "var(--marca-cor-texto)", fontWeight: 600 } : undefined}
            >
              {l.texto}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <a
            href={linkWhatsApp()}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden sm:inline-flex items-center gap-2 px-3.5 h-9 rounded-lg text-[13px] font-semibold"
            style={{ background: "var(--marca-cor)", color: "var(--marca-cor-tinta)" }}
          >
            Falar agora
          </a>

          {/* No celular o botão de texto não cabe, mas a primeira tela de
              qualquer página precisa de um caminho pro WhatsApp — o
              flutuante só aparece depois de rolar. */}
          <a
            href={linkWhatsApp()}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Falar no WhatsApp"
            className="sm:hidden grid place-items-center"
            style={{ width: 38, height: 38, borderRadius: 9, background: "var(--marca-cor)", color: "var(--marca-cor-tinta)" }}
          >
            <IconeWhats tamanho={19} />
          </a>

          <button
            onClick={() => setAberto((a) => !a)}
            className="md:hidden grid place-items-center"
            style={{ width: 38, height: 38, borderRadius: 9, border: "1px solid var(--marca-linha)", color: "var(--marca-tinta)" }}
            aria-label={aberto ? "Fechar menu" : "Abrir menu"}
            aria-expanded={aberto}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              {aberto ? <><path d="M18 6 6 18" /><path d="m6 6 12 12" /></> : <><path d="M3 6h18" /><path d="M3 12h18" /><path d="M3 18h18" /></>}
            </svg>
          </button>
        </div>
      </div>

      {aberto && (
        <div className="md:hidden sobe" style={{ background: "var(--marca-fundo)", borderTop: "1px solid var(--marca-linha)" }}>
          <nav className="px-4 py-3 flex flex-col" aria-label="Principal (celular)">
            {links.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                onClick={() => setAberto(false)}
                aria-current={atual(l.href) ? "page" : undefined}
                className={`py-3 text-[15px] ${atual(l.href) ? "text-tinta font-semibold" : "text-texto"}`}
                style={{ borderBottom: "1px solid var(--marca-linha)", ...(l.ouro ? { color: "var(--marca-cor-texto)", fontWeight: 600 } : {}) }}
              >
                {l.texto}
              </Link>
            ))}
            <a
              href={linkWhatsApp()}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 h-11 grid place-items-center rounded-lg text-[14px] font-semibold"
              style={{ background: "var(--marca-cor)", color: "var(--marca-cor-tinta)" }}
            >
              Falar no WhatsApp
            </a>
          </nav>
        </div>
      )}
    </header>
  );
}
