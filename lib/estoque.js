import { MARCA } from "./marca.js";
import fixture from "./fixture.json" with { type: "json" };
import { trocarFotosPorPreview } from "./preview.js";

/* ============================================================
   O estoque vem do CRM, não de um banco próprio.

   Essa é a diferença central pro site antigo: lá o estoque era cadastrado
   duas vezes — uma no sistema da loja, outra no site — e as duas versões
   viviam discordando. Aqui existe uma fonte só. O vendedor marca vendido
   no CRM e o carro sai do site sozinho.

   ISR: a página é estática (rápida e indexável) e se refaz a cada 5 min.
   Ninguém espera consulta de banco pra ver a vitrine.
   ============================================================ */

const BASE =
  process.env.NEXT_PUBLIC_ESTOQUE_URL ||
  "https://pgdpjlzhiqsiaogyotje.supabase.co/functions/v1/estoque-publico";

/* O pixel mora na mesma raiz de funções do CRM (…/functions/v1/site-pixel).
   Derivado da URL do estoque pra não existir um segundo lugar pra
   configurar. */
export const URL_PIXEL = BASE.replace(/\/estoque-publico\/?$/, "/site-pixel");

export const REVALIDAR = 300;

export async function buscarEstoque({ destaque = false, limite } = {}) {
  const url = new URL(BASE);
  url.searchParams.set("loja", MARCA.slugLoja);
  if (destaque) url.searchParams.set("destaque", "1");
  if (limite) url.searchParams.set("limite", String(limite));

  try {
    const resposta = await fetch(url, { next: { revalidate: REVALIDAR } });
    if (!resposta.ok) throw new Error(`estoque-publico respondeu ${resposta.status}`);
    const dados = await resposta.json();
    if (!Array.isArray(dados?.veiculos)) throw new Error("resposta sem veículos");
    return trocarFotosPorPreview(comAno(dados));
  } catch (erro) {
    // Vitrine fora do ar é venda perdida. Se o CRM piscar, o site continua
    // de pé com o último retrato conhecido em vez de devolver erro.
    console.warn("[estoque] usando retrato local:", erro.message);
    return trocarFotosPorPreview(comAno(fixture));
  }
}

/* O CRM só manda "ano" quando tem fabricação E modelo. Estoque importado
   sem o ano de fabricação (o da EG veio assim) ficaria sem ano nenhum na
   tela: aqui o site mostra o ano que existe — nunca "0/2024". */
function comAno(dados) {
  return {
    ...dados,
    veiculos: dados.veiculos.map((v) => (v.ano ? v : { ...v, ano: String(v.ano_modelo || v.ano_fabricacao || "") || null })),
  };
}

export async function buscarVeiculo(id) {
  const { veiculos, loja } = await buscarEstoque();
  return { veiculo: veiculos.find((v) => v.id === id) || null, loja };
}

/* ---------- recortes que a vitrine usa ---------- */

export function marcasDe(veiculos) {
  const conta = {};
  for (const v of veiculos) {
    const m = (v.marca || "").trim();
    if (m) conta[m] = (conta[m] || 0) + 1;
  }
  return Object.entries(conta)
    .map(([marca, total]) => ({ marca, total }))
    .sort((a, b) => b.total - a.total || a.marca.localeCompare(b.marca));
}

/* Faixas de preço da vitrine — uma lista só, usada pelos chips do
   estoque. Mudar aqui muda em todo lugar. */
export const FAIXAS = [
  { id: "ate-50", rotulo: "até 50 mil", min: 0, max: 50000 },
  { id: "50-80", rotulo: "50 a 80 mil", min: 50000, max: 80000 },
  { id: "80-120", rotulo: "80 a 120 mil", min: 80000, max: 120000 },
  { id: "120-mais", rotulo: "120 mil +", min: 120000, max: Infinity },
];

export function faixasDePreco(veiculos) {
  // Faixa sem carro nenhum vira botão que não faz nada. Fora.
  return FAIXAS.filter((f) => veiculos.some((v) => Number(v.preco) >= f.min && Number(v.preco) < f.max));
}

export function anosDe(veiculos) {
  const anos = [...new Set(veiculos.map((v) => v.ano_modelo).filter(Boolean))];
  return anos.sort((a, b) => b - a);
}

/* ---------- vitrine da home ----------

   Destaque de verdade se a loja marcou 4 ou mais no CRM. Senão, o site
   escolhe — e "mais recente" sozinho não serve: uma importação em lote
   deixa todo carro com a mesma data, e a home vira ordem alfabética
   (quatro Chevrolet, quatro Fiat, e a Hilux de R$ 395 mil escondida).

   Critério do fallback: data de entrada mais nova, depois ano-modelo mais
   novo, depois menor km — e no máximo 2 carros da mesma marca, pra vitrine
   parecer multimarcas de verdade. Se ainda faltar carro, completa com o
   que sobrou. */
/* Carro sem foto ou sem preço (cadastro pela metade no CRM) não abre a
   vitrine da home: vai pro fim da fila e só entra se faltar carro. */
export const apresentavel = (v) => Boolean(v.foto_principal) && Number(v.preco) > 0;
const porVitrine = (a, b) => Number(apresentavel(b)) - Number(apresentavel(a)) || porNovidade(a, b);

export function vitrineDaHome(veiculos, n = 8, maxPorMarca = 2) {
  const marcados = veiculos.filter((v) => v.destaque);
  if (marcados.filter(apresentavel).length >= 4) {
    return { titulo: "Em destaque", lista: [...marcados].sort(porVitrine).slice(0, n) };
  }

  const ordenados = [...veiculos].sort(porVitrine);
  const porMarca = {};
  const escolhidos = [];
  for (const v of ordenados) {
    const m = (v.marca || "").trim();
    if ((porMarca[m] || 0) >= maxPorMarca) continue;
    porMarca[m] = (porMarca[m] || 0) + 1;
    escolhidos.push(v);
    if (escolhidos.length === n) break;
  }
  for (const v of ordenados) {
    if (escolhidos.length === n) break;
    if (!escolhidos.includes(v)) escolhidos.push(v);
  }
  return { titulo: "No pátio agora", lista: escolhidos };
}

function porNovidade(a, b) {
  const da = new Date(a.atualizado_em || 0).getTime();
  const db = new Date(b.atualizado_em || 0).getTime();
  if (db !== da) return db - da;
  const anoA = Number(a.ano_modelo) || 0;
  const anoB = Number(b.ano_modelo) || 0;
  if (anoB !== anoA) return anoB - anoA;
  const kmA = Number(a.km) > 0 ? Number(a.km) : Infinity;
  const kmB = Number(b.km) > 0 ? Number(b.km) : Infinity;
  return kmA - kmB;
}
