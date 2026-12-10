import Link from "next/link";
import { buscarEstoque, marcasDe, vitrineDaHome } from "../lib/estoque.js";
import { MARCA, linkWhatsApp, enderecoDe } from "../lib/marca.js";
import { money } from "../lib/formato.js";
import CartaoVeiculo from "../components/CartaoVeiculo.jsx";
import BannerTopo from "../components/BannerTopo.jsx";
import ConfiancaDaLoja from "../components/ConfiancaDaLoja.jsx";
import { vitrineDe } from "../lib/vitrine.js";
import { SITE } from "../lib/site.js";

// 5 minutos: o Next exige um literal aqui (não lê constante importada).
export const revalidate = 300;


export default async function Home() {
  const { veiculos, loja } = await buscarEstoque();
  const marcas = marcasDe(veiculos).slice(0, 8);
  const { titulo: tituloVitrine, lista: vitrine } = vitrineDaHome(veiculos);
  // Parcela, Google, selos e banners que o gestor ajusta no CRM.
  const { financiamento, google, selos, banners } = vitrineDe(loja);

  const precos = veiculos.map((v) => Number(v.preco)).filter((n) => n > 0);
  const menorPreco = precos.length ? Math.min(...precos) : null;

  /* A loja como negócio local: é o que faz o Google mostrar endereço,
     telefone e horário no resultado da busca por "seminovos em Natal". */
  const onde = enderecoDe(loja);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "AutoDealer",
    name: MARCA.nome,
    url: SITE,
    telephone: `+${MARCA.contato.whatsapp}`,
    image: `${SITE}${MARCA.logo.claro}`,
    address: {
      "@type": "PostalAddress",
      streetAddress: onde.endereco || undefined,
      postalCode: onde.cep || undefined,
      addressLocality: onde.cidade,
      addressRegion: onde.uf,
      addressCountry: "BR",
    },
    makesOffer: veiculos.slice(0, 20).map((v) => ({
      "@type": "Offer",
      itemOffered: { "@type": "Car", name: v.titulo },
      price: v.preco,
      priceCurrency: "BRL",
    })),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <BannerTopo banners={banners} />

      {/* ---------- topo ---------- */}
      <section className="relative overflow-hidden">
        <div
          aria-hidden
          className="absolute inset-0 pointer-events-none"
          style={{ background: "radial-gradient(900px 420px at 50% -10%, var(--marca-cor-suave), transparent 70%)" }}
        />
        <div className="relative max-w-conteudo mx-auto px-4 sm:px-6 pt-16 pb-14 sm:pt-24 sm:pb-20">
          <div className="max-w-2xl sobe">
            <div className="olho mb-4 flex items-center gap-3">
              <span className="fio-ouro" />
              {onde.cidade}/{onde.uf} · {veiculos.length} {veiculos.length === 1 ? "veículo disponível" : "veículos disponíveis"}
            </div>
            <h1
              className="font-titulo font-bold text-tinta"
              style={{ fontSize: "clamp(32px, 6vw, 56px)", lineHeight: 1.04, letterSpacing: "-.03em" }}
            >
              {MARCA.discurso.chamadaPartes ? (
                <>{MARCA.discurso.chamadaPartes[0]} <span style={{ color: "var(--marca-cor-texto)" }}>{MARCA.discurso.chamadaPartes[1]}</span></>
              ) : MARCA.discurso.chamada}
            </h1>
            <p className="mt-5 text-[15px] sm:text-[16.5px] leading-relaxed text-texto max-w-xl">
              {MARCA.discurso.apoio}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                href="/estoque"
                className="inline-flex items-center justify-center h-12 px-6 rounded-xl font-semibold text-[14.5px] max-sm:flex-1"
                style={{ background: "var(--marca-cor)", color: "var(--marca-cor-tinta)" }}
              >
                Ver todo o estoque
              </Link>
              <a
                href={linkWhatsApp("Olá! Estou procurando um carro. Pode me ajudar?")}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center h-12 px-6 rounded-xl font-semibold text-[14.5px] text-tinta max-sm:flex-1"
                style={{ border: "1px solid var(--marca-linha-forte)" }}
              >
                Falar com um vendedor
              </a>
            </div>

            {menorPreco && (
              <p className="mt-5 text-[12.5px] text-suave">
                A partir de <span className="num text-tinta font-semibold">{money(menorPreco)}</span> · troca e financiamento avaliados na hora
              </p>
            )}
          </div>
        </div>
      </section>

      <ConfiancaDaLoja google={google} selos={selos} />

      {/* ---------- marcas ---------- */}
      {marcas.length > 1 && (
        <section className="max-w-conteudo mx-auto px-4 sm:px-6 pb-12">
          <div className="olho mb-3">Marcas no pátio</div>
          <div className="flex flex-wrap gap-2">
            {marcas.map((m) => (
              <Link
                key={m.marca}
                href={`/estoque?marca=${encodeURIComponent(m.marca)}`}
                className="inline-flex items-center gap-2 h-9 px-3.5 rounded-lg text-[13px] text-texto hover:text-tinta transition-colors"
                style={{ border: "1px solid var(--marca-linha)", background: "var(--marca-superficie)" }}
              >
                {m.marca}
                <span className="num text-[11px] text-suave">{m.total}</span>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* ---------- vitrine ---------- */}
      <section className="max-w-conteudo mx-auto px-4 sm:px-6 pb-16">
        <div className="flex items-end justify-between gap-4 mb-5">
          <div>
            <h2 className="font-titulo font-bold text-tinta" style={{ fontSize: 22, letterSpacing: "-.02em" }}>
              {tituloVitrine}
            </h2>
            <p className="text-[13px] text-suave mt-1">Preço à vista, sem taxa escondida.</p>
          </div>
          <Link href="/estoque" className="text-[13px] font-semibold shrink-0" style={{ color: "var(--marca-cor-texto)" }}>
            Ver todos →
          </Link>
        </div>

        {vitrine.length === 0 ? (
          <div className="cartao p-10 text-center">
            <p className="text-[14px] text-texto">O estoque está sendo atualizado.</p>
            <a href={linkWhatsApp("Olá! Queria saber o que tem disponível hoje.")} target="_blank" rel="noopener noreferrer" className="inline-block mt-3 text-[13px] font-semibold" style={{ color: "var(--marca-cor-texto)" }}>
              Perguntar no WhatsApp o que tem hoje →
            </a>
          </div>
        ) : (
          <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
            {vitrine.map((v, i) => (
              <CartaoVeiculo key={v.id} veiculo={v} prioridade={i < 4} fin={financiamento} />
            ))}
          </div>
        )}
      </section>

      {/* ---------- vender ou trocar ---------- */}
      <section className="max-w-conteudo mx-auto px-4 sm:px-6 pb-16">
        <div
          className="cartao p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6"
          style={{ background: "linear-gradient(115deg, var(--marca-cor-suave), transparent 55%), var(--marca-superficie)" }}
        >
          <div className="max-w-xl">
            <div className="olho mb-2">Venda ou troque</div>
            <h2 className="font-titulo font-bold text-tinta" style={{ fontSize: "clamp(20px, 2.6vw, 26px)", lineHeight: 1.15, letterSpacing: "-.02em" }}>
              Tem um carro pra vender ou trocar?
            </h2>
            <p className="text-[14px] leading-relaxed text-suave mt-2">
              Mande os dados pelo site e receba a avaliação no WhatsApp, sem compromisso.
            </p>
          </div>
          <Link
            href="/vender"
            className="inline-flex items-center justify-center h-12 px-7 rounded-xl font-semibold text-[14.5px] shrink-0"
            style={{ background: "var(--marca-cor)", color: "var(--marca-cor-tinta)" }}
          >
            Avaliar meu carro
          </Link>
        </div>
      </section>

      {/* ---------- a loja na região (SEO local) ---------- */}
      {MARCA.contato.cidadesAtendidas?.length > 0 && (
        <section className="max-w-conteudo mx-auto px-4 sm:px-6 pb-12">
          <h2 className="font-titulo text-tinta" style={{ fontSize: 22 }}>Loja de carros em {onde.cidade}</h2>
          <p className="text-[14px] leading-relaxed text-suave mt-2 max-w-2xl">
            Atendemos {onde.cidade} e a região: {MARCA.contato.cidadesAtendidas.join(", ")} e todo o entorno.
            {onde.endereco ? ` A loja fica na ${onde.endereco}.` : ""}
          </p>
        </section>
      )}

      {/* ---------- como funciona ---------- */}
      <section id="como-funciona" className="max-w-conteudo mx-auto px-4 sm:px-6 pb-20">
        <div className="grid gap-4 sm:grid-cols-3">
          {MARCA.discurso.provas.map(([titulo, texto], i) => (
            <div key={titulo} className="cartao p-5">
              <div className="num text-[12px] mb-3" style={{ color: "var(--marca-cor-texto)" }}>
                {String(i + 1).padStart(2, "0")}
              </div>
              <h3 className="font-titulo font-semibold text-tinta text-[15px] mb-1.5">{titulo}</h3>
              <p className="text-[13px] leading-relaxed text-suave">{texto}</p>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
