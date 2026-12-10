/* Faixa de confiança da home: a nota da loja no Google e os selos que o
   gestor marcou no CRM (Site da loja › Vitrine do site). Sem nota nem selo,
   não aparece nada — o site nunca inventa prova social. */

function Estrelas({ nota }) {
  const cheias = Math.round(nota);
  return (
    <span aria-hidden className="inline-flex gap-0.5" style={{ color: "#F5B301" }}>
      {[1, 2, 3, 4, 5].map((i) => (
        <svg key={i} width="14" height="14" viewBox="0 0 24 24" fill={i <= cheias ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2">
          <path d="M12 2l3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21l1.2-6.8-5-4.9 6.9-1z" />
        </svg>
      ))}
    </span>
  );
}

export default function ConfiancaDaLoja({ google, selos }) {
  if (!google && !(selos && selos.length)) return null;
  const nota = google ? google.nota.toLocaleString("pt-BR", { minimumFractionDigits: 1, maximumFractionDigits: 1 }) : null;

  const blocoGoogle = google && (
    <div className="flex items-center gap-3">
      <span className="font-titulo font-bold text-tinta num" style={{ fontSize: 26, letterSpacing: "-.02em" }}>{nota}</span>
      <span className="flex flex-col">
        <Estrelas nota={google.nota} />
        <span className="text-[12px] text-suave">
          <span className="num">{google.avaliacoes.toLocaleString("pt-BR")}</span> avaliações no Google
        </span>
      </span>
    </div>
  );

  return (
    <section className="max-w-conteudo mx-auto px-4 sm:px-6 pb-10">
      <div className="cartao p-4 sm:p-5 flex flex-col md:flex-row md:items-center gap-4 md:gap-8">
        {google && (google.url ? (
          <a href={google.url} target="_blank" rel="noopener noreferrer" className="shrink-0 hover:opacity-85 transition-opacity" aria-label={`Nota ${nota} no Google, ver avaliações`}>
            {blocoGoogle}
          </a>
        ) : <div className="shrink-0">{blocoGoogle}</div>)}

        {selos?.length > 0 && (
          <ul className="grid gap-3 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 flex-1" style={google ? { borderLeft: "none" } : undefined}>
            {selos.map((s) => (
              <li key={s.id} className="flex items-start gap-2.5">
                <span aria-hidden className="mt-0.5 w-5 h-5 rounded-full grid place-items-center shrink-0" style={{ background: "var(--marca-cor-suave)", color: "var(--marca-cor-texto)" }}>
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><path d="M5 12l5 5L20 7" /></svg>
                </span>
                <span>
                  <span className="block text-[13px] font-semibold text-tinta">{s.titulo}</span>
                  <span className="block text-[12px] text-suave">{s.texto}</span>
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
