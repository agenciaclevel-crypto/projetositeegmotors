import { MARCA } from "./marca.js";

/* ============================================================
   O que o gestor ajusta no CRM (Site da loja › Vitrine do site) e chega
   aqui junto com o estoque, em loja.vitrine (estoque-publico):

     financiamento  { entrada_pct, prazo, taxa_mes (em %) }
     google         { nota, avaliacoes, url }
     selos          ["garantia", "troca", "financiamento", "procedencia"]
     banners        [{ imagem, link, titulo }]

   Tudo opcional: o que o CRM não mandou cai no padrão deste site
   (MARCA.financiamento) ou simplesmente não aparece. Nunca inventa nota
   de Google nem selo.

   Arquivo sem "use client" de propósito: o cálculo da parcela é usado
   tanto no servidor (cartão da home) quanto no navegador (simulador).
   ============================================================ */

export function parcelaPrice(valor, taxa, prazo) {
  if (!(valor > 0)) return 0;
  if (!taxa) return valor / prazo;
  return (valor * taxa) / (1 - Math.pow(1 + taxa, -prazo));
}

const SELOS = {
  garantia: { titulo: "Garantia", texto: "Carro com garantia da loja." },
  troca: { titulo: "Aceita troca", texto: "Seu usado avaliado na hora." },
  financiamento: { titulo: "Financiamento", texto: "Simulação com os bancos parceiros." },
  procedencia: { titulo: "Procedência verificada", texto: "Histórico e documentação conferidos." },
};

const numero = (v) => (v === null || v === undefined || v === "" ? null : Number(v));

export function vitrineDe(loja) {
  const cfg = loja?.vitrine || {};
  const f = cfg.financiamento || {};
  const base = MARCA.financiamento;

  const prazo = numero(f.prazo);
  const entrada = numero(f.entrada_pct);
  const taxa = numero(f.taxa_mes);
  // O prazo escolhido pela loja entra na lista de botões do simulador.
  const prazos = prazo && !base.prazos.includes(prazo) ? [...base.prazos, prazo].sort((a, b) => a - b) : base.prazos;
  const financiamento = {
    ...base,
    prazos,
    prazoPadrao: prazo || base.prazoPadrao,
    entradaPadrao: entrada != null ? entrada / 100 : base.entradaPadrao,
    entradaMaxima: Math.max(base.entradaMaxima, entrada != null ? entrada / 100 : 0),
    taxaMes: taxa != null ? taxa / 100 : base.taxaMes,
  };

  const g = cfg.google || {};
  const google = numero(g.nota) != null && numero(g.avaliacoes) > 0
    ? { nota: numero(g.nota), avaliacoes: numero(g.avaliacoes), url: g.url || null }
    : null;

  const selos = (cfg.selos || []).filter((s) => SELOS[s]).map((s) => ({ id: s, ...SELOS[s] }));
  const banners = (cfg.banners || []).filter((b) => b && b.imagem);

  return { financiamento, google, selos, banners };
}

/* "ou 48x de R$ 1.234" para o cartão do carro, com a entrada padrão. */
export function parcelaDeVitrine(preco, financiamento) {
  const valor = Number(preco) || 0;
  if (!(valor > 0) || !financiamento) return null;
  const financiado = valor * (1 - financiamento.entradaPadrao);
  const parcela = parcelaPrice(financiado, financiamento.taxaMes, financiamento.prazoPadrao);
  return parcela > 0 ? { prazo: financiamento.prazoPadrao, parcela, entradaPct: Math.round(financiamento.entradaPadrao * 100) } : null;
}
