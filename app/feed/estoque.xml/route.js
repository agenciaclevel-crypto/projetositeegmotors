import { buscarEstoque } from "../../../lib/estoque.js";
import { MARCA } from "../../../lib/marca.js";
import { caminhoVeiculo } from "../../../lib/formato.js";
import { SITE } from "../../../lib/site.js";

/* Feed de estoque para os portais de anúncio (o mesmo endereço e o mesmo
   formato do site anterior da loja, pra quem já importa daqui não quebrar).
   Agora lê do CRM, como o resto do site. Cada portal tem seu dialeto de
   tags: confirmar com o suporte do portal antes de ligar um novo. */

export const revalidate = 600;

const esc = (v) => String(v ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export async function GET() {
  const { veiculos, loja } = await buscarEstoque();
  const itens = veiculos.map((v) => `    <veiculo>
      <codigo>${esc(v.id)}</codigo>
      <marca>${esc(v.marca)}</marca>
      <modelo>${esc(v.modelo)}</modelo>
      <versao>${esc(v.versao)}</versao>
      <anoFabricacao>${esc(v.ano_fabricacao || "")}</anoFabricacao>
      <anoModelo>${esc(v.ano_modelo || "")}</anoModelo>
      <quilometragem>${Number(v.km) > 0 ? Number(v.km) : ""}</quilometragem>
      <cambio>${esc(v.cambio)}</cambio>
      <combustivel>${esc(v.combustivel)}</combustivel>
      <cor>${esc(v.cor)}</cor>
      <preco>${Number(v.preco) > 0 ? Number(v.preco) : ""}</preco>
      <observacao>${esc(v.descricao)}</observacao>
      <urlAnuncio>${esc(`${SITE}${caminhoVeiculo(v)}`)}</urlAnuncio>
      <fotoPrincipal>${esc(v.foto_principal)}</fotoPrincipal>
      <fotos>
${(v.fotos || []).map((f) => `        <foto>${esc(f)}</foto>`).join("\n")}
      </fotos>
    </veiculo>`).join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<estoque>
  <revenda>
    <nome>${esc(MARCA.nome)}</nome>
    <cidade>${esc(loja?.cidade || MARCA.contato.cidade)}</cidade>
    <uf>${esc(loja?.uf || MARCA.contato.uf)}</uf>
    <telefone>${esc(MARCA.contato.whatsapp)}</telefone>
    <atualizadoEm>${new Date().toISOString()}</atualizadoEm>
    <totalVeiculos>${veiculos.length}</totalVeiculos>
  </revenda>
  <veiculos>
${itens}
  </veiculos>
</estoque>`;

  return new Response(xml, {
    headers: { "Content-Type": "application/xml; charset=utf-8", "Cache-Control": "public, s-maxage=600, stale-while-revalidate=1800" },
  });
}
