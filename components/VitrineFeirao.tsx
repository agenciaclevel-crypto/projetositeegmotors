"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Car, Check, Search } from "lucide-react";

export type CarroFeirao = {
  id: string;
  slug: string;
  marca: string;
  nome: string;
  versao: string | null;
  ano: string;
  km: string;
  cambio: string | null;
  preco: string;
  foto: string | null;
};

/** Nome do aviso que a vitrine manda para o formulário quando a pessoa escolhe um carro. */
export const EVENTO_CARRO = "feirao:carro";

const OURO = "linear-gradient(100deg, #A87E36 0%, #F0DDA2 42%, #C7A25C 68%, #9A742F 100%)";
const F = "font-[family-name:var(--fonte-feirao)] italic uppercase";

/**
 * Todo o estoque da loja na página do feirão. Tocar num carro já o escolhe no
 * formulário de cadastro e leva a pessoa até lá.
 */
export default function VitrineFeirao({ carros }: { carros: CarroFeirao[] }) {
  const [busca, setBusca] = useState("");
  const [marca, setMarca] = useState("");
  const [escolhido, setEscolhido] = useState("");

  const marcas = useMemo(() => [...new Set(carros.map((c) => c.marca))].sort((a, b) => a.localeCompare(b)), [carros]);

  const lista = useMemo(() => {
    const termo = busca.trim().toLowerCase();
    return carros.filter(
      (c) =>
        (!marca || c.marca === marca) &&
        (!termo || `${c.nome} ${c.versao ?? ""} ${c.ano}`.toLowerCase().includes(termo)),
    );
  }, [carros, busca, marca]);

  // O formulário também pode trocar o carro (pelo seletor): a vitrine acompanha.
  useEffect(() => {
    const ouvir = (e: Event) => setEscolhido((e as CustomEvent<{ id: string }>).detail?.id ?? "");
    window.addEventListener(EVENTO_CARRO, ouvir);
    return () => window.removeEventListener(EVENTO_CARRO, ouvir);
  }, []);

  function escolher(id: string) {
    window.dispatchEvent(new CustomEvent(EVENTO_CARRO, { detail: { id, origem: "vitrine" } }));
    document.getElementById("cadastro")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <div>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <label className="relative block sm:w-[300px]">
          <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-inkFaint" />
          <input
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            placeholder="Buscar modelo"
            className="w-full rounded-full border border-linha bg-bg1 py-2.5 pl-9 pr-4 text-sm text-ink outline-none focus:border-ouro"
          />
        </label>
        {marcas.length > 1 && (
          <div className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
            {["", ...marcas].map((m) => (
              <button key={m || "todas"} type="button" onClick={() => setMarca(m)}
                className={`shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors ${marca === m ? "border-ouro bg-ouro/10 text-ink" : "border-linha text-inkDim hover:border-inkFaint"}`}>
                {m || "Todas"}
              </button>
            ))}
          </div>
        )}
      </div>

      <p className="mt-4 font-mono text-[11px] tracking-[0.12em] text-inkFaint">
        {lista.length} {lista.length === 1 ? "CARRO" : "CARROS"} · TOQUE NO SEU PARA ESCOLHER
      </p>

      <div className="mt-4 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
        {lista.map((c, i) => {
          const ativo = escolhido === c.id;
          return (
            <div key={c.id}
              className={`flex flex-col overflow-hidden rounded-lg border bg-card transition-colors ${ativo ? "border-ouro shadow-[0_0_0_1px_#C7A25C,0_0_28px_rgba(199,162,92,.25)]" : "border-linha hover:border-ouro/60"}`}>
              <button type="button" onClick={() => escolher(c.id)} data-rastreio="feirao-escolher-carro"
                aria-pressed={ativo} className="flex flex-1 flex-col text-left">
                <span className="relative block aspect-[4/3] w-full overflow-hidden bg-bg1">
                  {c.foto ? (
                    <Image src={c.foto} alt={`${c.nome} ${c.versao ?? ""}`} fill loading={i < 4 ? "eager" : "lazy"}
                      sizes="(max-width:768px) 50vw, (max-width:1024px) 33vw, 280px" className="object-cover" />
                  ) : (
                    <span className="flex h-full items-center justify-center"><Car size={30} strokeWidth={1} className="text-ouro/30" /></span>
                  )}
                  {ativo && (
                    <span className="absolute left-2 top-2 flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold text-[#0E0F13]" style={{ background: OURO }}>
                      <Check size={13} strokeWidth={3} /> Escolhido
                    </span>
                  )}
                </span>
                <span className="flex flex-1 flex-col p-3">
                  <span className={`${F} text-[19px] font-extrabold leading-[1.05] sm:text-[21px]`}>{c.nome}</span>
                  <span className="mt-0.5 line-clamp-1 min-h-[16px] text-[11px] text-inkDim">{c.versao}</span>
                  <span className="mt-1.5 font-mono text-[10px] tracking-[0.02em] text-inkFaint">
                    {c.ano} · {c.km}{c.cambio ? ` · ${c.cambio}` : ""}
                  </span>
                  <span className={`${F} mt-2 text-[24px] font-black leading-none text-ouro`}>{c.preco}</span>
                  <span
                    className={`${F} mt-3 block rounded-full py-1.5 text-center text-[15px] font-extrabold tracking-[0.03em] ${ativo ? "border border-ouro text-ouro" : "text-[#0E0F13]"}`}
                    style={ativo ? undefined : { background: OURO }}>
                    {ativo ? "Escolhido" : "Quero este"}
                  </span>
                </span>
              </button>
              <Link href={`/veiculo/${c.slug}`} target="_blank" data-rastreio="feirao-ver-fotos"
                className="border-t border-linha py-2 text-center text-[11px] text-inkDim hover:text-ouro">
                Ver fotos e detalhes
              </Link>
            </div>
          );
        })}
      </div>

      {lista.length === 0 && (
        <p className="mt-8 rounded-lg border border-linha bg-card p-6 text-center text-sm text-inkDim">
          Nenhum carro com esse filtro. Limpe a busca ou cadastre-se sem escolher: a gente te ajuda na loja.
        </p>
      )}
    </div>
  );
}
