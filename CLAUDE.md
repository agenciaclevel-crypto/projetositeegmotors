# EG Motors — site novo (SITE BASE do C-LEVEL OS)

Site-vitrine da EG Motors (Natal/RN), feito pela Agência C-Level a partir da
SITE BASE (`AGENCIA C-LEVEL/SITES/SITE BASE`). Next.js 15 (App Router, JS) +
Tailwind. Sem banco próprio.

## Regras

- **Uma fonte só: o CRM.** Estoque vem de `estoque-publico` (lib/estoque.js).
  Nada de banco, painel ou cadastro de carro no site.
- **Lead entra no CRM**: formulários com `data-clevel-form` (campos `nome`,
  `telefone`, `mensagem`) são lidos pelo pixel do OS. A exceção é o
  `/feirao`, que fala direto com `atendimento-loja` (modo evento, com IA).
- Identidade em `lib/marca.js`, tokens em `app/globals.css`, arquivos em
  `public/marca`. Nenhum componente tem cor ou nome da loja por dentro.
- IDs de rastreio (pixel do OS, Meta, GA4) só em `MARCA`/env.
- Páginas estáticas com `revalidate = 300`. Não trocar por dinâmica.
- Fontes do npm (`@fontsource`), nunca `next/font`.
- Dado que falta some da tela: nunca "0 km", "0/2024" ou "—".
- Nunca expor preço mínimo, custo, chassi, RENAVAM, placa ou consignante.
- Textos em português do Brasil.
- Lógica dos componentes é da base: melhoria vai pra SITE BASE e desce pras
  lojas. Aqui só muda aparência, textos e o que é só da EG (feirão,
  agenciamento, feed, rastreio).
- O feirão (lib/feirao.js) fica só em `/feirao` e no menu; a home não leva
  nada do evento. Condições do evento são as aprovadas no CRM.

## Só da EG (candidatos a subir pra base)

- `components/Rastreio.jsx` — Meta Pixel + GA4 da loja.
- `app/feirao`, `components/FormFeirao.jsx`, `components/VitrineFeirao.jsx`,
  `lib/feirao.js` — página de evento com IA.
- `app/agenciamento`, `components/FormAgenciamento.jsx`.
- `app/feed/estoque.xml` — feed dos portais.
- `comAno()` em lib/estoque.js — mostra o ano-modelo quando falta o de fabricação.
- Redirecionamentos do site anterior em `next.config.mjs`.
