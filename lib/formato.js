/* Formatação em português. Fica junto porque preço e km aparecem em toda
   tela e divergência de formato entre o card e a ficha chama atenção. */

export const money = (v) => {
  const n = Number(v);
  if (!n || isNaN(n)) return "Sob consulta";
  return n.toLocaleString("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 });
};

/* Km zero em seminovo é cadastro incompleto, não carro novo: mostrar
   "0 km" mentiria pro comprador. Devolve null e a linha some do cartão e
   da ficha até a loja corrigir no CRM. */
export const km = (v) => {
  const n = Number(v);
  if (!n || isNaN(n) || n <= 0) return null;
  return `${n.toLocaleString("pt-BR", { maximumFractionDigits: 0 })} km`;
};

const CAMBIO = { manual: "Manual", automatico: "Automático", automatizado: "Automatizado", cvt: "CVT" };
const COMBUSTIVEL = { flex: "Flex", gasolina: "Gasolina", diesel: "Diesel", etanol: "Etanol", hibrido: "Híbrido", eletrico: "Elétrico", gnv: "GNV" };

const bonito = (mapa, v) => {
  if (!v) return null;
  const k = String(v).toLowerCase().trim();
  return mapa[k] || v.charAt(0).toUpperCase() + v.slice(1).toLowerCase();
};

export const cambio = (v) => bonito(CAMBIO, v);
export const combustivel = (v) => bonito(COMBUSTIVEL, v);

/* O título vem do sistema antigo todo em caixa-alta. "CHEVROLET ONIX 1.4
   MPFI LT 8V FLEX 4P MANUAL" gritando na tela inteira cansa a leitura —
   mas siglas técnicas (LT, 4P, 8V, CD, 4X4) precisam continuar maiúsculas,
   senão viram outra coisa. */
const SIGLAS = /^(\d*[A-Z]{1,3}\d*|\d+[VP]|4X4|4X2|CD|CS|MPFI|TSI|THP|GDI|TDI|CVT|AT|MT|LT|LTZ|LS|XLS|XLT|SE|SEL|GLS|GLX|EX|LX|RS|GT|TB)$/;

export function titulo(t) {
  if (!t) return "Veículo";
  return t
    .split(/\s+/)
    .map((p) => {
      const limpo = p.replace(/[^A-Za-zÀ-ÿ0-9]/g, "");
      if (SIGLAS.test(limpo.toUpperCase()) && limpo.length <= 5) return p.toUpperCase();
      if (/\d/.test(p)) return p.toUpperCase();
      return p.charAt(0).toUpperCase() + p.slice(1).toLowerCase();
    })
    .join(" ");
}

/* URL amigável: /estoque/chevrolet-onix-2013-<id>. O id no fim garante
   que nunca colide, o resto existe pro Google e pra quem lê o link. */
export function caminhoVeiculo(v) {
  const base = [v.marca, v.modelo, v.ano_modelo]
    .filter(Boolean)
    .join(" ")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  return `/estoque/${base}-${v.id}`;
}

export const idDoCaminho = (slug) => String(slug || "").slice(-36);
