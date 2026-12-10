# Site da EG Motors — versão nova (base do C-LEVEL OS)

Site da EG Motors (Natal/RN) refeito a partir da **SITE BASE** da agência
(módulo `mkt-website`). Feito em 10/12/2026. **Ainda não está no ar**: o
egmotorsrn.com continua com o site anterior até o Ramon decidir a troca.

## O que muda em relação ao site anterior

| | Site anterior (no ar) | Este |
|---|---|---|
| Estoque | Banco próprio do site + painel (`/painel`) | C-LEVEL OS (`estoque-publico`). Sem banco, sem painel: carro cadastrado no CRM aparece aqui |
| Leads | Tabela do próprio site | Pixel do OS: WhatsApp e formulários viram lead no CRM |
| Feirão | Cadastro grava no site e no CRM | Cadastro direto no CRM, com a IA da loja na própria página |
| Fichas | `/veiculo/<slug>` | `/estoque/<marca-modelo-ano>-<id>` (o endereço antigo redireciona pro estoque) |

O estoque (29 carros, 257 fotos) foi importado do site anterior para o CRM
em 10/12/2026, pelo feed `/feed/estoque.xml`, e as fotos foram copiadas
para o storage do CRM. **A partir da troca, a loja cadastra carro no CRM.**
Enquanto a troca não acontece, carro novo cadastrado no painel antigo não
aparece aqui (dá pra reimportar pelo mesmo feed: ele atualiza sem duplicar).

## Aparência (a da própria EG, não a de outra loja)

- Fonte de título: **Oswald** em caixa-alta. Texto: Inter. Números: JetBrains Mono.
- Tema: **grafite `#0E0F12` + dourado `#C7A25C`**, fundo liso (sem grade).
- Cantos retos (3px). Botão dourado com texto grafite.
- Página do feirão: Barlow Condensed itálica, placas e botões em degradê
  dourado, no padrão das artes do evento.
- Contraste medido: dourado sobre grafite 7,9:1 (texto e botão); branco
  sobre dourado 2,4:1 (reprovado, não é usado).
- Logo: o símbolo "EG" foi recortado do ícone do site anterior e o
  letreiro "MOTORS" é texto ao lado. **Falta o arquivo oficial do logo**
  (SVG ou PNG transparente) para trocar em `public/marca/`.

## Páginas

`/` · `/estoque` · `/estoque/<carro>` (simulador, formulário, itens) ·
`/feirao` (evento de 18 a 20/12/2026; sai do menu sozinho depois) ·
`/vender` · `/agenciamento` · `/contato` · `/privacidade` ·
`/feed/estoque.xml` (portais) · `/sitemap.xml` · prévia de link.

A home não tem nada do feirão: o evento vive só em `/feirao` (pedido do Ramon).

## O que falta / confirmar com a loja

- **Decidir a troca** do site no egmotorsrn.com (juntar a branch `site-v2`
  ao `main` do repositório `agenciaclevel-crypto/projetositeegmotors`).
- **Acesso ao CRM pra loja**: a EG não tem vendedor nem gestor ativo no
  C-LEVEL OS. Sem isso ninguém atende os leads nem cadastra carro.
- Taxa e prazos do simulador (está com 1,9% a.m. e 24/36/48/60x, padrão da base).
- Marcar 4 ou mais carros como destaque no CRM (hoje nenhum: a home usa "No pátio agora").
- Banners da home: os do site anterior não vieram (ficam no banco antigo).
  Sobem pelo CRM, em Site da loja › Vitrine do site.

## Furos do estoque (corrigir no CRM)

- Os 29 carros estão **sem ano de fabricação** (o site antigo gravava 0): o
  site mostra só o ano-modelo.
- 3 carros com **km zerado**: a linha de km some até corrigir.
- 8 carros sem descrição/opcionais; 2 com uma foto só (Golf Sportline 2011
  e HB20 Comfort Plus 2018).
- Conferir marcas: "Jeacoo 5 Luxury" (Jaecoo?) e "GWM Omoda 5" (Omoda é marca própria).

## Rodar

```
npm ci
npm run build && npm start        # http://localhost:3000
PREVIEW_FOTOS=1 npm run build      # sem acesso ao storage: fotos viram placeholder
```

Publicação: pelo GitHub (a Vercel publica a cada push no repositório
`agenciaclevel-crypto/projetositeegmotors`). Variáveis em `.env.example`.
