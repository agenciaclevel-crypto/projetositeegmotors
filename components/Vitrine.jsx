"use client";

import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import CartaoVeiculo from "./CartaoVeiculo.jsx";
import { linkWhatsApp } from "../lib/marca.js";
import { FAIXAS } from "../lib/estoque.js";

const completo = (v) => Number(Boolean(v.foto_principal) && Number(v.preco) > 0);

/* Vitrine com filtros no cliente.

   Filtrar no navegador e não no servidor é decisão consciente: o estoque
   de uma revenda cabe todo na primeira carga (dezenas, não milhares), e
   assim cada clique de filtro é instantâneo em vez de esperar rede — que
   é exatamente onde o site antigo fazia a pessoa desistir. Se um dia uma
   loja passar de ~500 unidades, isso vira filtro no endpoint.

   O filtro de marca vive na URL (?marca=FIAT): a home linka pra ele, o
   botão voltar respeita e a pessoa consegue mandar o link filtrado pro
   WhatsApp. Ler a URL aqui, no cliente, é o que deixa a página /estoque
   estática — pelo servidor ela seria renderizada a cada acesso. */

const ORDENS = [
  { id: "recentes", rotulo: "Mais recentes" },
  { id: "barato", rotulo: "Menor preço" },
  { id: "caro", rotulo: "Maior preço" },
  { id: "km", rotulo: "Menor km" },
];

// Acima disso os chips de marca viram um select no celular: 14 chips
// numa linha rolando de lado escondem metade das marcas.
const MAX_CHIPS_CELULAR = 8;

function Chip({ ativo, children, ...resto }) {
  return (
    <button
      type="button"
      aria-pressed={ativo}
      className="h-9 px-3.5 rounded-lg text-[13px] whitespace-nowrap transition-colors"
      style={{
        border: `1px solid ${ativo ? "var(--marca-cor-borda)" : "var(--marca-linha)"}`,
        background: ativo ? "var(--marca-cor-suave)" : "var(--marca-superficie)",
        color: ativo ? "var(--marca-tinta)" : "var(--marca-texto)",
        fontWeight: ativo ? 600 : 400,
      }}
      {...resto}
    >
      {children}
    </button>
  );
}

const estiloCampo = { background: "var(--marca-superficie)", border: "1px solid var(--marca-linha)" };

export default function Vitrine({ veiculos, fin = null }) {
  const params = useSearchParams();
  // Link de banner pode abrir o estoque já filtrado: ?precoMax=100000, ?precoMin=50000.
  const [precoMin, setPrecoMin] = useState(() => Number(params.get("precoMin")) || 0);
  const [precoMax, setPrecoMax] = useState(() => Number(params.get("precoMax")) || 0);
  const [busca, setBusca] = useState("");
  const [marca, setMarca] = useState(() => params.get("marca") || null);
  const [faixa, setFaixa] = useState(() => params.get("faixa") || null);
  const [ordem, setOrdem] = useState("recentes");

  // Filtro na URL, sem navegação: replaceState não recarrega nem empilha
  // histórico a cada clique.
  useEffect(() => {
    const q = new URLSearchParams();
    if (marca) q.set("marca", marca);
    if (faixa) q.set("faixa", faixa);
    if (precoMin) q.set("precoMin", String(precoMin));
    if (precoMax) q.set("precoMax", String(precoMax));
    const alvo = q.toString() ? `?${q}` : window.location.pathname;
    if (window.location.search !== (q.toString() ? `?${q}` : "")) window.history.replaceState(null, "", alvo);
  }, [marca, faixa, precoMin, precoMax]);

  const marcas = useMemo(() => {
    const c = {};
    for (const v of veiculos) if (v.marca) c[v.marca] = (c[v.marca] || 0) + 1;
    return Object.entries(c).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
  }, [veiculos]);

  const faixasComCarro = useMemo(
    () => FAIXAS.filter((f) => veiculos.some((v) => Number(v.preco) >= f.min && Number(v.preco) < f.max)),
    [veiculos],
  );

  const lista = useMemo(() => {
    const termo = busca.trim().toLowerCase();
    let r = veiculos.filter((v) => {
      if (marca && v.marca !== marca) return false;
      if (precoMin && !(Number(v.preco) >= precoMin)) return false;
      if (precoMax && !(Number(v.preco) > 0 && Number(v.preco) <= precoMax)) return false;
      if (faixa) {
        const f = FAIXAS.find((x) => x.id === faixa);
        const p = Number(v.preco) || 0;
        if (f && !(p >= f.min && p < f.max)) return false;
      }
      if (termo) {
        const alvo = `${v.titulo} ${v.marca} ${v.modelo} ${v.versao || ""} ${v.ano || ""}`.toLowerCase();
        // Cada palavra da busca precisa aparecer: "onix 2013" não pode
        // trazer todo Onix e todo carro 2013.
        if (!termo.split(/\s+/).every((t) => alvo.includes(t))) return false;
      }
      return true;
    });

    const copia = [...r];
    if (ordem === "barato") copia.sort((a, b) => (Number(a.preco) || Infinity) - (Number(b.preco) || Infinity));
    else if (ordem === "caro") copia.sort((a, b) => (Number(b.preco) || 0) - (Number(a.preco) || 0));
    else if (ordem === "km") copia.sort((a, b) => (Number(a.km) > 0 ? Number(a.km) : Infinity) - (Number(b.km) > 0 ? Number(b.km) : Infinity));
    // "Mais recentes": cadastro completo (foto e preço) primeiro, depois destaque e data.
    else copia.sort((a, b) => completo(b) - completo(a) || Number(b.destaque) - Number(a.destaque) || new Date(b.atualizado_em) - new Date(a.atualizado_em) || (Number(b.ano_modelo) || 0) - (Number(a.ano_modelo) || 0));
    return copia;
  }, [veiculos, busca, marca, faixa, ordem, precoMin, precoMax]);

  const filtrando = !!(busca || marca || faixa || precoMin || precoMax);
  const muitasMarcas = marcas.length > MAX_CHIPS_CELULAR;
  const limpar = () => { setBusca(""); setMarca(null); setFaixa(null); setPrecoMin(0); setPrecoMax(0); };
  const milReais = (n) => `R$ ${Math.round(n / 1000).toLocaleString("pt-BR")} mil`;
  const rotuloPreco = precoMin && precoMax ? `${milReais(precoMin)} a ${milReais(precoMax)}`
    : precoMax ? `até ${milReais(precoMax)}` : precoMin ? `a partir de ${milReais(precoMin)}` : null;

  const chipsFaixa = faixasComCarro.map((f) => (
    <Chip key={f.id} ativo={faixa === f.id} onClick={() => setFaixa(faixa === f.id ? null : f.id)}>
      {f.rotulo}
    </Chip>
  ));

  return (
    <>
      <div className="flex flex-col gap-3 mb-6">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <svg
              className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              width="15" height="15" viewBox="0 0 24 24" fill="none"
              stroke="var(--marca-texto-suave)" strokeWidth="2" strokeLinecap="round" aria-hidden
            >
              <circle cx="11" cy="11" r="8" /><path d="m21 21-4.3-4.3" />
            </svg>
            <input
              type="search"
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
              placeholder="Buscar por marca, modelo ou ano"
              aria-label="Buscar no estoque"
              className="w-full h-11 pl-10 pr-3 rounded-xl text-[14px] text-tinta outline-none"
              style={estiloCampo}
            />
          </div>

          <label className="sr-only" htmlFor="ordem">Ordenar</label>
          <select
            id="ordem"
            value={ordem}
            onChange={(e) => setOrdem(e.target.value)}
            className="h-11 px-3.5 rounded-xl text-[13.5px] text-tinta outline-none cursor-pointer sm:w-52"
            style={estiloCampo}
          >
            {ORDENS.map((o) => <option key={o.id} value={o.id}>{o.rotulo}</option>)}
          </select>
        </div>

        {/* Celular com muitas marcas: select de marca + chips de preço. */}
        {muitasMarcas && (
          <div className="sm:hidden flex flex-col gap-2">
            <label className="sr-only" htmlFor="marca">Marca</label>
            <select
              id="marca"
              value={marca || ""}
              onChange={(e) => setMarca(e.target.value || null)}
              className="h-11 px-3.5 rounded-xl text-[13.5px] text-tinta outline-none cursor-pointer"
              style={estiloCampo}
            >
              <option value="">Todas as marcas ({veiculos.length})</option>
              {marcas.map(([m, n]) => <option key={m} value={m}>{m} ({n})</option>)}
            </select>
            <div className="flex gap-2 overflow-x-auto pb-1 -mx-4 px-4">
              <Chip ativo={!faixa} onClick={() => setFaixa(null)}>Qualquer preço</Chip>
              {chipsFaixa}
            </div>
          </div>
        )}

        <div className={`flex gap-2 overflow-x-auto pb-1 -mx-4 px-4 sm:mx-0 sm:px-0 sm:flex-wrap ${muitasMarcas ? "max-sm:hidden" : ""}`}>
          <Chip ativo={!marca && !faixa && !rotuloPreco} onClick={() => { setMarca(null); setFaixa(null); setPrecoMin(0); setPrecoMax(0); }}>Tudo</Chip>
          {rotuloPreco && (
            <Chip ativo onClick={() => { setPrecoMin(0); setPrecoMax(0); }}>
              {rotuloPreco} <span aria-hidden className="opacity-70">✕</span>
            </Chip>
          )}
          {marcas.map(([m, n]) => (
            <Chip key={m} ativo={marca === m} onClick={() => setMarca(marca === m ? null : m)}>
              {m} <span className="num text-[11px] opacity-60">{n}</span>
            </Chip>
          ))}
          {chipsFaixa}
        </div>

        <div className="flex items-center justify-between gap-3">
          <p className="text-[12.5px] text-suave" aria-live="polite">
            {lista.length} {lista.length === 1 ? "veículo" : "veículos"}
            {filtrando && ` de ${veiculos.length}`}
          </p>
          {filtrando && (
            <button onClick={limpar} className="text-[12.5px] font-semibold" style={{ color: "var(--marca-cor-texto)" }}>
              Limpar filtros
            </button>
          )}
        </div>
      </div>

      {lista.length === 0 ? (
        <div className="cartao p-10 text-center">
          <p className="font-titulo font-semibold text-tinta text-[16px]">Nada com esse filtro</p>
          <p className="text-[13px] text-suave mt-1.5 max-w-sm mx-auto">
            O pátio muda toda semana. Diga o que procura e a gente avisa quando entrar.
          </p>
          <a
            href={linkWhatsApp(`Olá! Procuro ${[marca, busca].filter(Boolean).join(" ") || "um carro"} e não achei no site.`)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center h-11 px-5 mt-5 rounded-xl font-semibold text-[13.5px]"
            style={{ background: "var(--marca-cor)", color: "var(--marca-cor-tinta)" }}
          >
            Pedir no WhatsApp
          </a>
        </div>
      ) : (
        <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {lista.map((v, i) => <CartaoVeiculo key={v.id} veiculo={v} prioridade={i < 4} fin={fin} />)}
        </div>
      )}
    </>
  );
}
