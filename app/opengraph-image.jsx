import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { MARCA } from "../lib/marca.js";
import { buscarEstoque } from "../lib/estoque.js";
import { money } from "../lib/formato.js";

/* Imagem da prévia do link (WhatsApp, Instagram, Google). Sem ela, o
   link do site compartilhado sai sem foto — e link sem foto no WhatsApp
   quase ninguém abre. Gerada no build com o logo reverso sobre o fundo
   do site, na fonte do site, e com o número de carros do dia. */

export const revalidate = 300;
export const alt = `${MARCA.nome} — seminovos em ${MARCA.contato.cidade}/${MARCA.contato.uf}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Imagem() {
  const raiz = process.cwd();
  const [logo, fonte, { veiculos }] = await Promise.all([
    readFile(path.join(raiz, "public", MARCA.logo.escuro)),
    readFile(path.join(raiz, MARCA.fonteOg.arquivo)),
    buscarEstoque(),
  ]);
  const precos = veiculos.map((v) => Number(v.preco)).filter((n) => n > 0);
  const menor = precos.length ? money(Math.min(...precos)) : null;
  const logoUri = `data:image/png;base64,${logo.toString("base64")}`;
  const alturaLogo = 150;
  const larguraLogo = Math.round((MARCA.logo.largura / MARCA.logo.altura) * alturaLogo);

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px 80px",
          background: `radial-gradient(900px 520px at 30% 0%, ${MARCA.cores.marcaForte}66, ${MARCA.cores.fundo} 70%)`,
          backgroundColor: MARCA.cores.fundo,
          color: "#FFFFFF",
          fontFamily: MARCA.fonteOg.nome,
        }}
      >
        <img src={logoUri} width={larguraLogo} height={alturaLogo} alt="" />
        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <div style={{ fontSize: 60, fontWeight: 700, lineHeight: 1.05, letterSpacing: -2, maxWidth: 900 }}>
            {MARCA.discurso.chamada}
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 14, fontSize: 28, color: "#C3C8D4" }}>
            <span>{veiculos.length} {veiculos.length === 1 ? "veículo" : "veículos"} no pátio</span>
            {menor && <span style={{ color: "#5C6373" }}>·</span>}
            {menor && <span>a partir de {menor}</span>}
            <span style={{ color: "#5C6373" }}>·</span>
            <span>{MARCA.contato.cidade}/{MARCA.contato.uf}</span>
          </div>
        </div>
      </div>
    ),
    { ...size, fonts: [{ name: MARCA.fonteOg.nome, data: fonte, weight: 700, style: "normal" }] },
  );
}
