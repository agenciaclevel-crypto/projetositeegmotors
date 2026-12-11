import type { Metadata } from "next";
import Image from "next/image";
import localFont from "next/font/local";
import { CalendarDays, Clock, MapPin, Percent, Trophy, CalendarClock, Coffee, UtensilsCrossed, BadgeCheck } from "lucide-react";
import { getLoja, getVeiculos, brl, formatKm, capaDe } from "@/lib/supabase";
import { enderecoCompleto } from "@/lib/seo";
import { FEIRAO } from "@/lib/feirao";
import FormFeirao from "@/components/FormFeirao";
import VitrineFeirao, { type CarroFeirao } from "@/components/VitrineFeirao";

export const revalidate = 300;

// Fonte das artes do feirão (itálico pesado). Só esta página carrega.
const fonteFeirao = localFont({
  src: [
    { path: "../fonts/barlow-condensed-latin-800-italic.woff2", weight: "800", style: "italic" },
    { path: "../fonts/barlow-condensed-latin-900-italic.woff2", weight: "900", style: "italic" },
  ],
  variable: "--fonte-feirao",
  display: "swap",
});

const TITULO = "Feirão EG Motors — 18, 19 e 20 de dezembro";
const DESCRICAO =
  "Feirão de Fim de Ano na EG Motors: taxa a partir de 1,2%, 1ª parcela depois do Carnaval e quem compra concorre a uma Kawasaki Ninja 500. Cadastre-se e garanta sua condição exclusiva.";

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: TITULO,
    description: DESCRICAO,
    alternates: { canonical: "/feirao" },
    openGraph: {
      title: TITULO,
      description: DESCRICAO,
      url: "/feirao",
      type: "website",
      images: [{ url: "/feirao/banner.jpg", width: 1080, height: 1350, alt: "Feirão EG Motors, 18, 19 e 20 de dezembro" }],
    },
  };
}

const ICONES_COND = [Percent, CalendarClock, Trophy];
const ICONES_ATR = [Coffee, UtensilsCrossed, BadgeCheck];

// O dourado em degradê das placas das artes.
const OURO = "linear-gradient(100deg, #A87E36 0%, #F0DDA2 42%, #C7A25C 68%, #9A742F 100%)";
const F = "font-[family-name:var(--fonte-feirao)] italic uppercase";

/** Placa dourada inclinada, como nas artes do evento. */
function Placa({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <span className={`inline-block -skew-x-[14deg] ${className}`} style={{ background: OURO }}>
      <span className={`inline-block skew-x-[14deg] ${F} font-black text-[#0E0F13]`}>{children}</span>
    </span>
  );
}

function TituloSecao({ sobre, children }: { sobre: string; children: React.ReactNode }) {
  return (
    <div>
      <Placa className="px-3 py-0.5 text-sm tracking-[0.06em]">{sobre}</Placa>
      <h2 className={`${F} mt-3 text-[clamp(34px,5vw,52px)] font-black leading-[0.95]`}>{children}</h2>
    </div>
  );
}

export default async function Feirao() {
  const loja = await getLoja();
  const veiculos = await getVeiculos(loja.id);

  // Todo o estoque, com os destaques na frente.
  const carros: CarroFeirao[] = [...veiculos]
    .sort((a, b) => Number(b.destaque) - Number(a.destaque))
    .map((v) => {
      const capa = capaDe(v);
      return {
        id: v.id,
        slug: v.slug,
        marca: v.marca,
        nome: `${v.marca} ${v.modelo}`,
        versao: v.versao,
        // Carro cadastrado sem ano de fabricação (0) mostra só o ano-modelo.
        ano: v.ano_fabricacao > 0 ? `${v.ano_fabricacao}/${v.ano_modelo}` : String(v.ano_modelo),
        km: formatKm(v.km),
        cambio: v.cambio,
        preco: brl(v.preco),
        foto: capa ? capa.url_thumb ?? capa.url : null,
      };
    });
  const opcoes = carros.map((c) => ({
    id: c.id,
    nome: `${c.nome}${c.versao ? ` ${c.versao}` : ""} ${c.ano}`.replace(/\s+/g, " ").trim(),
    preco: c.preco,
    foto: c.foto,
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
    <main className={fonteFeirao.variable}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      {/* ---------- topo, no padrão das artes do evento ---------- */}
      <section className="relative overflow-hidden border-b border-linha bg-[#0E0F13]">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{ background: "radial-gradient(700px 380px at 22% 78%, rgba(199,162,92,.10), transparent 65%)" }}
        />

        <div className="relative mx-auto max-w-[1180px] px-5 pt-9 lg:pt-12">
          {/* filete dourado com degrau, do topo das artes */}
          <svg aria-hidden viewBox="0 0 1000 14" preserveAspectRatio="none" className="h-3.5 w-full">
            <defs>
              <linearGradient id="filete" x1="0" x2="1">
                <stop offset="0" stopColor="#C7A25C" stopOpacity="0" />
                <stop offset=".2" stopColor="#C7A25C" />
                <stop offset=".6" stopColor="#F0DDA2" />
                <stop offset="1" stopColor="#C7A25C" stopOpacity="0" />
              </linearGradient>
            </defs>
            <polyline points="0,12 340,12 400,2 1000,2" fill="none" stroke="url(#filete)" strokeWidth="1.6" vectorEffect="non-scaling-stroke" />
          </svg>
        </div>

        <div className="relative mx-auto grid max-w-[1180px] items-start gap-10 px-5 pb-14 pt-6 lg:grid-cols-[1.08fr_.92fr] lg:gap-12 lg:pb-20">
          <div className="sobe">
            <p className="font-mono text-[11px] tracking-[0.22em] text-ouro">FIM DE ANO · NATAL/RN</p>

            <h1 className="mt-2">
              <span
                className={`${F} block bg-clip-text pr-3 text-[clamp(84px,19vw,168px)] font-black leading-[0.86] text-transparent`}
                style={{ backgroundImage: "linear-gradient(180deg, #FFFFFF 35%, #C9C9CC 100%)" }}
              >
                Feirão
              </span>
              <Placa className="ml-1 mt-1 px-5 py-1 text-[clamp(30px,6.6vw,58px)] leading-none shadow-[0_10px_40px_rgba(199,162,92,.18)]">
                EG Motors
              </Placa>
            </h1>

            <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-3">
              <p className={`${F} text-[clamp(44px,10vw,76px)] font-black leading-none text-white`}>
                18 <span className="text-ouro">·</span> 19 <span className="text-ouro">·</span> 20
              </p>
              <Placa className="ml-1 px-4 py-1 text-[clamp(20px,4.4vw,32px)] leading-tight">de dezembro</Placa>
            </div>
            <p className="mt-3 font-mono text-[11px] tracking-[0.14em] text-inkFaint">SEXTA, SÁBADO E DOMINGO · DAS 8H ÀS 20H</p>

            <a
              href="#cadastro"
              data-rastreio="feirao-cta-topo"
              className={`${F} mt-7 block rounded-full px-6 py-3.5 text-center text-[clamp(17px,4.4vw,24px)] font-extrabold leading-tight tracking-[0.03em] text-[#0E0F13] shadow-[0_0_34px_rgba(199,162,92,.35)] transition-transform hover:scale-[1.015] sm:inline-block sm:px-9`}
              style={{ background: OURO }}
            >
              Cadastre-se e garanta sua condição exclusiva
            </a>
            <p className="mt-3 text-[11px] uppercase tracking-[0.34em] text-inkDim">egmotorsrn.com</p>

            {/* a foto das artes, fundida no preto */}
            <div className="relative -mx-5 mt-4 sm:mx-0">
              <Image
                src="/feirao/carro.webp"
                alt="Seminovo no salão da EG Motors"
                width={1080}
                height={660}
                priority
                sizes="(min-width: 1024px) 600px, 100vw"
                className="h-auto w-full"
                style={{
                  maskImage: "linear-gradient(to bottom, transparent 0, #000 20%, #000 78%, transparent 100%)",
                  WebkitMaskImage: "linear-gradient(to bottom, transparent 0, #000 20%, #000 78%, transparent 100%)",
                }}
              />
            </div>
          </div>

          <div id="cadastro" className="scroll-mt-24 lg:sticky lg:top-24">
            <FormFeirao lojaId={loja.id} carros={opcoes} />
          </div>
        </div>
      </section>

      {/* ---------- a condição exclusiva ---------- */}
      <section className="mx-auto max-w-[1180px] px-5 py-16">
        <TituloSecao sobre="Só nos três dias">Sua condição exclusiva</TituloSecao>
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {FEIRAO.condicoes.map((c, i) => {
            const Icone = ICONES_COND[i];
            return (
              <div key={c.titulo} className="relative overflow-hidden rounded-lg border border-ouro/30 bg-card p-6">
                <span aria-hidden className="absolute inset-x-0 top-0 h-1" style={{ background: OURO }} />
                <Icone className="text-ouro" size={26} />
                <p className={`${F} mt-4 text-[28px] font-black leading-[1.02]`}>{c.titulo}</p>
                <p className="mt-2 text-sm leading-relaxed text-inkDim">{c.texto}</p>
              </div>
            );
          })}
        </div>
        <p className="mt-5 text-[11px] leading-relaxed text-inkFaint">{FEIRAO.ressalva}</p>
      </section>

      {/* ---------- todo o estoque, clicável ---------- */}
      {carros.length > 0 && (
        <section id="estoque" className="scroll-mt-20 border-y border-linha bg-bg1">
          <div className="mx-auto max-w-[1180px] px-5 py-16">
            <TituloSecao sobre="No feirão">Escolha o seu carro</TituloSecao>
            <p className="mt-3 max-w-[560px] text-sm leading-relaxed text-inkDim">
              Todo o estoque da EG Motors entra no feirão. Toque no carro que você quer e ele já vai para o seu cadastro.
            </p>
            <div className="mt-7">
              <VitrineFeirao carros={carros} />
            </div>
          </div>
        </section>
      )}

      {/* ---------- o que vai ter ---------- */}
      <section className="mx-auto max-w-[1180px] px-5 py-16">
        <TituloSecao sobre="Na loja">O que te espera</TituloSecao>
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {FEIRAO.atrativos.map((a, i) => {
            const Icone = ICONES_ATR[i];
            return (
              <div key={a.titulo} className="flex items-start gap-4 rounded-lg border border-linha bg-card p-6">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-ouro/40 bg-ouro/10 text-ouro">
                  <Icone size={20} />
                </span>
                <span>
                  <span className={`${F} block text-2xl font-extrabold leading-tight`}>{a.titulo}</span>
                  <span className="mt-1 block text-sm leading-relaxed text-inkDim">{a.texto}</span>
                </span>
              </div>
            );
          })}
        </div>
      </section>

      {/* ---------- a equipe ---------- */}
      <section className="mx-auto max-w-[1180px] px-5 pb-16">
        <TituloSecao sobre="EG Motors">A equipe que te espera</TituloSecao>
        <div className="mt-8 grid gap-4 md:grid-cols-2">
          {[
            { src: "/feirao/equipe-fachada.webp", alt: "Equipe da EG Motors em frente à fachada da loja" },
            { src: "/feirao/equipe-patio.webp", alt: "Equipe da EG Motors no pátio da loja" },
          ].map((f) => (
            <div key={f.src} className="relative aspect-[16/9] overflow-hidden rounded-lg border border-ouro/30">
              <Image src={f.src} alt={f.alt} fill sizes="(min-width: 768px) 580px, 100vw" className="object-cover" />
            </div>
          ))}
        </div>
      </section>

      {/* ---------- onde ---------- */}
      <section className="mx-auto max-w-[1180px] px-5 pb-4">
        <div className="grid overflow-hidden rounded-lg border border-ouro/30 bg-[#0E0F13] md:grid-cols-[.9fr_1.1fr]">
          <div className="relative min-h-[240px]">
            <Image
              src="/feirao/loja.webp"
              alt="Fachada da EG Motors"
              fill
              sizes="(min-width: 768px) 480px, 100vw"
              className="object-cover object-[50%_30%]"
            />
            <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-[#0E0F13] via-transparent to-[#0E0F13]/40 md:bg-gradient-to-r md:from-transparent md:via-transparent md:to-[#0E0F13]" />
          </div>
          <div className="p-7 md:p-10">
            <h2 className={`${F} text-[clamp(34px,5vw,50px)] font-black leading-[0.95]`}>
              Te esperamos <span className="text-ouro">18, 19 e 20</span>
            </h2>
            <div className="mt-5 space-y-2.5 text-sm text-inkDim">
              <p className="flex items-start gap-2.5"><MapPin size={17} className="mt-0.5 shrink-0 text-ouro" /> {endereco}</p>
              <p className="flex items-center gap-2.5"><CalendarDays size={17} className="shrink-0 text-ouro" /> Sexta, sábado e domingo</p>
              <p className="flex items-center gap-2.5"><Clock size={17} className="shrink-0 text-ouro" /> Das 8h às 20h</p>
            </div>
            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <a href="#cadastro" data-rastreio="feirao-cta-rodape"
                className={`${F} rounded-full px-7 py-3 text-center text-xl font-extrabold tracking-[0.03em] text-[#0E0F13]`}
                style={{ background: OURO }}>
                Garantir minha condição
              </a>
              <a href={rota} target="_blank" rel="noopener" data-rastreio="feirao-rota"
                className="rounded-full border border-linha px-7 py-3 text-center text-sm font-medium leading-7 text-ink hover:border-ouro">
                Como chegar
              </a>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
