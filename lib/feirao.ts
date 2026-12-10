/**
 * Feirão de Fim de Ano EG Motors — dados da página /feirao.
 *
 * O evento está cadastrado no C-LEVEL CRM (tabela eventos, slug abaixo). O
 * cadastro da página entra nos DOIS lugares:
 *   - no banco deste site (leads), como qualquer lead do site;
 *   - no CRM, pela função pública atendimento-loja (modo "evento"), que grava o
 *     lead ligado ao evento; a IA da loja responde na própria página
 *     (components/ChatFeirao.tsx) e marca a visita nos dias do feirão.
 * As condições abaixo são as aprovadas no CRM em 10/12/2026. Mudou a condição
 * lá, mude aqui também.
 */

export const FEIRAO = {
  nome: "Feirão de Fim de Ano",
  slugCrm: "feirao-de-fim-de-ano-eg-motors",
  inicio: "2026-12-18",
  fim: "2026-12-20",
  // Fim do último dia no horário de Natal (20h, UTC-3) = 23h UTC.
  encerraEm: "2026-12-20T23:00:00Z",
  dias: [
    { data: "2026-12-18", semana: "Sexta", dia: "18", abre: "08h", fecha: "20h" },
    { data: "2026-12-19", semana: "Sábado", dia: "19", abre: "08h", fecha: "20h" },
    { data: "2026-12-20", semana: "Domingo", dia: "20", abre: "08h", fecha: "20h" },
  ],
  condicoes: [
    { titulo: "Taxa a partir de 1,2%", texto: "Financiamento com taxa especial nos três dias de feirão." },
    { titulo: "1ª parcela depois do Carnaval", texto: "Compre agora e comece a pagar só depois do Carnaval." },
    { titulo: "Concorra a uma Kawasaki Ninja 500", texto: "Comprou qualquer carro no feirão, concorre à moto." },
  ],
  atrativos: [
    { titulo: "Café da manhã", texto: "Todos os dias do feirão." },
    { titulo: "Feijoada caseira", texto: "Feita em casa, servida no feirão." },
    { titulo: "Avaliação na hora", texto: "Traga seu usado: a avaliação é presencial, com bônus no feirão." },
  ],
  ressalva: "Sujeito a análise de crédito. Condições válidas de 18 a 20/12/2026 para compras feitas no feirão.",
} as const;

/** Endpoint público da IA/cadastro do C-LEVEL CRM. A chave é pública por
 * desenho: a função só aceita chamadas vindas dos domínios liberados da loja. */
export const CRM_ATENDIMENTO = {
  url: "https://pgdpjlzhiqsiaogyotje.supabase.co/functions/v1/atendimento-loja",
  chave: "px_b7cea515373e4817952ef8c0",
};

export const feiraoEncerrado = (agora = Date.now()) => agora > Date.parse(FEIRAO.encerraEm);
