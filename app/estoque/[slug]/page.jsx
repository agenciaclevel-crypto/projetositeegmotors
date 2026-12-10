import Link from "next/link";
import { notFound } from "next/navigation";
import { buscarEstoque } from "../../../lib/estoque.js";
import { MARCA, linkWhatsApp, enderecoDe } from "../../../lib/marca.js";
import { money, km as fmtKm, cambio, combustivel, titulo as fmtTitulo, caminhoVeiculo, idDoCaminho } from "../../../lib/formato.js";
import Galeria from "../../../components/Galeria.jsx";
import CartaoVeiculo from "../../../components/CartaoVeiculo.jsx";
import BarraFicha from "../../../components/BarraFicha.jsx";
import Simulador from "../../../components/Simulador.jsx";
import { vitrineDe } from "../../../lib/vitrine.js";
import FormInteresse from "../../../components/FormInteresse.jsx";
import ItensVeiculo from "../../../components/ItensVeiculo.jsx";
import { lerDescricao } from "../../../lib/opcionais.js";

// 5 minutos: o Next exige um literal aqui (não lê constante importada).
export const revalidate = 300;

/* Cada carro vira uma página estática de verdade. É o que faz o Google
   indexar "Onix 2013 Natal" e cair direto na unidade — o site antigo
   fazia isso e não dá pra regredir nesse ponto. */
export async function generateStaticParams() {
  const { veiculos } = await buscarEstoque();
  return veiculos.map((v) => ({ slug: caminhoVeiculo(v).split("/").pop() }));
}

async function pegar(slug) {
  const { veiculos, loja } = await buscarEstoque();
  return { veiculo: veiculos.find((v) => v.id === idDoCaminho(slug)) || null, veiculos, loja };
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const { veiculo } = await pegar(slug);
  if (!veiculo) return { title: "Veículo não encontrado" };

  const nome = fmtTitulo(veiculo.titulo);
  const quilometragem = fmtKm(veiculo.km);
  const desc = `${nome} ${veiculo.ano || ""}${quilometragem ? ` com ${quilometragem}` : ""} por ${money(veiculo.preco)} na ${MARCA.nome}, ${MARCA.contato.cidade}/${MARCA.contato.uf}.`;

  return {
    title: `${nome} ${veiculo.ano || ""}`.trim(),
    description: desc,
    alternates: { canonical: caminhoVeiculo(veiculo) },
    openGraph: {
      title: `${nome} — ${money(veiculo.preco)}`,
      description: desc,
      images: veiculo.foto_principal ? [{ url: veiculo.foto_principal }] : [],
      type: "website",
    },
    /* O pixel do C-LEVEL lê esta meta e registra "carro visto" com o id
       da unidade — é o que liga a visita ao veículo no painel da loja. */
    other: { "clevel-veiculo": veiculo.id },
  };
}

function Linha({ rotulo, valor }) {
  if (!valor) return null;
  return (
    <div className="flex items-baseline justify-between gap-4 py-2.5" style={{ borderBottom: "1px solid var(--marca-linha)" }}>
      <span className="text-[12.5px] text-suave">{rotulo}</span>
      <span className="text-[13.5px] text-tinta font-medium text-right">{valor}</span>
    </div>
  );
}

export default async function Veiculo({ params }) {
  const { slug } = await params;
  const { veiculo, veiculos, loja } = await pegar(slug);
  if (!veiculo) notFound();

  const nome = fmtTitulo(veiculo.titulo);
  const mensagem = `Olá! Tenho interesse no ${nome} ${veiculo.ano || ""} por ${money(veiculo.preco)}. Ainda está disponível?`;
  const onde = enderecoDe(loja);
  const { financiamento } = vitrineDe(loja);
  const descricao = lerDescricao(veiculo);

  // Parecidos: mesma marca primeiro, depois faixa de preço próxima.
  const parecidos = veiculos
    .filter((v) => v.id !== veiculo.id)
    .sort((a, b) => {
      const marcaA = a.marca === veiculo.marca ? 0 : 1;
      const marcaB = b.marca === veiculo.marca ? 0 : 1;
      if (marcaA !== marcaB) return marcaA - marcaB;
      return Math.abs(a.preco - veiculo.preco) - Math.abs(b.preco - veiculo.preco);
    })
    .slice(0, 4);

  /* Dados estruturados: é assim que a unidade aparece no Google com
     preço e foto em vez de um link seco. */
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Car",
    name: nome,
    brand: { "@type": "Brand", name: veiculo.marca },
    model: veiculo.modelo,
    vehicleModelDate: veiculo.ano_modelo,
    productionDate: veiculo.ano_fabricacao,
    mileageFromOdometer: Number(veiculo.km) > 0 ? { "@type": "QuantitativeValue", value: veiculo.km, unitCode: "KMT" } : undefined,
    vehicleTransmission: cambio(veiculo.cambio),
    fuelType: combustivel(veiculo.combustivel),
    color: veiculo.cor || undefined,
    image: veiculo.fotos?.length ? veiculo.fotos : undefined,
    offers: {
      "@type": "Offer",
      price: veiculo.preco,
      priceCurrency: "BRL",
      availability: veiculo.reservado ? "https://schema.org/LimitedAvailability" : "https://schema.org/InStock",
      seller: {
        "@type": "AutoDealer",
        name: MARCA.nome,
        telephone: `+${MARCA.contato.whatsapp}`,
        address: {
          "@type": "PostalAddress",
          streetAddress: onde.endereco || undefined,
          postalCode: onde.cep || undefined,
          addressLocality: onde.cidade,
          addressRegion: onde.uf,
          addressCountry: "BR",
        },
      },
    },
  };

  return (
    <div className="max-w-conteudo mx-auto px-4 sm:px-6 pt-6 pb-20 max-lg:pb-28">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <nav className="mb-5 text-[12.5px] text-suave flex items-center gap-2" aria-label="Você está em">
        <Link href="/estoque" className="hover:text-tinta transition-colors">Estoque</Link>
        <span aria-hidden style={{ opacity: .5 }}>/</span>
        <span className="text-texto truncate">{nome}</span>
      </nav>

      {/* Layout em áreas. Celular: galeria → preço, botões e simulador →
          ficha → formulário. Desktop: o painel de preço fica fixo à direita
          (ocupa as 3 linhas) enquanto a coluna da esquerda rola.
          minmax(0, …) nas colunas é obrigatório: a fila de miniaturas da
          galeria tem 544px de conteúdo e, sem o mínimo zero, o grid
          alargava a coluna e a página inteira abria a 560px no celular. */}
      <div className="grid gap-7 grid-cols-1 lg:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)] lg:gap-x-9 items-start">
        <div className="min-w-0 lg:col-start-1 lg:row-start-1">
          <Galeria fotos={veiculo.fotos || []} alt={nome} />
        </div>

        <div className="min-w-0 lg:col-start-2 lg:row-start-1 lg:row-span-3 lg:sticky lg:top-20 flex flex-col gap-4">
          <div>
            {veiculo.reservado && (
              <span
                className="inline-block mb-2.5 px-2 py-1 rounded-md text-[10px] font-bold uppercase tracking-wide"
                style={{ background: "rgba(232,163,61,.16)", color: "var(--marca-atencao)", border: "1px solid rgba(232,163,61,.4)", fontFamily: "var(--fonte-mono)" }}
              >
                Reservado
              </span>
            )}
            <h1 className="font-titulo font-bold text-tinta" style={{ fontSize: "clamp(22px, 3.2vw, 30px)", lineHeight: 1.12, letterSpacing: "-.025em" }}>
              {nome}
            </h1>
            <p className="num mt-3 font-bold text-tinta" style={{ fontSize: 30, letterSpacing: "-.02em" }}>
              {money(veiculo.preco)}
            </p>
            <p className="text-[12.5px] text-suave mt-1">
              {Number(veiculo.preco) > 0 ? "Preço à vista. Simule a parcela ou fale direto com um vendedor." : "Fale com um vendedor pra saber o valor desta unidade."}
            </p>
          </div>

          <div className="flex flex-col gap-2">
            <a
              href={linkWhatsApp(mensagem)}
              target="_blank"
              rel="noopener noreferrer"
              className="h-12 grid place-items-center rounded-xl font-semibold text-[14.5px]"
              style={{ background: "var(--marca-cor)", color: "var(--marca-cor-tinta)" }}
            >
              Tenho interesse neste carro
            </a>
            <a
              href={linkWhatsApp(`Olá! Queria agendar uma visita pra ver o ${nome} de perto.`)}
              target="_blank"
              rel="noopener noreferrer"
              className="h-12 grid place-items-center rounded-xl font-semibold text-[14px] text-tinta"
              style={{ border: "1px solid var(--marca-linha-forte)" }}
            >
              Agendar visita
            </a>
          </div>

          {Number(veiculo.preco) > 0 && <Simulador preco={veiculo.preco} carro={nome} fin={financiamento} />}
        </div>

        <div className="min-w-0 lg:col-start-1 lg:row-start-2 flex flex-col gap-7">
          <div className="cartao p-4 sm:p-5">
            <div className="olho mb-2">Ficha técnica</div>
            <div className="grid sm:grid-cols-2 sm:gap-x-8">
              <Linha rotulo="Marca" valor={fmtTitulo(veiculo.marca)} />
              <Linha rotulo="Modelo" valor={fmtTitulo(veiculo.modelo)} />
              <Linha rotulo="Versão" valor={veiculo.versao ? fmtTitulo(veiculo.versao) : null} />
              <Linha rotulo="Ano" valor={veiculo.ano} />
              <Linha rotulo="Quilometragem" valor={fmtKm(veiculo.km)} />
              <Linha rotulo="Câmbio" valor={cambio(veiculo.cambio)} />
              <Linha rotulo="Combustível" valor={combustivel(veiculo.combustivel)} />
              <Linha rotulo="Cor" valor={veiculo.cor} />
            </div>
            <div className="pt-3 text-[11.5px] text-suave">
              {onde.endereco ? (
                <>Na loja: {onde.endereco} · <Link href="/contato" className="underline underline-offset-2 hover:text-tinta">como chegar</Link></>
              ) : (
                `Local: ${onde.cidade}/${onde.uf}`
              )}
            </div>
          </div>

          <ItensVeiculo procedencia={descricao.procedencia} itens={descricao.itens} />

          {descricao.texto && (
            <section>
              <div className="olho mb-2">Sobre esta unidade</div>
              <p className="text-[14px] leading-relaxed text-texto whitespace-pre-line">{descricao.texto}</p>
            </section>
          )}
        </div>

        <div className="min-w-0 lg:col-start-1 lg:row-start-3">
          <FormInteresse carro={nome} preco={veiculo.preco} />
        </div>
      </div>

      {parecidos.length > 0 && (
        <section className="mt-14">
          <h2 className="font-titulo font-bold text-tinta mb-4" style={{ fontSize: 20, letterSpacing: "-.02em" }}>
            Outros no pátio
          </h2>
          <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
            {parecidos.map((v) => <CartaoVeiculo key={v.id} veiculo={v} fin={financiamento} />)}
          </div>
        </section>
      )}

      {/* Celular: preço e "Tenho interesse" sempre à mão, como nos
          portais. O botão flutuante se esconde nesta página pra não
          brigar com a barra. */}
      <BarraFicha preco={money(veiculo.preco)} href={linkWhatsApp(mensagem)} />
    </div>
  );
}
