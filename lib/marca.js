/* ============================================================
   IDENTIDADE DA LOJA — o único arquivo que muda de loja pra loja.

   EG Motors (Natal/RN): grafite + dourado, Oswald em caixa-alta, cantos
   retos. Nome, cidade, endereço e chave do pixel saem do cadastro da loja
   no C-LEVEL OS (tabela lojas); o que está aqui é o retrato de quando o
   site foi feito. O endpoint do estoque manda a versão atual do endereço
   e o rodapé prefere ela.
   ============================================================ */

export const MARCA = {
  nome: "EG Motors",
  nomeCurto: "EG Motors",
  slugLoja: process.env.NEXT_PUBLIC_LOJA_SLUG || "eg-motors",

  /* Domínio da loja. NEXT_PUBLIC_SITE_URL, quando existe, manda. Enquanto
     o site responde num *.vercel.app ele não é indexado — ver lib/site.js. */
  dominio: "https://egmotorsrn.com",

  /* Chave PÚBLICA do pixel do C-LEVEL OS (lojas.site_chave_publica). */
  chavePixel: process.env.NEXT_PUBLIC_PIXEL_CHAVE || "px_b7cea515373e4817952ef8c0",

  /* Arquivos em public/marca. O símbolo "EG" foi recortado do ícone do
     site anterior (não há arquivo vetorial oficial aqui): "escuro" é o
     branco, pra fundo escuro; "claro" é o grafite, pra fundo claro. O
     letreiro "MOTORS" é texto, escrito ao lado no cabeçalho. */
  logo: {
    escuro: "/marca/eg-reverso.png",
    claro: "/marca/eg.png",
    largura: 471,
    altura: 230,
    letreiro: "Motors",
  },

  /* O logo é branco/preto, sem cor viva: o acento é o dourado que a loja
     já usa em tudo (site anterior, artes, fachada). Medidas:
     dourado #C7A25C sobre o grafite #0E0F12 = 7,9:1 (serve como texto);
     grafite sobre o dourado = 7,9:1 (texto de botão); branco sobre o
     dourado = 2,4:1 (reprova — botão dourado nunca leva texto branco). */
  cores: {
    ouro: "#C7A25C",
    ouroForte: "#9A742F",
    ouroBrilho: "#E7D6AE",
    fundo: "#0E0F12",
    marcaForte: "#9A742F",
    branco: "#F3F0E9",
  },

  /* Fonte da prévia de link (opengraph-image), do npm. */
  fonteOg: {
    nome: "Oswald",
    arquivo: "node_modules/@fontsource/oswald/files/oswald-latin-600-normal.woff",
  },

  // Onde encontrar a loja. Endereço e CEP vieram do cadastro no CRM.
  contato: {
    whatsapp: "5584991497373",
    cidade: "Natal",
    uf: "RN",
    endereco: "Av. Dão Silveira, 8000 - Loja 02 - Pitimbu, Natal - RN",
    cep: "59066-180",
    mapaEmbed: null,
    instagram: "egmotorsrn",
    // Do site anterior da loja ("Seg a Sex, 08h às 18h" / "Sáb, 08h às 13h").
    horarios: [["Segunda a sexta", "8h às 18h"], ["Sábado", "8h às 13h"]],
    // Cidades que o site anterior já dizia atender.
    cidadesAtendidas: ["Parnamirim", "São Gonçalo do Amarante", "Macaíba", "Extremoz"],
  },

  /* Simulador de parcela da ficha: estimativa (tabela Price), não
     proposta. Taxa padrão da base até a loja confirmar a dela. */
  financiamento: {
    taxaMes: 0.019,
    prazos: [24, 36, 48, 60],
    prazoPadrao: 48,
    entradaPadrao: 0.3,
    entradaMaxima: 0.8,
  },

  /* Rastreio de anúncio da própria loja (os mesmos IDs do site anterior,
     pra campanha em andamento não perder a medição). Vazio = não carrega. */
  rastreio: {
    metaPixel: process.env.NEXT_PUBLIC_META_PIXEL || "1111162774934147",
    ga4: process.env.NEXT_PUBLIC_GA4 || "G-Y02WZDZE08",
  },

  // O que a loja diz de si — os textos que já estavam no site dela.
  discurso: {
    chamada: "O carro certo, com a procedência que você merece.",
    chamadaPartes: ["O carro certo,", "com a procedência que você merece."],
    apoio:
      "Novos e seminovos revisados em Natal/RN, com laudo cautelar e transferência feita aqui na loja.",
    provas: [
      ["Laudo cautelar", "Procedência conferida antes de o carro ir pra vitrine."],
      ["Transferência na loja", "A documentação é resolvida aqui, sem você correr atrás."],
      ["Troca e financiamento", "Seu usado entra no negócio e a parcela é simulada na hora."],
    ],
  },
};

/* Quem faz e mantém o site. Aparece no rodapé de todo site de loja —
   é o crédito da agência em cada cliente. */
export const AGENCIA = {
  nome: "C-LEVEL",
  site: "https://agenciaclevel.com",
};

/* Mensagem de WhatsApp já preenchida com o carro que a pessoa estava
   vendo. Chegar com "olá" faz o vendedor perguntar tudo de novo. */
export function linkWhatsApp(texto) {
  const msg = encodeURIComponent(texto || `Olá! Vim pelo site da ${MARCA.nomeCurto}.`);
  return `https://wa.me/${MARCA.contato.whatsapp}?text=${msg}`;
}

/* "5584991497373" → "(84) 99149-7373", pra mostrar e pro link tel:. */
export function telefoneLoja() {
  let d = String(MARCA.contato.whatsapp || "").replace(/\D/g, "");
  if (d.length > 11 && d.startsWith("55")) d = d.slice(2);
  const texto = d.length === 11
    ? `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`
    : d.length === 10 ? `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}` : d;
  return { texto, tel: d ? `tel:+55${d}` : null };
}

/* Endereço para mostrar: o que o CRM mandou na última atualização do
   estoque, senão o retrato deste arquivo. Nunca inventa. */
export function enderecoDe(loja) {
  return {
    endereco: loja?.endereco || MARCA.contato.endereco || null,
    cep: loja?.cep || MARCA.contato.cep || null,
    cidade: loja?.cidade || MARCA.contato.cidade,
    uf: loja?.uf || MARCA.contato.uf,
  };
}
