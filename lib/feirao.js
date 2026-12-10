/* Feirão de Fim de Ano EG Motors — dados da página /feirao.

   O evento está cadastrado no C-LEVEL CRM (tabela eventos, slug abaixo).
   O cadastro da página vai para a função pública atendimento-loja em modo
   "evento": o lead nasce no CRM ligado ao evento e a IA da loja continua a
   conversa ali mesmo, oferecendo só os dias e horários do feirão.

   As condições abaixo são as aprovadas no CRM em 10/12/2026. Mudou a
   condição lá, mude aqui também. Passado o fim, o link sai do menu e do
   topo da home sozinho. */

export const FEIRAO = {
  nome: "Feirão de Fim de Ano",
  slugCrm: "feirao-de-fim-de-ano-eg-motors",
  inicio: "2026-12-18",
  fim: "2026-12-20",
  // Fim do último dia no horário de Natal (20h, UTC-3) = 23h UTC.
  encerraEm: "2026-12-20T23:00:00Z",
  dias: [
    { data: "2026-12-18", semana: "Sexta", dia: "18" },
    { data: "2026-12-19", semana: "Sábado", dia: "19" },
    { data: "2026-12-20", semana: "Domingo", dia: "20" },
  ],
  condicoes: [
    ["Taxa a partir de 1,2%", "Financiamento com taxa especial nos três dias de feirão."],
    ["1ª parcela depois do Carnaval", "Compre agora e comece a pagar só depois do Carnaval."],
    ["Concorra a uma Kawasaki Ninja 500", "Comprou qualquer carro no feirão, concorre à moto."],
  ],
  atrativos: [
    ["Café da manhã", "Todos os dias do feirão."],
    ["Feijoada caseira", "Feita em casa, servida no feirão."],
    ["Avaliação na hora", "Traga seu usado: a avaliação é presencial, com bônus no feirão."],
  ],
  ressalva: "Sujeito a análise de crédito. Condições válidas de 18 a 20/12/2026 para compras feitas no feirão.",
};

export const feiraoEncerrado = (agora = Date.now()) => agora > Date.parse(FEIRAO.encerraEm);

/* Aviso que a vitrine da página manda ao formulário quando a pessoa toca num carro. */
export const EVENTO_CARRO = "feirao:carro";
