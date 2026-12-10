"use client";

import { useEffect, useRef, useState } from "react";
import { CheckCircle2 } from "lucide-react";
import { criarLead } from "@/lib/supabase";
import { eventoLead } from "@/lib/rastreio";
import { CRM_ATENDIMENTO, FEIRAO, feiraoEncerrado } from "@/lib/feirao";

type Opcao = { id: string; nome: string };

const PAGAMENTOS = ["Financiamento", "À vista", "Troca + diferença", "Consórcio"] as const;
const PERIODOS = ["Manhã", "Tarde", "Noite"] as const;

const campo =
  "w-full rounded border border-linha bg-bg1 px-3 py-2.5 text-sm text-ink outline-none focus:border-ouro";
const rotulo = "mb-1.5 block font-mono text-[10px] tracking-[0.14em] text-inkFaint";

function utmDaUrl() {
  try {
    const p = new URLSearchParams(window.location.search);
    const utm: Record<string, string> = {};
    for (const k of ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term", "fbclid", "gclid"]) {
      const v = p.get(k);
      if (v) utm[k] = v.slice(0, 120);
    }
    if (Object.keys(utm).length) return utm;
    const guardado = sessionStorage.getItem("egm_utm");
    return guardado ? (JSON.parse(guardado) as Record<string, string> | null) ?? {} : {};
  } catch {
    return {};
  }
}

export default function FormFeirao({ lojaId, carros }: { lojaId: string; carros: Opcao[] }) {
  const [nome, setNome] = useState("");
  const [telefone, setTelefone] = useState("");
  const [carro, setCarro] = useState("");
  const [dia, setDia] = useState<string>(FEIRAO.dias[1].data);
  const [periodo, setPeriodo] = useState<(typeof PERIODOS)[number]>("Manhã");
  const [pagamento, setPagamento] = useState<(typeof PAGAMENTOS)[number]>("Financiamento");
  const [troca, setTroca] = useState<boolean | null>(null);
  const [carroTroca, setCarroTroca] = useState("");
  const [aceite, setAceite] = useState(false);
  const [armadilha, setArmadilha] = useState("");
  const [estado, setEstado] = useState<"parado" | "enviando" | "ok" | "erro">("parado");
  const [encerrado, setEncerrado] = useState(false);
  const abertoEm = useRef(0);

  useEffect(() => {
    abertoEm.current = Date.now();
    setEncerrado(feiraoEncerrado());
  }, []);

  const digitos = telefone.replace(/\D/g, "");
  const valido = nome.trim().length > 2 && digitos.length >= 10 && digitos.length <= 13 && aceite && troca !== null;

  async function enviar() {
    if (!valido || estado === "enviando") return;
    setEstado("enviando");

    const diaInfo = FEIRAO.dias.find((d) => d.data === dia);
    const nomeCarro = carros.find((c) => c.id === carro)?.nome ?? null;
    const visita = `${diaInfo?.semana ?? ""} ${diaInfo?.dia ?? ""}/12, ${periodo.toLowerCase()}`.trim();
    const utm = utmDaUrl();

    const resumo = [
      `Cadastro do ${FEIRAO.nome}`,
      `Dia de preferência: ${visita}`,
      `Carro de interesse: ${nomeCarro ?? "ainda vai escolher"}`,
      `Pagamento: ${pagamento}`,
      `Carro na troca: ${troca ? carroTroca.trim() || "sim" : "não"}`,
    ].join(" · ");

    // 1) banco do site (aparece no painel da loja, aba Leads)
    const noSite = criarLead({
      loja_id: lojaId,
      nome: nome.trim(),
      telefone: telefone.trim(),
      origem: "feirao-fim-de-ano",
      veiculo_id: carro || null,
      mensagem: resumo,
      veiculo_troca: troca ? { tem_troca: true, descricao: carroTroca.trim() || null } : null,
      utm: Object.keys(utm).length ? utm : null,
    });

    // 2) C-LEVEL CRM: lead ligado ao evento e aviso ao gestor
    const noCrm = fetch(CRM_ATENDIMENTO.url, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        acao: "iniciar",
        chave: CRM_ATENDIMENTO.chave,
        modo: "evento",
        evento: FEIRAO.slugCrm,
        nome: nome.trim(),
        telefone: telefone.trim(),
        consentimento: true,
        forma_pagamento: pagamento,
        tem_troca: troca,
        carro_troca: troca ? carroTroca.trim() || null : null,
        interesse: `${nomeCarro ?? "Ainda vai escolher"} · visita ${visita}`.slice(0, 120),
        pagina: window.location.href.slice(0, 300),
        utm,
        website: armadilha,
        t: Date.now() - abertoEm.current,
      }),
    }).then(async (r) => {
      const j = await r.json().catch(() => null);
      if (!r.ok || !j?.ok) throw new Error(j?.erro ?? `http_${r.status}`);
      return j;
    });

    const [site, crm] = await Promise.allSettled([noSite, noCrm]);
    if (site.status === "rejected") console.error("lead no site", site.reason);
    if (crm.status === "rejected") console.error("lead no CRM", crm.reason);

    if (site.status === "fulfilled" || crm.status === "fulfilled") {
      eventoLead({ nome: FEIRAO.nome, categoria: "feirao" });
      setEstado("ok");
    } else {
      setEstado("erro");
    }
  }

  if (estado === "ok") {
    const diaInfo = FEIRAO.dias.find((d) => d.data === dia);
    return (
      <div className="rounded border border-ouro/60 bg-card p-7 text-center sobe">
        <CheckCircle2 className="mx-auto text-ouro" size={36} />
        <p className="mt-4 font-display text-2xl uppercase tracking-[0.03em]">
          Cadastro confirmado, {nome.trim().split(" ")[0]}!
        </p>
        <p className="mt-3 text-sm leading-relaxed text-inkDim">
          Sua preferência ficou para {diaInfo?.semana.toLowerCase()}, {diaInfo?.dia}/12, {periodo.toLowerCase()}.
          Um consultor da EG Motors chama você no WhatsApp para confirmar o horário e já deixar tudo
          pronto para a sua visita.
        </p>
      </div>
    );
  }

  if (encerrado) {
    return (
      <div className="rounded border border-linha bg-card p-7 text-center">
        <p className="font-display text-2xl uppercase">O feirão terminou</p>
        <p className="mt-3 text-sm text-inkDim">Obrigado a todos que passaram por aqui. O estoque continua na página inicial.</p>
      </div>
    );
  }

  return (
    <div data-formulario="feirao" className="rounded border border-linha bg-card p-5 sm:p-7">
      <div className="mb-5 font-mono text-[10px] tracking-[0.16em] text-ouro">GARANTA SEU ATENDIMENTO</div>

      {/* armadilha de robô: invisível para pessoas */}
      <input
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        value={armadilha}
        onChange={(e) => setArmadilha(e.target.value)}
        name="website"
        className="absolute -left-[9999px] h-0 w-0 opacity-0"
      />

      <div className="grid gap-3 sm:grid-cols-2">
        <label className="block">
          <span className={rotulo}>NOME</span>
          <input value={nome} onChange={(e) => setNome(e.target.value)} placeholder="Seu nome" autoComplete="name" className={campo} />
        </label>
        <label className="block">
          <span className={rotulo}>WHATSAPP</span>
          <input value={telefone} onChange={(e) => setTelefone(e.target.value)} inputMode="tel" autoComplete="tel"
            placeholder="(84) 9 0000-0000" className={campo} />
        </label>
      </div>

      <div className="mt-5">
        <span className={rotulo}>QUE DIA VOCÊ VEM?</span>
        <div className="grid grid-cols-3 gap-2">
          {FEIRAO.dias.map((d) => (
            <button key={d.data} type="button" onClick={() => setDia(d.data)}
              className={`rounded border px-2 py-3 text-center transition-colors ${dia === d.data ? "border-ouro bg-ouro/10 text-ink" : "border-linha bg-bg1 text-inkDim hover:border-inkFaint"}`}>
              <span className="block font-display text-2xl leading-none">{d.dia}</span>
              <span className="mt-1 block text-[11px] uppercase tracking-[0.1em]">{d.semana}</span>
            </button>
          ))}
        </div>
        <div className="mt-2 grid grid-cols-3 gap-2">
          {PERIODOS.map((p) => (
            <button key={p} type="button" onClick={() => setPeriodo(p)}
              className={`rounded border py-2 text-xs font-medium transition-colors ${periodo === p ? "border-ouro text-ink" : "border-linha bg-bg1 text-inkDim hover:border-inkFaint"}`}>
              {p}
            </button>
          ))}
        </div>
      </div>

      <label className="mt-5 block">
        <span className={rotulo}>CARRO DE INTERESSE</span>
        <select value={carro} onChange={(e) => setCarro(e.target.value)} className={campo}>
          <option value="">Ainda vou escolher na loja</option>
          {carros.map((c) => (
            <option key={c.id} value={c.id}>{c.nome}</option>
          ))}
        </select>
      </label>

      <div className="mt-5">
        <span className={rotulo}>COMO PRETENDE PAGAR?</span>
        <div className="flex flex-wrap gap-2">
          {PAGAMENTOS.map((p) => (
            <button key={p} type="button" onClick={() => setPagamento(p)}
              className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors ${pagamento === p ? "border-ouro bg-ouro/10 text-ink" : "border-linha text-inkDim hover:border-inkFaint"}`}>
              {p}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-5">
        <span className={rotulo}>TEM CARRO PARA DAR NA TROCA?</span>
        <div className="grid grid-cols-2 gap-2">
          {[{ v: true, t: "Sim" }, { v: false, t: "Não" }].map((o) => (
            <button key={o.t} type="button" onClick={() => setTroca(o.v)}
              className={`rounded border py-2.5 text-sm font-medium transition-colors ${troca === o.v ? "border-ouro bg-ouro/10 text-ink" : "border-linha bg-bg1 text-inkDim hover:border-inkFaint"}`}>
              {o.t}
            </button>
          ))}
        </div>
        {troca && (
          <input value={carroTroca} onChange={(e) => setCarroTroca(e.target.value)} maxLength={120}
            placeholder="Modelo, ano e km (ex.: Onix 2019, 60 mil km)" className={`${campo} mt-2`} />
        )}
      </div>

      <label className="mt-5 flex cursor-pointer items-start gap-2.5 text-xs leading-relaxed text-inkDim">
        <input type="checkbox" checked={aceite} onChange={(e) => setAceite(e.target.checked)} className="mt-0.5 accent-[#C7A25C]" />
        Autorizo a EG Motors a falar comigo pelo WhatsApp sobre o feirão e a minha visita.
      </label>

      {estado === "erro" && (
        <p className="mt-3 text-xs text-[#C25454]">
          Não foi possível enviar agora. Tente de novo em instantes ou chame a loja no WhatsApp.
        </p>
      )}

      <button onClick={enviar} disabled={!valido || estado === "enviando"} data-rastreio="feirao-cadastro"
        className="mt-5 w-full rounded bg-ouro py-3.5 text-[13px] font-semibold uppercase tracking-[0.04em] text-bg0 sm:text-sm sm:tracking-[0.08em] transition-opacity disabled:opacity-40">
        {estado === "enviando" ? "Enviando..." : "Quero meu atendimento no feirão"}
      </button>
      {!valido && (
        <p className="mt-2 text-center text-[11px] text-inkFaint">Preencha nome, WhatsApp, troca e a autorização para enviar.</p>
      )}
    </div>
  );
}
