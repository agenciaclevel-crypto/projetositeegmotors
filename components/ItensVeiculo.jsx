/* Itens da unidade, a partir da descrição do CRM (ver lib/opcionais.js).
   Procedência vem na frente, com check (único dono, revisões, garantia:
   é o que mais pesa num seminovo); os equipamentos vêm em etiquetas, os
   mais desejados primeiro. Com muita coisa, mostra os primeiros e o resto
   abre por um <details>, sem JavaScript. */
const VISIVEIS = 14;

function Etiquetas({ lista, className = "" }) {
  return (
    <ul className={`flex flex-wrap gap-2 ${className}`}>
      {lista.map((item) => (
        <li
          key={item}
          className="px-2.5 py-1.5 rounded-md text-[12.5px] leading-tight text-texto"
          style={{ border: "1px solid var(--marca-linha)", background: "var(--marca-fundo)" }}
        >
          {item}
        </li>
      ))}
    </ul>
  );
}

export default function ItensVeiculo({ procedencia = [], itens = [] }) {
  if (!procedencia.length && !itens.length) return null;
  const primeiros = itens.slice(0, VISIVEIS);
  const resto = itens.slice(VISIVEIS);

  return (
    <section className="cartao p-4 sm:p-5">
      <div className="olho mb-3">{procedencia.length ? "Procedência e itens" : "Itens desta unidade"}</div>

      {procedencia.length > 0 && (
        <ul
          className={`flex flex-wrap gap-x-5 gap-y-2.5 ${itens.length ? "pb-4 mb-4" : ""}`}
          style={itens.length ? { borderBottom: "1px solid var(--marca-linha)" } : undefined}
        >
          {procedencia.map((p) => (
            <li key={p} className="inline-flex items-center gap-2 text-[13.5px] font-medium text-tinta">
              <span
                aria-hidden
                className="grid place-items-center shrink-0"
                style={{ width: 18, height: 18, borderRadius: "999px", background: "var(--marca-cor-suave)", color: "var(--marca-cor-texto)" }}
              >
                <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6 9 17l-5-5" /></svg>
              </span>
              {p}
            </li>
          ))}
        </ul>
      )}

      {primeiros.length > 0 && <Etiquetas lista={primeiros} />}

      {resto.length > 0 && (
        <details className="group">
          <summary
            className="inline-flex items-center mt-3 cursor-pointer list-none text-[13px] font-semibold group-open:hidden [&::-webkit-details-marker]:hidden"
            style={{ color: "var(--marca-cor-texto)" }}
          >
            Ver mais {resto.length} {resto.length === 1 ? "item" : "itens"}
          </summary>
          <Etiquetas lista={resto} className="mt-2" />
        </details>
      )}
    </section>
  );
}
