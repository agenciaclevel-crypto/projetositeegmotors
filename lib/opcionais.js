/* A descrição do carro, do jeito que o site mostra.

   Estoque importado do Revenda Mais chega no CRM com os opcionais colados
   num texto só: "Opcionais: ABSAirbagAlarmeAr-condicionadoCâmbio
   Automático…" (às vezes com espaço entre um item e outro, às vezes não).
   Aqui a gente separa de volta em itens, tira o que é redundante e aparta o
   que é procedência (único dono, revisões, IPVA) do que é equipamento.
   Texto livre escrito pela loja passa direto.

   O conserto de raiz é o importador do CRM guardar os opcionais como
   lista; isto deixa o site apresentável com o dado que existe hoje, e não
   atrapalha quando o dado vier limpo (lista com vírgula também funciona). */

const MAI = "A-ZÀ-ÖØ-Þ";
const MIN = "a-zß-öø-ÿ";

// Onde um item colado termina e o próximo começa:
// "AlarmeAr-condicionado" (minúscula→Maiúscula) e "ABSAirbag" (sigla→Palavra).
const EMENDA = new RegExp(`(?<=[${MIN}])(?=[${MAI}])|(?<=[${MAI}0-9)])(?=[${MAI}][${MIN}])`, "u");
const COMECA_MAI = new RegExp(`^[${MAI}0-9]`, "u");
const COMECA_MIN = new RegExp(`^[${MIN}]`, "u");
const SO_MAI = new RegExp(`^[${MAI}]{2,}$`, "u");

// Palavras que ligam um nome ao outro dentro do mesmo item ("Controle de Tração").
const LIGA = new Set(["de", "do", "da", "dos", "das", "com", "sem", "no", "na", "nos", "nas", "e", "a", "o", "em", "por", "para"]);
const SIGLAS = new Set(["ABS", "EBD", "USB", "GPS", "IPVA", "CD", "DVD", "LED", "TPMS", "ESP", "CVT", "AWD", "SUV", "TV", "DRL", "ACC"]);

const chave = (t) => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/\s+/g, " ").trim();

// Itens do cadastro de opcionais que aparecem nos estoques da carteira, já
// na grafia que o site mostra (a comparação ignora acento e maiúscula).
const CATALOGO = new Map([
  "ABS", "ABS+EBD", "Airbag", "Airbag cortina", "Airbag duplo", "Airbag lateral", "Alarme", "Alarme inteligente",
  "Alerta de colisão frontal", "Alerta de mudança de faixa", "Alerta de ponto cego", "Apoio de braço", "Ar quente",
  "Ar-condicionado", "Ar-condicionado digital", "Ar-condicionado dual zone", "Assistente de rampa",
  "Assistente de permanência em faixa", "Auto hold", "Banco bipartido", "Banco elétrico", "Banco reclinável",
  "Bancos com memória de regulagem", "Bancos de couro", "Bancos esportivos", "Bluelink", "Calotas", "Capota marítima",
  "Carregador de celular por indução", "Carregador wireless", "Câmbio automático", "Câmbio manual", "Câmera 360 graus",
  "Câmera de ré", "CD", "Chave cópia/reserva", "Chave presencial", "Computador de bordo", "Console central",
  "Controle de estabilidade", "Controle de tração", "Controle de velocidade adaptativo",
  "Controle eletrônico dos amortecedores", "Controle no volante", "Descanso de braço central", "Desembaçador traseiro",
  "Direção elétrica", "Direção hidráulica", "Encosto de cabeça traseiro", "Engate", "Entrada auxiliar",
  "Espelhamento de celular", "Espelho retrovisor eletrocrômico", "Espelho retrovisor retrátil", "Farol de LED",
  "Farol de milha", "Farol de rodagem diurna", "Freio a disco nas 2 rodas", "Freio a disco nas 4 rodas",
  "Freio de mão eletrônico", "Frenagem automática de emergência", "Garantia de fábrica", "GPS", "Insulfilm",
  "IPVA pago", "Isofix", "Keyless entry system", "Kit multimídia", "Licenciamento pago", "Limpador traseiro",
  "Luz de neblina traseira", "Manual do proprietário", "MP3 player", "My Link", "Painel digital", "Piloto automático",
  "Porta-copos", "Porta-malas elétrico", "Porta-luvas climatizado", "Protetor de caçamba", "Rack no teto",
  "Rádio Bluetooth", "Regulagem de altura do banco", "Regulagem elétrica dos faróis",
  "Retrovisor com rebatimento elétrico", "Retrovisor elétrico", "Retrovisor fotocrômico", "Revisões em dia",
  "Revisões feitas na concessionária", "Rodas de liga leve", "Sensor de chuva", "Sensor de estacionamento",
  "Sensor de fadiga", "Sensor de iluminação", "Sistema Drive Mode", "Sistema Stop/Start", "Som", "Som multimídia",
  "Teto Sky Window", "Teto solar", "Teto solar panorâmico", "Trava elétrica", "Trio elétrico", "Turbo", "USB",
  "Único dono", "Vidros elétricos", "Vidros elétricos dianteiros", "Volante multifuncional",
  "Volante com regulagem de altura", "Volante com regulagem de altura e profundidade",
].map((t) => [chave(t), t]));
// Grafias do cadastro que diferem da que o site mostra.
for (const [de, para] of [
  ["Porta copos", "Porta-copos"], ["Porta Malas Elétrico", "Porta-malas elétrico"],
  ["Luz de neblina traseiro", "Luz de neblina traseira"], ["Regulagem Altura do Banco", "Regulagem de altura do banco"],
  ["Volante com multifunção", "Volante multifuncional"], ["4X4", "Tração 4x4"], ["4X2", "Tração 4x2"],
  ["CD", "CD player"], ["Chave Cópia/Reserva", "Chave reserva"],
]) CATALOGO.set(chave(de), para);

// O que vende o carro vem primeiro; o resto fica na ordem do cadastro.
const DESTAQUES = [
  "Teto solar panorâmico", "Teto Sky Window", "Teto solar", "Bancos de couro", "Câmera 360 graus", "Câmera de ré",
  "Controle de velocidade adaptativo", "Piloto automático", "Chave presencial", "Keyless entry system", "Painel digital",
  "Kit multimídia", "Som multimídia", "Espelhamento de celular", "Carregador wireless",
  "Carregador de celular por indução", "Alerta de ponto cego", "Frenagem automática de emergência",
  "Ar-condicionado digital", "Ar-condicionado dual zone", "Banco elétrico", "Farol de LED", "Sensor de estacionamento",
  "Rodas de liga leve", "Controle de estabilidade", "Controle de tração", "Airbag lateral", "Airbag cortina", "Isofix",
].map(chave);

// Item genérico some quando existe a versão específica ("Airbag" x "Airbag Duplo").
const GENERICOS = new Set(["airbag", "alarme", "ar-condicionado", "som", "teto solar", "volante com regulagem de altura"]);
const PROCEDENCIA = /^(unico dono|revis|garantia|ipva|licenci|manual do propriet|chave (copia|reserva)|laudo|nota fiscal|periciado|vistoriado|sem sinistro)/;
const NA_FICHA = /^cambio /; // câmbio já está na ficha técnica
// Procedência em ordem de peso pra quem compra.
const ORDEM_PROCEDENCIA = ["unico dono", "garantia", "revisoes feitas", "revis", "laudo", "periciado", "vistoriado", "sem sinistro", "nota fiscal", "ipva", "licenci", "manual", "chave"];
const pesoProcedencia = ({ k }) => {
  const i = ORDEM_PROCEDENCIA.findIndex((p) => k.startsWith(p));
  return i === -1 ? ORDEM_PROCEDENCIA.length : i;
};

// Pedaço sem item conhecido: quebra antes de palavra com maiúscula que vem
// depois de palavra minúscula ("Sensor de chuva Sensor de fadiga").
function partirSolto(palavras) {
  const itens = [];
  let atual = [];
  palavras.forEach((p, k) => {
    const ant = palavras[k - 1];
    if (atual.length && COMECA_MAI.test(p) && ant && COMECA_MIN.test(ant) && !LIGA.has(ant.toLowerCase())) {
      itens.push(atual.join(" "));
      atual = [];
    }
    atual.push(p);
  });
  if (atual.length) itens.push(atual.join(" "));
  return itens;
}

// Pedaço com vários itens separados só por espaço ("Trava Elétrica Vidros
// Elétricos"): acha o primeiro item conhecido (o mais longo) e segue.
function fatiar(palavras) {
  for (let i = 0; i < palavras.length; i++) {
    if (i > 0 && LIGA.has(palavras[i - 1].toLowerCase())) continue;
    for (let j = palavras.length; j > i; j--) {
      // item não termina antes de "e"/"de": "IPVA pago e licenciado" é um só
      if (j < palavras.length && LIGA.has(palavras[j].toLowerCase())) continue;
      const trecho = palavras.slice(i, j).join(" ");
      if (!CATALOGO.has(chave(trecho))) continue;
      return [...(i > 0 ? partirSolto(palavras.slice(0, i)) : []), trecho, ...fatiar(palavras.slice(j))];
    }
  }
  return palavras.length ? partirSolto(palavras) : [];
}

function caixa(item) {
  const t = item.split(" ").map((w) => (SO_MAI.test(w) && !SIGLAS.has(w) ? w.toLowerCase() : w)).join(" ");
  return t.charAt(0).toUpperCase() + t.slice(1);
}

export function separarItens(lista) {
  const brutos = String(lista)
    .replace(/(Air)(Bag)(?![a-z])/g, "Airbag")
    .replace(/(Car|Blue|My|Wi|On)(Play|Link|Fi|Star)(?![a-z])/g, "$1\u200b$2")
    .replace(/(\d[xX]\d)(?=[A-Za-zÀ-ÿ])/g, "$1 ")
    .replace(new RegExp(`(?<=[${MIN}])(?=\\d[xX]\\d)`, "gu"), " ")
    .split(/\s*[,;•\n]\s*/)
    .flatMap((parte) => parte.split(EMENDA))
    .flatMap((parte) => fatiar(parte.trim().split(/\s+/).filter(Boolean)))
    .map((i) => i.replace(/\u200b/g, "").replace(/[.\s]+$/, "").trim())
    .filter(Boolean);

  const vistos = new Set();
  const unicos = [];
  for (const bruto of brutos) {
    const k = chave(bruto);
    if (vistos.has(k) || NA_FICHA.test(k)) continue;
    vistos.add(k);
    unicos.push({ k, texto: CATALOGO.get(k) || caixa(bruto) });
  }
  const sobram = unicos.filter(({ k }) => !(GENERICOS.has(k) && unicos.some((o) => o.k !== k && o.k.startsWith(k + " "))));

  const procedencia = sobram
    .filter(({ k }) => PROCEDENCIA.test(k))
    .sort((a, b) => pesoProcedencia(a) - pesoProcedencia(b))
    .map((i) => i.texto);
  const itens = sobram
    .filter(({ k }) => !PROCEDENCIA.test(k))
    .map((i, ordem) => ({ ...i, peso: DESTAQUES.includes(i.k) ? DESTAQUES.indexOf(i.k) : DESTAQUES.length + ordem }))
    .sort((a, b) => a.peso - b.peso)
    .map((i) => i.texto);

  return { procedencia, itens };
}

/* A descrição importada que é só o título com o ano no meio não informa
   nada — só mostramos texto quando a loja escreveu algo de verdade. */
function textoProprio(texto, v) {
  if (!texto) return null;
  const palavras = (t) => new Set(String(t).toLowerCase().replace(/[^a-z0-9á-ú ]/gi, " ").split(/\s+/).filter((w) => w.length > 1));
  const doTexto = palavras(texto);
  for (const w of palavras(`${v.titulo} ${v.ano_fabricacao || ""} ${v.ano_modelo || ""}`)) doTexto.delete(w);
  return doTexto.size >= 3 ? texto : null;
}

export function lerDescricao(v) {
  const d = String(v?.descricao || "").trim();
  const m = d.match(/(^|\n)\s*(?:opcionais|itens|equipamentos)\s*:\s*/i);
  if (!m) return { procedencia: [], itens: [], texto: textoProprio(d, v) };

  const depois = d.slice(m.index + m[0].length);
  const fim = depois.search(/\n\s*\n/);
  const lista = fim === -1 ? depois : depois.slice(0, fim);
  const resto = [d.slice(0, m.index), fim === -1 ? "" : depois.slice(fim)].join("\n").trim();
  return { ...separarItens(lista), texto: textoProprio(resto, v) };
}
