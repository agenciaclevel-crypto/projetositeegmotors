import { Suspense } from "react";
import { buscarEstoque } from "../../lib/estoque.js";
import { MARCA } from "../../lib/marca.js";
import Vitrine from "../../components/Vitrine.jsx";
import { vitrineDe } from "../../lib/vitrine.js";

// 5 minutos: o Next exige um literal aqui (não lê constante importada).
export const revalidate = 300;

export const metadata = {
  title: "Estoque",
  description: `Todos os seminovos disponíveis na ${MARCA.nome}, em ${MARCA.contato.cidade}/${MARCA.contato.uf}. Preço, ano e quilometragem de cada unidade.`,
};

/* A página é estática: o filtro (?marca=) é lido no navegador, dentro
   da Vitrine. Ler searchParams aqui obrigaria o servidor a renderizar a
   cada acesso. */
export default async function Estoque() {
  const { veiculos, loja } = await buscarEstoque();
  const { financiamento } = vitrineDe(loja);

  return (
    <div className="max-w-conteudo mx-auto px-4 sm:px-6 pt-10 pb-20">
      <div className="mb-7">
        <div className="olho mb-2">{MARCA.contato.cidade}/{MARCA.contato.uf}</div>
        <h1 className="font-titulo font-bold text-tinta" style={{ fontSize: "clamp(26px, 4.5vw, 38px)", letterSpacing: "-.025em" }}>
          Estoque completo
        </h1>
        <p className="text-[14px] text-suave mt-2 max-w-xl">
          Tudo que está no pátio agora. Quando um carro é vendido, ele sai daqui em minutos.
        </p>
      </div>

      <Suspense fallback={<p className="text-[12.5px] text-suave">Carregando o estoque…</p>}>
        <Vitrine veiculos={veiculos} fin={financiamento} />
      </Suspense>
    </div>
  );
}
