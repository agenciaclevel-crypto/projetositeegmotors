import Link from "next/link";
import { linkWhatsApp } from "../lib/marca.js";

export default function NaoEncontrado() {
  return (
    <div className="max-w-conteudo mx-auto px-4 sm:px-6 py-28 text-center">
      <div className="olho mb-3">Página não encontrada</div>
      <h1 className="font-titulo font-bold text-tinta" style={{ fontSize: "clamp(24px, 4vw, 34px)", letterSpacing: "-.025em" }}>
        Esse carro pode ter sido vendido
      </h1>
      <p className="text-[14px] text-suave mt-3 max-w-md mx-auto">
        O estoque muda toda semana. Veja o que está no pátio agora ou diga o que procura.
      </p>
      <div className="flex flex-wrap items-center justify-center gap-3 mt-7">
        <Link href="/estoque" className="inline-flex items-center h-12 px-6 rounded-xl font-semibold text-[14.5px]" style={{ background: "var(--marca-cor)", color: "var(--marca-cor-tinta)" }}>
          Ver o estoque
        </Link>
        <a href={linkWhatsApp("Olá! Vi um carro no site que não está mais lá. Pode me ajudar?")} target="_blank" rel="noopener noreferrer" className="inline-flex items-center h-12 px-6 rounded-xl font-semibold text-[14.5px] text-tinta" style={{ border: "1px solid var(--marca-linha-forte)" }}>
          Falar no WhatsApp
        </a>
      </div>
    </div>
  );
}
