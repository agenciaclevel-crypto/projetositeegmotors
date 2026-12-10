"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { linkWhatsApp } from "../lib/marca.js";
import IconeWhats from "./IconeWhats.jsx";

/* Botão flutuante de WhatsApp. Aparece só depois que a pessoa rolou um
   pouco: no primeiro segundo ela ainda está entendendo onde chegou, e um
   balão saltando na cara é o jeito mais rápido de parecer spam.

   Na ficha do carro, no celular, quem manda é a barra fixa com o preço e
   o "Tenho interesse" (BarraFicha) — dois botões no mesmo canto brigam
   entre si, então aqui ele se esconde. */
export default function BotaoWhats({ mensagem }) {
  const [visivel, setVisivel] = useState(false);
  const caminho = usePathname();
  const naFicha = /^\/estoque\/.+/.test(caminho || "");

  useEffect(() => {
    const aoRolar = () => setVisivel(window.scrollY > 420);
    aoRolar();
    window.addEventListener("scroll", aoRolar, { passive: true });
    return () => window.removeEventListener("scroll", aoRolar);
  }, []);

  return (
    <a
      href={linkWhatsApp(mensagem)}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Falar no WhatsApp"
      className={`fixed z-40 items-center gap-2.5 rounded-full font-semibold ${naFicha ? "hidden lg:flex" : "flex"}`}
      style={{
        right: 16,
        bottom: 16,
        height: 52,
        paddingInline: 18,
        background: "#25D366",
        color: "#06281A",
        fontSize: 14,
        boxShadow: "0 10px 30px -8px rgba(37,211,102,.5)",
        opacity: visivel ? 1 : 0,
        transform: visivel ? "none" : "translateY(14px)",
        pointerEvents: visivel ? "auto" : "none",
        transition: "opacity .25s var(--curva), transform .25s var(--curva)",
      }}
    >
      <IconeWhats tamanho={20} />
      WhatsApp
    </a>
  );
}
