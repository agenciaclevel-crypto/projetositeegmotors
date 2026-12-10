import { buscarEstoque } from "../lib/estoque.js";
import { caminhoVeiculo } from "../lib/formato.js";
import { SITE } from "../lib/site.js";
import { feiraoEncerrado } from "../lib/feirao.js";

export default async function sitemap() {
  const { veiculos } = await buscarEstoque();
  const agora = new Date();
  return [
    { url: SITE, lastModified: agora, changeFrequency: "daily", priority: 1 },
    { url: `${SITE}/estoque`, lastModified: agora, changeFrequency: "daily", priority: 0.9 },
    ...(feiraoEncerrado() ? [] : [{ url: `${SITE}/feirao`, lastModified: agora, changeFrequency: "daily", priority: 0.9 }]),
    { url: `${SITE}/agenciamento`, lastModified: agora, changeFrequency: "monthly", priority: 0.6 },
    { url: `${SITE}/vender`, lastModified: agora, changeFrequency: "monthly", priority: 0.6 },
    { url: `${SITE}/contato`, lastModified: agora, changeFrequency: "monthly", priority: 0.6 },
    ...veiculos.map((v) => ({
      url: `${SITE}${caminhoVeiculo(v)}`,
      lastModified: v.atualizado_em ? new Date(v.atualizado_em) : agora,
      changeFrequency: "weekly",
      priority: 0.8,
    })),
  ];
}
