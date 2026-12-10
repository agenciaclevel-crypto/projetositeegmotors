"use client";

import { useState } from "react";
import Link from "next/link";
import { MARCA } from "../lib/marca.js";
import { PADRAO_TELEFONE, mascaraTelefone, primeiroNome, juntar } from "../lib/lead.js";
import { Campo, Marcador, classeEntrada, estiloEntrada } from "./Campo.jsx";
import Enviado from "./Enviado.jsx";

/* Formulário da página "Venda ou troque seu carro".

   Mesmo caminho do formulário da ficha: `data-clevel-form` → o pixel do
   C-LEVEL OS cria o lead no CRM com nome, telefone e mensagem. O pixel só
   conhece esses três campos, então os dados do carro (modelo, ano, km,
   valor, intenção, detalhes) entram montados na mensagem — nomes de
   campo que o pixel não lê de propósito, pra não sair duplicado. */

const INTENCOES = [
  ["vender", "Vender"],
  ["trocar", "Trocar por um do estoque"],
  ["avaliar", "Só quero saber quanto vale"],
];

const soDigitos = (v) => String(v || "").replace(/\D/g, "");
const milhar = (v) => {
  const d = soDigitos(v).slice(0, 9);
  return d ? Number(d).toLocaleString("pt-BR") : "";
};

export default function FormAvaliacao() {
  const [d, setD] = useState({ nome: "", telefone: "", carro: "", ano: "", km: "", valor: "", detalhes: "" });
  const [intencao, setIntencao] = useState("vender");
  const [enviado, setEnviado] = useState(false);
  const muda = (campo, formata) => (e) => setD({ ...d, [campo]: formata ? formata(e.target.value) : e.target.value });

  const rotuloIntencao = INTENCOES.find(([id]) => id === intencao)?.[1];
  const mensagem = juntar([
    `[Avaliação] ${rotuloIntencao}`,
    d.carro.trim(),
    d.ano.trim() && `ano ${d.ano.trim()}`,
    d.km && `${d.km} km`,
    d.valor && `pretende R$ ${d.valor}`,
    d.detalhes.trim() && `obs: ${d.detalhes.trim()}`,
  ]);

  if (enviado) {
    return (
      <Enviado
        titulo={`Recebemos, ${primeiroNome(d.nome)}!`}
        texto={`Os dados do seu ${d.carro.trim()} chegaram na ${MARCA.nomeCurto}. A avaliação vem pelo WhatsApp ${d.telefone}.`}
        mensagemWhats={`Olá! Sou ${d.nome}. ${mensagem}.`}
      />
    );
  }

  return (
    <form
      data-clevel-form
      method="post"
      onSubmit={(e) => { e.preventDefault(); setEnviado(true); }}
      className="cartao p-5 sm:p-7"
    >
      <input type="hidden" name="mensagem" value={mensagem} />

      <fieldset>
        <legend className="olho mb-3">O que você quer fazer</legend>
        <div className="flex flex-col sm:flex-row sm:flex-wrap gap-x-5 gap-y-2.5">
          {INTENCOES.map(([id, rotulo]) => (
            <Marcador key={id} type="radio" name="intencao-avaliacao" value={id} checked={intencao === id} onChange={() => setIntencao(id)}>
              {rotulo}
            </Marcador>
          ))}
        </div>
      </fieldset>

      <div className="olho mt-6 mb-3">Seu carro</div>
      <div className="grid gap-3 sm:grid-cols-2">
        <Campo rotulo="Marca, modelo e versão" className="sm:col-span-2">
          <input
            name="carro-avaliacao"
            required
            minLength={3}
            maxLength={120}
            placeholder="Ex.: Chevrolet Onix LT 1.0"
            value={d.carro}
            onChange={muda("carro")}
            className={classeEntrada}
            style={estiloEntrada}
          />
        </Campo>
        <Campo rotulo="Ano">
          <input
            name="ano-avaliacao"
            inputMode="numeric"
            maxLength={9}
            placeholder="2020/2021"
            value={d.ano}
            onChange={muda("ano", (v) => v.replace(/[^\d/]/g, ""))}
            className={`${classeEntrada} num`}
            style={estiloEntrada}
          />
        </Campo>
        <Campo rotulo="Quilometragem">
          <input
            name="km-avaliacao"
            inputMode="numeric"
            placeholder="80.000"
            value={d.km}
            onChange={muda("km", milhar)}
            className={`${classeEntrada} num`}
            style={estiloEntrada}
          />
        </Campo>
        <Campo rotulo="Quanto você quer nele" dica="opcional" className="sm:col-span-2">
          <input
            name="valor-avaliacao"
            inputMode="numeric"
            placeholder="R$ 60.000"
            value={d.valor ? `R$ ${d.valor}` : ""}
            onChange={muda("valor", milhar)}
            className={`${classeEntrada} num`}
            style={estiloEntrada}
          />
        </Campo>
        <Campo rotulo="Algo que a loja deva saber" dica="opcional" className="sm:col-span-2">
          <textarea
            name="detalhes-avaliacao"
            rows={3}
            maxLength={400}
            placeholder="Estado de conservação, se é único dono, se tem financiamento em aberto…"
            value={d.detalhes}
            onChange={muda("detalhes")}
            className="w-full px-3.5 py-2.5 rounded-lg text-[14px] outline-none resize-y placeholder:opacity-60"
            style={estiloEntrada}
          />
        </Campo>
      </div>

      <div className="olho mt-6 mb-3">Seu contato</div>
      <div className="grid gap-3 sm:grid-cols-2">
        <Campo rotulo="Seu nome">
          <input
            name="nome"
            required
            minLength={2}
            maxLength={80}
            autoComplete="name"
            value={d.nome}
            onChange={muda("nome")}
            className={classeEntrada}
            style={estiloEntrada}
          />
        </Campo>
        <Campo rotulo="WhatsApp com DDD">
          <input
            name="telefone"
            type="tel"
            required
            inputMode="tel"
            autoComplete="tel-national"
            pattern={PADRAO_TELEFONE}
            title="WhatsApp com DDD, ex.: (84) 99999-9999"
            placeholder="(84) 99999-9999"
            value={d.telefone}
            onChange={muda("telefone", mascaraTelefone)}
            className={`${classeEntrada} num`}
            style={estiloEntrada}
          />
        </Campo>
      </div>

      <button
        type="submit"
        className="mt-6 w-full h-12 rounded-xl font-semibold text-[14.5px]"
        style={{ background: "var(--marca-cor)", color: "var(--marca-cor-tinta)" }}
      >
        Pedir avaliação
      </button>
      <p className="mt-2.5 text-[11.5px] leading-relaxed text-suave">
        Sem compromisso: pedir avaliação não obriga a vender. Seus dados vão só pra {MARCA.nomeCurto}.{" "}
        <Link href="/privacidade" className="underline underline-offset-2 hover:text-tinta">Privacidade</Link>
      </p>
    </form>
  );
}
