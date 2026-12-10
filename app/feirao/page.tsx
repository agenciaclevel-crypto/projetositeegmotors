import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, CalendarDays, Clock, MapPin, Percent, Trophy, CalendarClock, Coffee, UtensilsCrossed, BadgeCheck } from "lucide-react";
import { getLoja, getVeiculos } from "@/lib/supabase";
import { enderecoCompleto } from "@/lib/seo";
import { FEIRAO } from "@/lib/feirao";
import FormFeirao from "@/components/FormFeirao";
import VeiculoCard from "@/components/VeiculoCard";

export const revalidate = 300;

const TITULO = "Feirão de Fim de Ano — 18 a 20 de dezembro";
const DESCRICAO =
  "Feirão de Fim de Ano na EG Motors: taxa a partir de 1,2%, 1ª parcela depois do Carnaval e quem compra concorre a uma Kawasaki Ninja 500. Cadastre-se e garanta seu atendimento.";

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: TITULO,
    description: DESCRICAO,
    alternates: { canonical: "/feirao" },
    openGraph: { title: `EG Motors · ${TITULO}`, description: DESCRICAO, url: "/feirao", type: "website" },
  };
}

const ICONES_COND = [Percent, CalendarClock, Trophy];
const ICONES_ATR = [Coffee, UtensilsCrossed, BadgeCheck];

export default async function Feirao() {
  const loja = await getLoja();
  const veiculos = await getVeiculos(loja.id);
  const destaques = [...veiculos].sort((a, b) => Number(b.destaque) - Number(a.destaque)).slice(0, 6);
  const opcoes = veiculos.map((v) => ({
    id: v.id,
    nome: `${v.marca} ${v.modelo}${v.versao ? ` ${v.versao}` : ""} ${v.ano_fabricacao}/${v.ano_modelo}`.replace(/\s+/g, " ").trim(),
  }));
  const endereco = enderecoCompleto(loja);
  const rota = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(endereco)}`;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "SaleEvent",
    name: `${FEIRAO.nome} ${loja.nome}`,
    startDate: `${FEIRAO.inicio}T08:00:00-03:00`,
    endDate: `${FEIRAO.fim}T20:00:00-03:00`,
    eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
    eventStatus: "https://schema.org/EventScheduled",
    description: DESCRICAO,
    location: { "@type": "Place", name: loja.nome, address: endereco },
    organizer: { "@type": "AutoDealer", name: loja.nome },
  };

  return (
    <main>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      {/* ---------- topo ---------- */}
      <section className="relative overflow-hidden border-b border-linha">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(900px 420px at 85% -10%, rgba(199,162,92,.22), transparent 60%), radial-gradient(600px 300px at -10% 110%, rgba(199,162,92,.10), transparent 60%)",
          }}
        />
        <div aria-hidden className="pointer-events-none absolute -right-24 top-10 hidden select-none font-display text-[260px] leading-none text-ouro/[0.05] lg:block">
          2027
        </div>

        <div className="relative mx-auto grid max-w-[1180px] items-start gap-12 px-5 py-14 lg:grid-cols-[1.05fr_.95fr] lg:py-20">
          <div className="sobe">
            <div className="mb-4 flex items-center gap-3">
              <span className="h-px w-[26px] bg-ouro" />
              <span className="text-xs font-semibold uppercase tracking-[0.2em] text-ouro">EG Motors · Natal</span>
            </div>
            <h1 className="font-display text-[clamp(44px,8vw,86px)] uppercase leading-[0.92] tracking-[0.01em]">
              Feirão de <span className="text-ouro">Fim de Ano</span>
            </h1>

            <div className="mt-7 grid grid-cols-3 gap-2 sm:flex sm:flex-wrap sm:gap-2.5">
              {FEIRAO.dias.map((d) => (
                <div key={d.data} className="flex flex-col items-start gap-1 rounded border border-linha bg-bg1/80 px-3 py-2.5 sm:flex-row sm:items-center sm:gap-3 sm:px-4">
                  <span className="font-display text-3xl leading-none text-ouro">{d.dia}</span>
                  <span className="text-xs uppercase leading-tight tracking-[0.12em] text-inkDim">
                    {d.semana}
                    <br />
                    <span className="font-mono text-[10px] text-inkFaint">{d.abre}–{d.fecha}</span>
                  </span>
                </div>
              ))}
            </div>
            <p className="mt-3 font-mono text-[11px] tracking-[0.12em] text-inkFaint">DEZEMBRO · 2026</p>
            <a href="#cadastro" data-rastreio="feirao-cta-topo"
              className="mt-6 inline-block w-full rounded bg-ouro px-6 py-3.5 text-center text-sm font-semibold uppercase tracking-[0.06em] text-bg0 lg:hidden">
              Garantir meu atendimento
            </a>

            <ul className="mt-9 space-y-4">
              {FEIRAO.condicoes.map((c, i) => {
                const Icone = ICONES_COND[i];
                return (
                  <li key={c.titulo} className="flex items-start gap-4">
                    <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-ouro/40 bg-ouro/10 text-ouro">
                      <Icone size={20} />
                    </span>
                    <span>
                      <span className="block font-display text-xl uppercase tracking-[0.02em]">{c.titulo}</span>
                      <span className="text-sm text-inkDim">{c.texto}</span>
                    </span>
                  </li>
                );
              })}
            </ul>
            <p className="mt-6 text-[11px] leading-relaxed text-inkFaint">{FEIRAO.ressalva}</p>
          </div>

          <div id="cadastro" className="scroll-mt-28 lg:sticky lg:top-28">
            <FormFeirao lojaId={loja.id} carros={opcoes} />
          </div>
        </div>
      </section>

      {/* ---------- o que vai ter ---------- */}
      <section className="mx-auto max-w-[1180px] px-5 py-16">
        <div className="mb-3.5 flex items-center gap-3">
          <span className="h-px w-[26px] bg-ouro" />
          <span className="text-xs font-semibold uppercase tracking-[0.18em] text-ouro">Nos três dias</span>
        </div>
        <h2 className="font-display text-[clamp(28px,4vw,40px)] uppercase leading-tight">O que te espera na loja</h2>
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {FEIRAO.atrativos.map((a, i) => {
            const Icone = ICONES_ATR[i];
            return (
              <div key={a.titulo} className="rounded border border-linha bg-card p-6">
                <Icone className="text-ouro" size={26} />
                <p className="mt-4 font-display text-xl uppercase">{a.titulo}</p>
                <p className="mt-1.5 text-sm leading-relaxed text-inkDim">{a.texto}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* ---------- estoque ---------- */}
      {destaques.length > 0 && (
        <section className="border-y border-linha bg-bg1">
          <div className="mx-auto max-w-[1180px] px-5 py-16">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <div className="mb-3.5 flex items-center gap-3">
                  <span className="h-px w-[26px] bg-ouro" />
                  <span className="text-xs font-semibold uppercase tracking-[0.18em] text-ouro">No feirão</span>
                </div>
                <h2 className="font-display text-[clamp(28px,4vw,40px)] uppercase leading-tight">Destaques do estoque</h2>
              </div>
              <Link href="/" className="flex items-center gap-2 text-sm font-medium text-ouro hover:text-ouroClaro">
                Ver estoque completo ({veiculos.length}) <ArrowRight size={16} />
              </Link>
            </div>
            <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {destaques.map((v, i) => (
                <VeiculoCard key={v.id} v={v} indice={i} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ---------- onde ---------- */}
      <section className="mx-auto max-w-[1180px] px-5 py-16">
        <div className="grid gap-8 rounded border border-linha bg-card p-7 md:grid-cols-[1fr_auto] md:items-center md:p-10">
          <div>
            <h2 className="font-display text-[clamp(26px,3.6vw,36px)] uppercase leading-tight">
              Te esperamos de <span className="text-ouro">18 a 20/12</span>
            </h2>
            <div className="mt-5 space-y-2.5 text-sm text-inkDim">
              <p className="flex items-start gap-2.5"><MapPin size={17} className="mt-0.5 shrink-0 text-ouro" /> {endereco}</p>
              <p className="flex items-center gap-2.5"><CalendarDays size={17} className="shrink-0 text-ouro" /> Sexta, sábado e domingo</p>
              <p className="flex items-center gap-2.5"><Clock size={17} className="shrink-0 text-ouro" /> Das 8h às 20h</p>
            </div>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row md:flex-col">
            <a href="#cadastro" data-rastreio="feirao-cta-rodape"
              className="rounded bg-ouro px-6 py-3.5 text-center text-sm font-semibold uppercase tracking-[0.08em] text-bg0">
              Garantir meu atendimento
            </a>
            <a href={rota} target="_blank" rel="noopener" data-rastreio="feirao-rota"
              className="rounded border border-linha px-6 py-3.5 text-center text-sm font-medium text-ink hover:border-ouro">
              Como chegar
            </a>
          </div>
        </div>
      </section>
    </main>
  );
}
