"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { MARCA } from "../lib/marca.js";
import { money } from "../lib/formato.js";
import { PADRAO_TELEFONE, mascaraTelefone, primeiroNome, juntar } from "../lib/lead.js";
import { Campo, Marcador, classeEntrada, estiloEntrada } from "./Campo.jsx";
import Enviado from "./Enviado.jsx";

/* "Prefere que a gente chame você?" — o formulário da ficha.

   Não grava nada por conta própria: `data-clevel-form` faz o pixel do
   C-LEVEL OS ler nome, telefone e mensagem no envio e criar o lead no
   CRM, já com o carro da página (meta clevel-veiculo) e a origem da
   visita. A mensagem sai montada aqui: o carro, se tem troca e a última
   simulação que a pessoa fez (evento do Simulador). */
export default function FormInteresse({ carro, preco }) {
  const [nome, setNome] = useState("");
  const [telefone, setTelefone] = useState("");
  const [troca, setTroca] = useState(false);
  const [simulacao, setSimulacao] = useState(null);
  const [enviado, setEnviado] = useState(false);

  useEffect(() => {
    const ouvir = (e) => setSimulacao(e.detail);
    window.addEventListener("clevel:simulacao", ouvir);
    return () => window.removeEventListener("clevel:simulacao", ouvir);
  }, []);

  const mensagem = juntar([
    `Interesse no ${carro}${Number(preco) > 0 ? ` (${money(preco)})` : ""}`,
    troca && "tem carro pra dar na troca",
    simulacao && `simulou entrada de ${money(simulacao.entrada)} e ${simulacao.prazo}x de ${money(simulacao.parcela)}`,
  ]);

  if (enviado) {
    return (
      <Enviado
        titulo={`Recebemos, ${primeiroNome(nome)}!`}
        texto={`Um vendedor da ${MARCA.nomeCurto} vai chamar você no WhatsApp ${telefone} pra falar sobre o ${carro}.`}
        mensagemWhats={`Olá! Sou ${nome}. ${mensagem}.`}
      />
    );
  }

  return (
    <form
      data-clevel-form
      method="post"
      onSubmit={(e) => { e.preventDefault(); setEnviado(true); }}
      className="cartao p-5 sm:p-6"
    >
      <input type="hidden" name="mensagem" value={mensagem} />

      <div className="olho mb-1.5">Prefere que a gente chame você?</div>
      <h2 className="font-titulo font-bold text-tinta text-[18px] leading-snug" style={{ letterSpacing: "-.02em" }}>
        Deixe seu WhatsApp e um vendedor fala com você sobre este carro
      </h2>

      <div className="grid gap-3 sm:grid-cols-2 mt-4">
        <Campo rotulo="Seu nome">
          <input
            name="nome"
            required
            minLength={2}
            maxLength={80}
            autoComplete="name"
            value={nome}
            onChange={(e) => setNome(e.target.value)}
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
            value={telefone}
            onChange={(e) => setTelefone(mascaraTelefone(e.target.value))}
            className={`${classeEntrada} num`}
            style={estiloEntrada}
          />
        </Campo>
      </div>

      <div className="mt-3.5">
        <Marcador checked={troca} onChange={(e) => setTroca(e.target.checked)}>
          Tenho um carro pra dar na troca
        </Marcador>
      </div>

      {simulacao && (
        <p className="mt-3 text-[12px] text-suave">
          Vai junto a sua simulação: entrada de <span className="num text-texto">{money(simulacao.entrada)}</span> e{" "}
          <span className="num text-texto">{simulacao.prazo}x de {money(simulacao.parcela)}</span>.
        </p>
      )}

      <button
        type="submit"
        className="mt-4 w-full h-12 rounded-xl font-semibold text-[14.5px]"
        style={{ background: "var(--marca-cor)", color: "var(--marca-cor-tinta)" }}
      >
        Quero que me chamem
      </button>
      <p className="mt-2.5 text-[11.5px] leading-relaxed text-suave">
        Seus dados vão só pra {MARCA.nomeCurto}, pra falar sobre este carro.{" "}
        <Link href="/privacidade" className="underline underline-offset-2 hover:text-tinta">Privacidade</Link>
      </p>
    </form>
  );
}
