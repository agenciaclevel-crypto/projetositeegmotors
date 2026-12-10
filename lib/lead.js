/* Utilidades dos formulários do site (ficha, vender/trocar).

   O formulário não grava nada sozinho: ele leva `data-clevel-form`, e o
   pixel do C-LEVEL OS (px.js, carregado no layout) lê os campos `nome`,
   `telefone` e `mensagem` no envio e cria o lead no CRM — já amarrado ao
   carro da página (meta clevel-veiculo) e à origem da visita (UTM, gclid,
   fbclid). O pixel só dispara se o navegador deixar o formulário ser
   enviado, então a validação é a nativa do HTML (required + pattern):
   formulário inválido nem chega a sair. */

export const PADRAO_TELEFONE = "\\(\\d{2}\\) \\d{4,5}-\\d{4}";

/* Máscara do WhatsApp enquanto a pessoa digita: "84996895218" →
   "(84) 99689-5218". Quem cola com +55 na frente também cai certo. */
export function mascaraTelefone(valor) {
  let d = String(valor || "").replace(/\D/g, "");
  if (d.length > 11 && d.startsWith("55")) d = d.slice(2);
  d = d.slice(0, 11);
  if (!d) return "";
  if (d.length <= 2) return `(${d}`;
  if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
}

export const primeiroNome = (nome) => String(nome || "").trim().split(/\s+/)[0] || "";

/* Junta as partes da mensagem que vai pro CRM numa linha legível,
   pulando o que está vazio. */
export const juntar = (partes) => partes.filter(Boolean).join(" · ");
