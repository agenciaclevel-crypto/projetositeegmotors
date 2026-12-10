import "@fontsource/barlow-condensed/800-italic.css";
import "@fontsource/barlow-condensed/900-italic.css";
import Image from "next/image";
import { buscarEstoque } from "../../lib/estoque.js";
import { MARCA, enderecoDe } from "../../lib/marca.js";
import { money, km as fmtKm, cambio as fmtCambio, titulo as fmtTitulo, caminhoVeiculo } from "../../lib/formato.js";
import { apresentavel } from "../../lib/estoque.js";
import { FEIRAO } from "../../lib/feirao.js";
import FormFeirao from "../../components/FormFeirao.jsx";
import VitrineFeirao from "../../components/VitrineFeirao.jsx";

export const revalidate = 300;

const TITULO = "Feirão EG Motors — 18, 19 e 20 de dezembro";
const DESCRICAO =
  "Feirão de Fim de Ano na EG Motors: taxa a partir de 1,2%, 1ª parcela depois do Carnaval e quem compra concorre a uma Kawasaki Ninja 500. Cadastre-se e garanta sua condição exclusiva.";

export const metadata = {
  title: { absolute: TITULO },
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

/* Placa dourada inclinada, como nas artes do evento. */
function Placa({ children, className = "", style }) {
  return (
    <span className={`ouro inline-block ${className}`} style={{ transform: "skewX(-14deg)", ...style }}>
      <span className="feirao inline-block font-black" style={{ transform: "skewX(14deg)" }}>{children}</span>
    </span>
  );
}

function TituloSecao({ sobre, children }) {
  return (
    <div>
      <Placa className="px-3 py-0.5 text-[14px]" style={{ letterSpacing: ".06em" }}>{sobre}</Placa>
      <h2 className="feirao font-black text-tinta mt-3" style={{ fontSize: "clamp(34px, 5vw, 52px)", lineHeight: 0.95 }}>{children}</h2>
    </div>
  );
}

const Icone = ({ d }) => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>{d}</svg>
);
const ICONES_COND = [
  <><path d="M19 5 5 19" /><circle cx="6.5" cy="6.5" r="2.5" /><circle cx="17.5" cy="17.5" r="2.5" /></>,
  <><rect x="3" y="4" width="18" height="17" rx="2" /><path d="M3 9h18M8 2v4M16 2v4M12 13v3l2 1" /></>,
  <><path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0V4ZM7 6H4a3 3 0 0 0 3 4M17 6h3a3 3 0 0 1-3 4" /></>,
];

/* A página do evento. O estoque inteiro aparece clicável (vem do CRM, como
   no resto do site): tocar num carro já o leva pro cadastro. */
export default async function Feirao() {
  const { veiculos, loja } = await buscarEstoque();
  const onde = enderecoDe(loja);
  const enderecoTexto = [onde.endereco, onde.endereco?.includes(onde.cidade) ? null : `${onde.cidade} - ${onde.uf}`].filter(Boolean).join(", ");
  const rota = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(enderecoTexto || `${MARCA.nome} ${onde.cidade}`)}`;

  // Destaques na frente; cadastro pela metade (sem foto ou preço) no fim.
  const carros = [...veiculos]
    .sort((a, b) => Number(apresentavel(b)) - Number(apresentavel(a)) || Number(b.destaque) - Number(a.destaque))
    .map((v) => ({
      id: v.id,
      marca: fmtTitulo(v.marca || ""),
      nome: fmtTitulo(v.titulo),
      ano: v.ano || (v.ano_modelo ? String(v.ano_modelo) : null),
      km: fmtKm(v.km),
      cambio: fmtCambio(v.cambio),
      preco: money(v.preco),
      foto: v.foto_principal || null,
      caminho: caminhoVeiculo(v),
    }));

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "SaleEvent",
    name: `${FEIRAO.nome} ${MARCA.nome}`,
    startDate: `${FEIRAO.inicio}T08:00:00-03:00`,
    endDate: `${FEIRAO.fim}T20:00:00-03:00`,
    eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
    eventStatus: "https://schema.org/EventScheduled",
    description: DESCRICAO,
    location: { "@type": "Place", name: MARCA.nome, address: enderecoTexto },
    organizer: { "@type": "AutoDealer", name: MARCA.nome },
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      {/* ---------- topo, no padrão das artes do evento ---------- */}
      <section className="relative overflow-hidden" style={{ background: "#0E0F13", borderBottom: "1px solid var(--marca-linha)" }}>
        <div aria-hidden className="absolute inset-0 pointer-events-none" style={{ background: "radial-gradient(700px 380px at 22% 78%, rgba(199,162,92,.10), transparent 65%)" }} />

        <div className="relative max-w-conteudo mx-auto px-4 sm:px-6 pt-8 lg:pt-10">
          {/* filete dourado com degrau, do topo das artes */}
          <svg aria-hidden viewBox="0 0 1000 14" preserveAspectRatio="none" style={{ width: "100%", height: 14 }}>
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

        <div className="relative max-w-conteudo mx-auto px-4 sm:px-6 pt-6 pb-14 lg:pb-20 grid gap-10 lg:gap-12 lg:grid-cols-[minmax(0,1.08fr)_minmax(0,.92fr)] items-start">
          <div className="sobe">
            <p className="olho" style={{ color: "var(--marca-cor-texto)", letterSpacing: ".22em" }}>Fim de ano · Natal/RN</p>

            <h1 className="mt-2">
              <span
                className="feirao block font-black pr-3"
                style={{ fontSize: "clamp(84px, 19vw, 168px)", lineHeight: 0.86, backgroundImage: "linear-gradient(180deg, #FFFFFF 35%, #C9C9CC 100%)", WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent" }}
              >
                Feirão
              </span>
              <Placa className="ml-1 mt-1 px-5 py-1" style={{ fontSize: "clamp(30px, 6.6vw, 58px)", lineHeight: 1, boxShadow: "0 10px 40px rgba(199,162,92,.18)" }}>
                EG Motors
              </Placa>
            </h1>

            <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-3">
              <p className="feirao font-black text-white" style={{ fontSize: "clamp(44px, 10vw, 76px)", lineHeight: 1 }}>
                18 <span style={{ color: "var(--marca-cor)" }}>·</span> 19 <span style={{ color: "var(--marca-cor)" }}>·</span> 20
              </p>
              <Placa className="ml-1 px-4 py-1" style={{ fontSize: "clamp(20px, 4.4vw, 32px)", lineHeight: 1.2 }}>de dezembro</Placa>
            </div>
            <p className="olho mt-3">Sexta, sábado e domingo · das 8h às 20h</p>

            <a
              href="#cadastro"
              className="feirao ouro mt-7 block sm:inline-block rounded-full px-6 sm:px-9 py-3.5 text-center font-extrabold"
              style={{ fontSize: "clamp(17px, 4.4vw, 24px)", lineHeight: 1.15, letterSpacing: ".03em", boxShadow: "0 0 34px rgba(199,162,92,.35)" }}
            >
              Cadastre-se e garanta sua condição exclusiva
            </a>
            <p className="mt-3 text-[11px] uppercase text-texto" style={{ letterSpacing: ".34em" }}>egmotorsrn.com</p>

            {/* a foto das artes, fundida no preto */}
            <div className="relative -mx-4 sm:mx-0 mt-4">
              <Image
                src="/feirao/carro.webp"
                alt="Seminovo no salão da EG Motors"
                width={1080}
                height={660}
                priority
                sizes="(min-width: 1024px) 620px, 100vw"
                style={{
                  width: "100%",
                  height: "auto",
                  maskImage: "linear-gradient(to bottom, transparent 0, #000 20%, #000 78%, transparent 100%)",
                  WebkitMaskImage: "linear-gradient(to bottom, transparent 0, #000 20%, #000 78%, transparent 100%)",
                }}
              />
            </div>
          </div>

          <div id="cadastro" className="lg:sticky lg:top-24" style={{ scrollMarginTop: 88 }}>
            <FormFeirao carros={carros.map(({ id, nome, ano, preco, foto }) => ({ id, nome, ano, preco, foto }))} />
          </div>
        </div>
      </section>

      {/* ---------- a condição exclusiva ---------- */}
      <section className="max-w-conteudo mx-auto px-4 sm:px-6 py-16">
        <TituloSecao sobre="Só nos três dias">Sua condição exclusiva</TituloSecao>
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {FEIRAO.condicoes.map(([titulo, texto], i) => (
            <div key={titulo} className="relative overflow-hidden rounded-2xl p-6" style={{ background: "var(--marca-superficie)", border: "1px solid var(--marca-cor-borda)" }}>
              <span aria-hidden className="absolute inset-x-0 top-0 h-1" style={{ background: "var(--marca-ouro)" }} />
              <span style={{ color: "var(--marca-cor-texto)" }}><Icone d={ICONES_COND[i]} /></span>
              <p className="feirao font-black text-tinta mt-4" style={{ fontSize: 28, lineHeight: 1.02 }}>{titulo}</p>
              <p className="text-[14px] leading-relaxed text-texto mt-2">{texto}</p>
            </div>
          ))}
        </div>
        <p className="mt-5 text-[11.5px] leading-relaxed text-suave">{FEIRAO.ressalva}</p>
      </section>

      {/* ---------- todo o estoque, clicável ---------- */}
      {carros.length > 0 && (
        <section id="estoque" style={{ scrollMarginTop: 72, background: "var(--marca-superficie)", borderTop: "1px solid var(--marca-linha)", borderBottom: "1px solid var(--marca-linha)" }}>
          <div className="max-w-conteudo mx-auto px-4 sm:px-6 py-16">
            <TituloSecao sobre="No feirão">Escolha o seu carro</TituloSecao>
            <p className="mt-3 max-w-xl text-[14px] leading-relaxed text-texto">
              Todo o estoque da EG Motors entra no feirão. Toque no carro que você quer e ele já vai para o seu cadastro.
            </p>
            <div className="mt-7"><VitrineFeirao carros={carros} /></div>
          </div>
        </section>
      )}

      {/* ---------- o que vai ter ---------- */}
      <section className="max-w-conteudo mx-auto px-4 sm:px-6 py-16">
        <TituloSecao sobre="Na loja">O que te espera</TituloSecao>
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {FEIRAO.atrativos.map(([titulo, texto]) => (
            <div key={titulo} className="cartao p-6">
              <p className="feirao font-extrabold text-tinta" style={{ fontSize: 24, lineHeight: 1.1 }}>{titulo}</p>
              <p className="text-[14px] leading-relaxed text-texto mt-1.5">{texto}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ---------- onde ---------- */}
      <section className="max-w-conteudo mx-auto px-4 sm:px-6 pb-20">
        <div className="grid overflow-hidden rounded-2xl md:grid-cols-[minmax(0,.9fr)_minmax(0,1.1fr)]" style={{ background: "#0E0F13", border: "1px solid var(--marca-cor-borda)" }}>
          <div className="relative" style={{ minHeight: 240 }}>
            <Image src="/feirao/loja.webp" alt="Fachada da EG Motors" fill sizes="(min-width: 768px) 520px, 100vw" className="object-cover" style={{ objectPosition: "50% 30%" }} />
            <div aria-hidden className="absolute inset-0" style={{ background: "linear-gradient(to top, #0E0F13, transparent 45%, rgba(14,15,19,.4))" }} />
          </div>
          <div className="p-7 md:p-10">
            <h2 className="feirao font-black text-tinta" style={{ fontSize: "clamp(34px, 5vw, 50px)", lineHeight: 0.95 }}>
              Te esperamos <span style={{ color: "var(--marca-cor-texto)" }}>18, 19 e 20</span>
            </h2>
            <div className="mt-5 flex flex-col gap-2 text-[14px] text-texto">
              {enderecoTexto && <p>{enderecoTexto}</p>}
              <p>Sexta, sábado e domingo, das 8h às 20h</p>
            </div>
            <div className="mt-7 flex flex-col sm:flex-row gap-3">
              <a href="#cadastro" className="feirao ouro rounded-full px-7 py-3 text-center font-extrabold" style={{ fontSize: 20, letterSpacing: ".03em" }}>
                Garantir minha condição
              </a>
              <a href={rota} target="_blank" rel="noopener noreferrer" className="rounded-full px-7 py-3 text-center text-[14px] font-medium text-tinta" style={{ border: "1px solid var(--marca-linha-forte)", lineHeight: "28px" }}>
                Como chegar
              </a>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
