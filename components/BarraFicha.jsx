import IconeWhats from "./IconeWhats.jsx";

/* Barra fixa no rodapé da ficha, só no celular (some em telas grandes,
   onde a coluna da direita já é fixa). Preço à esquerda, ação à direita —
   a pessoa rola as fotos e o "Tenho interesse" nunca sai da tela. */
export default function BarraFicha({ preco, href }) {
  return (
    <div
      className="lg:hidden fixed inset-x-0 bottom-0 z-40 px-4 py-3 flex items-center justify-between gap-3"
      style={{
        background: "rgba(var(--marca-fundo-rgb), .92)",
        backdropFilter: "blur(12px)",
        borderTop: "1px solid var(--marca-linha)",
        paddingBottom: "max(12px, env(safe-area-inset-bottom))",
      }}
    >
      <div className="min-w-0">
        <div className="olho" style={{ fontSize: 9.5 }}>À vista</div>
        <div className="num font-bold text-tinta truncate" style={{ fontSize: 19, letterSpacing: "-.02em" }}>{preco}</div>
      </div>
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className="h-11 px-4 inline-flex items-center gap-2 rounded-xl font-semibold text-[14px] shrink-0"
        style={{ background: "var(--marca-cor)", color: "var(--marca-cor-tinta)" }}
      >
        <IconeWhats tamanho={18} />
        Tenho interesse
      </a>
    </div>
  );
}
