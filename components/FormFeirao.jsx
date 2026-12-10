"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { MARCA } from "../lib/marca.js";
import { URL_PIXEL } from "../lib/estoque.js";
import { FEIRAO, EVENTO_CARRO, feiraoEncerrado } from "../lib/feirao.js";
import { PADRAO_TELEFONE, mascaraTelefone, primeiroNome } from "../lib/lead.js";
import { Campo, Marcador, classeEntrada, estiloEntrada } from "./Campo.jsx";

/* Cadastro do feirão + conversa com a IA da loja, na própria página.

   Diferente dos outros formulários do site (que o pixel lê), este fala
   direto com a função pública atendimento-loja do C-LEVEL OS em modo
   "evento": o lead nasce no CRM já ligado ao evento, com o carro escolhido,
   e a IA responde aqui mesmo — mostra o carro, tira dúvida e marca a visita
   só nos dias e horários do feirão. Se a IA estiver fora, o cadastro entra
   do mesmo jeito e a tela avisa que a equipe chama no WhatsApp.

   A chave é a pública da loja (a mesma do pixel); quem autoriza a chamada
   é o domínio liberado em lojas.site_dominios_permitidos. */

const URL_ATENDIMENTO = URL_PIXEL.replace(/\/site-pixel\/?$/, "/atendimento-loja");
const PAGAMENTOS = ["Financiamento", "À vista", "Troca + diferença", "Consórcio"];
const ERROS = {
  telefone_invalido: "Confira o WhatsApp: precisa do DDD e do número completo.",
  informe_nome: "Escreva seu nome pra gente saber com quem falar.",
  muitas_tentativas: "Muitos cadastros seguidos daqui. Tente de novo em alguns minutos ou chame a loja no WhatsApp.",
};

function utmDaVisita() {
  try {
    const p = new URLSearchParams(window.location.search);
    const utm = {};
    for (const k of ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term", "fbclid", "gclid"]) {
      const v = p.get(k);
      if (v) utm[k] = v.slice(0, 200);
    }
    if (Object.keys(utm).length) sessionStorage.setItem("feirao_utm", JSON.stringify(utm));
    return Object.keys(utm).length ? utm : JSON.parse(sessionStorage.getItem("feirao_utm") || "{}");
  } catch { return {}; }
}

async function chamar(corpo) {
  const r = await fetch(URL_ATENDIMENTO, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ chave: MARCA.chavePixel, ...corpo }),
  });
  const j = await r.json().catch(() => null);
  if (!j) throw new Error(`http_${r.status}`);
  return j;
}

const Botao = ({ ativo, children, className = "", ...p }) => (
  <button
    type="button"
    aria-pressed={ativo}
    className={`text-[13px] font-medium ${className}`}
    style={ativo
      ? { border: "1px solid var(--marca-cor)", background: "var(--marca-cor-suave)", color: "var(--marca-tinta)" }
      : { border: "1px solid var(--marca-linha)", background: "var(--marca-fundo)", color: "var(--marca-texto)" }}
    {...p}
  >
    {children}
  </button>
);

export default function FormFeirao({ carros }) {
  const [nome, setNome] = useState("");
  const [telefone, setTelefone] = useState("");
  const [carro, setCarro] = useState("");
  const [dia, setDia] = useState(FEIRAO.dias[1].data);
  const [pagamento, setPagamento] = useState(PAGAMENTOS[0]);
  const [troca, setTroca] = useState(null);
  const [carroTroca, setCarroTroca] = useState("");
  const [aceite, setAceite] = useState(false);
  const [armadilha, setArmadilha] = useState("");
  const [estado, setEstado] = useState("parado"); // parado | enviando | conversa
  const [erro, setErro] = useState("");
  const [encerrado, setEncerrado] = useState(false);
  const abertoEm = useRef(0);

  // conversa
  const [sessao, setSessao] = useState(null);
  const [falas, setFalas] = useState([]); // { autor: "agente" | "voce", texto } | { veiculos } 
  const [horarios, setHorarios] = useState([]);
  const [agendamento, setAgendamento] = useState(null);
  const [comEquipe, setComEquipe] = useState(false);
  const [texto, setTexto] = useState("");
  const [digitando, setDigitando] = useState(false);
  const fim = useRef(null);

  useEffect(() => { abertoEm.current = Date.now(); setEncerrado(feiraoEncerrado()); }, []);

  // Carro tocado na vitrine da página cai direto aqui.
  useEffect(() => {
    const ouvir = (e) => { if (e.detail?.origem === "vitrine") setCarro(e.detail.id || ""); };
    window.addEventListener(EVENTO_CARRO, ouvir);
    return () => window.removeEventListener(EVENTO_CARRO, ouvir);
  }, []);

  useEffect(() => { fim.current?.scrollIntoView({ behavior: "smooth", block: "nearest" }); }, [falas, digitando]);

  function trocarCarro(id) {
    setCarro(id);
    window.dispatchEvent(new CustomEvent(EVENTO_CARRO, { detail: { id, origem: "formulario" } }));
  }
  const carroEscolhido = carros.find((c) => c.id === carro) || null;
  const diaInfo = FEIRAO.dias.find((d) => d.data === dia);

  function receber(j) {
    const novas = [];
    for (const m of j.mensagens || []) novas.push({ autor: "agente", texto: m.texto });
    if (j.veiculos?.length) novas.splice(novas.length ? 1 : 0, 0, { veiculos: j.veiculos });
    setFalas((f) => [...f, ...novas]);
    setHorarios(j.horarios || []);
    if (j.agendamento) setAgendamento(j.agendamento);
    if (j.atendimento === "equipe") setComEquipe(true);
  }

  async function cadastrar(e) {
    e.preventDefault();
    if (troca === null) { setErro("Diga se você tem um carro para dar na troca."); return; }
    setErro("");
    setEstado("enviando");
    try {
      const j = await chamar({
        acao: "iniciar",
        modo: "evento",
        evento: FEIRAO.slugCrm,
        nome: nome.trim(),
        telefone,
        consentimento: true,
        veiculo_id: carro || undefined,
        forma_pagamento: pagamento,
        tem_troca: troca,
        carro_troca: troca ? carroTroca.trim() || null : null,
        interesse: `${carroEscolhido?.nome || "Ainda vai escolher"} · prefere ${diaInfo.semana.toLowerCase()} ${diaInfo.dia}/12`.slice(0, 120),
        pagina: window.location.href.slice(0, 300),
        utm: utmDaVisita(),
        website: armadilha,
        t: Date.now() - abertoEm.current,
      });
      if (!j.ok) { setErro(ERROS[j.erro] || "Não foi possível enviar agora. Tente de novo ou chame a loja no WhatsApp."); setEstado("parado"); return; }
      window.dispatchEvent(new CustomEvent("clevel:lead", { detail: { nome: FEIRAO.nome, categoria: "feirao" } }));
      setSessao(j.sessao || null);
      receber(j);
      setEstado("conversa");
    } catch {
      setErro("Não foi possível enviar agora. Tente de novo ou chame a loja no WhatsApp.");
      setEstado("parado");
    }
  }

  async function enviar(mensagem) {
    const t = (mensagem ?? texto).trim();
    if (!t || digitando || !sessao) return;
    setTexto("");
    setHorarios([]);
    setFalas((f) => [...f, { autor: "voce", texto: t }]);
    setDigitando(true);
    try {
      const j = await chamar({ acao: "enviar", sessao, texto: t.slice(0, 600) });
      if (j.ok) receber(j);
      else setFalas((f) => [...f, { autor: "agente", texto: j.encerrado || "Não consegui responder agora. Seus dados já estão com a equipe da loja, que fala com você pelo WhatsApp." }]);
    } catch {
      setFalas((f) => [...f, { autor: "agente", texto: "A conexão falhou. Seus dados já estão com a equipe da loja, que fala com você pelo WhatsApp." }]);
    } finally {
      setDigitando(false);
    }
  }

  /* ---------- depois do cadastro: a conversa ---------- */
  if (estado === "conversa") {
    return (
      <div className="relative overflow-hidden rounded-2xl sobe" style={{ background: "var(--marca-superficie)", border: "1px solid var(--marca-cor-borda)" }} role="status">
        <span aria-hidden className="absolute inset-x-0 top-0 h-1" style={{ background: "var(--marca-ouro)" }} />
        <div className="p-5 pb-3" style={{ borderBottom: "1px solid var(--marca-linha)" }}>
          <p className="feirao font-black text-tinta leading-none" style={{ fontSize: 26 }}>
            Cadastro confirmado, <span style={{ color: "var(--marca-cor-texto)" }}>{primeiroNome(nome)}!</span>
          </p>
          <p className="text-[12px] text-suave mt-1.5">
            {sessao ? "Fale aqui com o assistente da loja pra escolher o melhor horário." : `A equipe da ${MARCA.nomeCurto} chama você no WhatsApp ${telefone}.`}
          </p>
        </div>

        <div className="p-4 flex flex-col gap-2.5 overflow-y-auto" style={{ maxHeight: 420 }} aria-live="polite">
          {falas.map((f, i) => f.veiculos ? (
            <div key={i} className="flex flex-col gap-2">
              {f.veiculos.map((v) => (
                <div key={v.veiculo_id} className="flex gap-3 p-2 rounded-lg" style={{ background: "var(--marca-fundo)", border: "1px solid var(--marca-linha)" }}>
                  {v.foto && <Image src={v.foto} alt="" width={96} height={72} className="rounded object-cover shrink-0" style={{ width: 96, height: 72 }} />}
                  <span className="min-w-0">
                    <span className="block text-[13px] font-semibold text-tinta">{v.nome}</span>
                    <span className="block text-[11.5px] text-suave">{[v.ano, v.km != null && Number(v.km) > 0 ? `${Number(v.km).toLocaleString("pt-BR")} km` : null, v.cambio].filter(Boolean).join(" · ")}</span>
                    <span className="block text-[13px] font-semibold mt-0.5" style={{ color: "var(--marca-cor-texto)" }}>{v.preco}</span>
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p
              key={i}
              className={`max-w-[88%] px-3.5 py-2.5 text-[13.5px] leading-relaxed whitespace-pre-line ${f.autor === "voce" ? "self-end" : "self-start"}`}
              style={f.autor === "voce"
                ? { background: "var(--marca-cor)", color: "var(--marca-cor-tinta)", borderRadius: "14px 14px 3px 14px" }
                : { background: "var(--marca-superficie-2)", color: "var(--marca-tinta)", borderRadius: "14px 14px 14px 3px" }}
            >
              {f.texto}
            </p>
          ))}
          {digitando && <p className="self-start text-[12px] text-suave px-1">escrevendo…</p>}

          {horarios.length > 0 && !digitando && (
            <div className="flex flex-wrap gap-2 pt-1">
              {horarios.map((h) => (
                <button key={h.inicio} type="button" onClick={() => enviar(h.rotulo)} className="h-9 px-3.5 rounded-full text-[12.5px] font-semibold"
                  style={{ border: "1px solid var(--marca-cor)", color: "var(--marca-cor-texto)", background: "var(--marca-cor-suave)" }}>
                  {h.rotulo}
                </button>
              ))}
            </div>
          )}

          {agendamento && (
            <div className="p-3.5 rounded-lg" style={{ background: "var(--marca-cor-suave)", border: "1px solid var(--marca-cor-borda)" }}>
              <p className="olho" style={{ color: "var(--marca-cor-texto)" }}>Visita marcada no feirão</p>
              <p className="text-[15px] font-semibold text-tinta mt-1">{agendamento.rotulo}</p>
              <p className="text-[12px] text-texto mt-1">A loja confirma com você pelo WhatsApp antes do dia.</p>
            </div>
          )}
          {comEquipe && !agendamento && (
            <p className="text-[12px] text-suave px-1">Um consultor da loja continua com você pelo WhatsApp {telefone}.</p>
          )}
          <span ref={fim} />
        </div>

        {sessao && (
          <form onSubmit={(e) => { e.preventDefault(); enviar(); }} className="p-3 flex gap-2" style={{ borderTop: "1px solid var(--marca-linha)" }}>
            <input
              value={texto}
              onChange={(e) => setTexto(e.target.value)}
              maxLength={600}
              placeholder="Escreva sua mensagem"
              aria-label="Sua mensagem"
              className={classeEntrada}
              style={estiloEntrada}
            />
            <button type="submit" disabled={!texto.trim() || digitando} className="ouro h-11 px-5 rounded-lg text-[13.5px] font-semibold shrink-0 disabled:opacity-45">
              Enviar
            </button>
          </form>
        )}
      </div>
    );
  }

  if (encerrado) {
    return (
      <div className="cartao p-7 text-center">
        <p className="feirao font-black text-tinta" style={{ fontSize: 28 }}>O feirão terminou</p>
        <p className="text-[13.5px] text-texto mt-2">Obrigado a todos que passaram por aqui.</p>
        <Link href="/estoque" className="inline-block mt-4 text-[13.5px] font-semibold" style={{ color: "var(--marca-cor-texto)" }}>Ver o estoque →</Link>
      </div>
    );
  }

  /* ---------- o cadastro ---------- */
  return (
    <form onSubmit={cadastrar} className="relative overflow-hidden rounded-2xl p-5 sm:p-7" style={{ background: "var(--marca-superficie)", border: "1px solid var(--marca-cor-borda)", boxShadow: "0 24px 70px rgba(0,0,0,.5)" }}>
      <span aria-hidden className="absolute inset-x-0 top-0 h-1" style={{ background: "var(--marca-ouro)" }} />
      <p className="feirao font-black text-tinta leading-none" style={{ fontSize: 30 }}>
        Garanta sua <span style={{ color: "var(--marca-cor-texto)" }}>condição exclusiva</span>
      </p>
      <p className="text-[12px] text-suave mt-2 mb-5">Cadastro rápido. Você já escolhe o horário da visita aqui mesmo.</p>

      {/* armadilha de robô: fora da tela e fora do tab */}
      <input tabIndex={-1} autoComplete="off" aria-hidden="true" name="website" value={armadilha} onChange={(e) => setArmadilha(e.target.value)}
        style={{ position: "absolute", left: -9999, width: 1, height: 1, opacity: 0 }} />

      <div className="grid gap-3 sm:grid-cols-2">
        <Campo rotulo="Seu nome">
          <input required minLength={2} maxLength={80} autoComplete="name" value={nome} onChange={(e) => setNome(e.target.value)} className={classeEntrada} style={estiloEntrada} />
        </Campo>
        <Campo rotulo="WhatsApp com DDD">
          <input type="tel" required inputMode="tel" autoComplete="tel-national" pattern={PADRAO_TELEFONE} title="WhatsApp com DDD, ex.: (84) 99999-9999"
            placeholder="(84) 99999-9999" value={telefone} onChange={(e) => setTelefone(mascaraTelefone(e.target.value))} className={`${classeEntrada} num`} style={estiloEntrada} />
        </Campo>
      </div>

      <fieldset className="mt-5">
        <legend className="block text-[12.5px] text-texto mb-1.5">Que dia você prefere vir?</legend>
        <div className="grid grid-cols-3 gap-2">
          {FEIRAO.dias.map((d) => (
            <Botao key={d.data} ativo={dia === d.data} onClick={() => setDia(d.data)} className="rounded-lg py-2.5 text-center">
              <span className="feirao block font-black leading-none" style={{ fontSize: 32 }}>{d.dia}</span>
              <span className="block text-[11px] uppercase tracking-[.1em] mt-1">{d.semana}</span>
            </Botao>
          ))}
        </div>
      </fieldset>

      <div className="mt-5">
        <span className="block text-[12.5px] text-texto mb-1.5">Carro de interesse</span>
        {carroEscolhido && (
          <div className="mb-2 flex items-center gap-3 rounded-lg p-2" style={{ border: "1px solid var(--marca-cor-borda)", background: "var(--marca-cor-suave)" }}>
            {carroEscolhido.foto && <Image src={carroEscolhido.foto} alt="" width={64} height={48} className="rounded object-cover shrink-0" style={{ width: 64, height: 48 }} />}
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[13.5px] font-semibold text-tinta">{carroEscolhido.nome}</span>
              <span className="text-[12px]" style={{ color: "var(--marca-cor-texto)" }}>{carroEscolhido.preco}</span>
            </span>
            <button type="button" onClick={() => trocarCarro("")} className="shrink-0 px-2 text-[12px] text-suave underline">trocar</button>
          </div>
        )}
        <select value={carro} onChange={(e) => trocarCarro(e.target.value)} aria-label="Carro de interesse" className={classeEntrada} style={estiloEntrada}>
          <option value="">Ainda vou escolher na loja</option>
          {carros.map((c) => <option key={c.id} value={c.id}>{c.nome} {c.ano || ""}</option>)}
        </select>
        {!carroEscolhido && carros.length > 0 && (
          <a href="#estoque" className="mt-1.5 inline-block text-[12px] underline" style={{ color: "var(--marca-cor-texto)" }}>Ver os carros com foto e escolher</a>
        )}
      </div>

      <fieldset className="mt-5">
        <legend className="block text-[12.5px] text-texto mb-1.5">Como pretende pagar?</legend>
        <div className="flex flex-wrap gap-2">
          {PAGAMENTOS.map((p) => <Botao key={p} ativo={pagamento === p} onClick={() => setPagamento(p)} className="rounded-full h-8 px-3.5">{p}</Botao>)}
        </div>
      </fieldset>

      <fieldset className="mt-5">
        <legend className="block text-[12.5px] text-texto mb-1.5">Tem carro para dar na troca?</legend>
        <div className="grid grid-cols-2 gap-2">
          <Botao ativo={troca === true} onClick={() => setTroca(true)} className="rounded-lg h-10">Sim</Botao>
          <Botao ativo={troca === false} onClick={() => setTroca(false)} className="rounded-lg h-10">Não</Botao>
        </div>
        {troca && (
          <input value={carroTroca} onChange={(e) => setCarroTroca(e.target.value)} maxLength={120} aria-label="Carro da troca"
            placeholder="Modelo, ano e km (ex.: Onix 2019, 60 mil km)" className={`${classeEntrada} mt-2`} style={estiloEntrada} />
        )}
      </fieldset>

      <div className="mt-5">
        <Marcador checked={aceite} onChange={(e) => setAceite(e.target.checked)}>
          <span className="text-[12.5px] leading-snug">Autorizo a {MARCA.nomeCurto} a falar comigo pelo WhatsApp sobre o feirão e a minha visita.</span>
        </Marcador>
      </div>

      {erro && <p className="mt-3 text-[12.5px]" style={{ color: "#E2777A" }} role="alert">{erro}</p>}

      <button type="submit" disabled={!aceite || estado === "enviando"}
        className="feirao ouro mt-5 w-full rounded-full py-3 font-extrabold disabled:opacity-45" style={{ fontSize: 22, letterSpacing: ".03em" }}>
        {estado === "enviando" ? "Enviando…" : "Garantir minha condição"}
      </button>
      <p className="mt-2.5 text-[11.5px] leading-relaxed text-suave text-center">
        Seus dados vão só pra {MARCA.nomeCurto}. <Link href="/privacidade" className="underline underline-offset-2 hover:text-tinta">Privacidade</Link>
      </p>
    </form>
  );
}
