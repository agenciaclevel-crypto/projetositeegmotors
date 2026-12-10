"use client";

import { useEffect, useRef, useState } from "react";
import { CRM_ATENDIMENTO } from "@/lib/feirao";

/**
 * Conversa com a IA da loja logo depois do cadastro do feirão, na própria
 * página. Quem responde é a função atendimento-loja do C-LEVEL CRM (modo
 * evento): ela conhece o estoque, as condições aprovadas e só oferece dia e
 * horário dentro do feirão. A visita marcada aqui entra na agenda do CRM.
 */

export type RespostaCrm = {
  ok?: boolean;
  sessao?: string;
  mensagens?: { autor: string; texto: string }[];
  veiculos?: { veiculo_id: string; nome: string; ano: string | null; km: number | null; cambio: string | null; preco: string; foto: string | null }[];
  horarios?: { inicio: string; rotulo: string }[];
  agendamento?: { inicio: string; rotulo: string } | null;
  atendimento?: string | null;
  encerrado?: string;
  erro?: string;
};

type Fala =
  | { tipo: "texto"; autor: "agente" | "voce"; texto: string }
  | { tipo: "carros"; carros: NonNullable<RespostaCrm["veiculos"]> };

const OURO = "linear-gradient(100deg, #A87E36 0%, #F0DDA2 42%, #C7A25C 68%, #9A742F 100%)";
const F = "font-[family-name:var(--fonte-feirao)] italic uppercase";

function falasDe(j: RespostaCrm): Fala[] {
  const novas: Fala[] = (j.mensagens ?? []).map((m) => ({ tipo: "texto", autor: "agente", texto: m.texto }));
  if (j.veiculos?.length) novas.splice(novas.length ? 1 : 0, 0, { tipo: "carros", carros: j.veiculos });
  return novas;
}

export default function ChatFeirao({ primeiroNome, telefone, inicio }: { primeiroNome: string; telefone: string; inicio: RespostaCrm }) {
  const sessao = inicio.sessao ?? null;
  const [falas, setFalas] = useState<Fala[]>(() => falasDe(inicio));
  const [horarios, setHorarios] = useState(inicio.horarios ?? []);
  const [agendamento, setAgendamento] = useState(inicio.agendamento ?? null);
  const [comEquipe, setComEquipe] = useState(inicio.atendimento === "equipe");
  const [texto, setTexto] = useState("");
  const [digitando, setDigitando] = useState(false);
  const fim = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    fim.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [falas, digitando]);

  async function enviar(mensagem?: string) {
    const t = (mensagem ?? texto).trim();
    if (!t || digitando || !sessao) return;
    setTexto("");
    setHorarios([]);
    setFalas((f) => [...f, { tipo: "texto", autor: "voce", texto: t }]);
    setDigitando(true);
    try {
      const r = await fetch(CRM_ATENDIMENTO.url, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ acao: "enviar", chave: CRM_ATENDIMENTO.chave, sessao, texto: t.slice(0, 600) }),
      });
      const j = (await r.json().catch(() => null)) as RespostaCrm | null;
      if (j?.ok) {
        setFalas((f) => [...f, ...falasDe(j)]);
        setHorarios(j.horarios ?? []);
        if (j.agendamento) setAgendamento(j.agendamento);
        if (j.atendimento === "equipe") setComEquipe(true);
      } else {
        setFalas((f) => [...f, { tipo: "texto", autor: "agente", texto: j?.encerrado ?? "Não consegui responder agora. Seus dados já estão com a equipe da loja, que fala com você pelo WhatsApp." }]);
      }
    } catch {
      setFalas((f) => [...f, { tipo: "texto", autor: "agente", texto: "A conexão falhou. Seus dados já estão com a equipe da loja, que fala com você pelo WhatsApp." }]);
    } finally {
      setDigitando(false);
    }
  }

  return (
    <div className="relative overflow-hidden rounded-lg border border-ouro/50 bg-card sobe" role="status">
      <span aria-hidden className="absolute inset-x-0 top-0 h-1" style={{ background: OURO }} />
      <div className="border-b border-linha p-5 pb-3">
        <p className={`${F} text-[26px] font-black leading-none`}>
          Cadastro confirmado, <span className="text-ouro">{primeiroNome}!</span>
        </p>
        <p className="mt-1.5 text-xs text-inkDim">
          {sessao ? "Fale aqui com o assistente da loja para escolher o melhor horário." : `A equipe da EG Motors chama você no WhatsApp ${telefone}.`}
        </p>
      </div>

      <div className="flex max-h-[420px] flex-col gap-2.5 overflow-y-auto p-4" aria-live="polite">
        {falas.map((f, i) =>
          f.tipo === "carros" ? (
            <div key={i} className="flex flex-col gap-2">
              {f.carros.map((v) => (
                <div key={v.veiculo_id} className="flex gap-3 rounded border border-linha bg-bg1 p-2">
                  {v.foto && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={v.foto} alt="" className="h-[72px] w-24 shrink-0 rounded object-cover" />
                  )}
                  <span className="min-w-0">
                    <span className="block text-[13px] font-semibold text-ink">{v.nome}</span>
                    <span className="block text-[11.5px] text-inkDim">
                      {[v.ano, v.km && v.km > 0 ? `${v.km.toLocaleString("pt-BR")} km` : null, v.cambio].filter(Boolean).join(" · ")}
                    </span>
                    <span className="mt-0.5 block text-[13px] font-semibold text-ouro">{v.preco}</span>
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p key={i}
              className={`max-w-[88%] whitespace-pre-line px-3.5 py-2.5 text-[13.5px] leading-relaxed ${
                f.autor === "voce" ? "self-end rounded-[14px_14px_3px_14px] bg-ouro text-bg0" : "self-start rounded-[14px_14px_14px_3px] bg-bg2 text-ink"
              }`}>
              {f.texto}
            </p>
          ),
        )}
        {digitando && <p className="self-start px-1 text-xs text-inkFaint">escrevendo…</p>}

        {horarios.length > 0 && !digitando && (
          <div className="flex flex-wrap gap-2 pt-1">
            {horarios.map((h) => (
              <button key={h.inicio} type="button" onClick={() => enviar(h.rotulo)} data-rastreio="feirao-horario"
                className="rounded-full border border-ouro bg-ouro/10 px-3.5 py-2 text-[12.5px] font-semibold text-ouro">
                {h.rotulo}
              </button>
            ))}
          </div>
        )}

        {agendamento && (
          <div className="rounded border border-ouro/40 bg-ouro/10 p-3.5">
            <p className="font-mono text-[10px] tracking-[0.14em] text-ouro">VISITA MARCADA NO FEIRÃO</p>
            <p className="mt-1 text-[15px] font-semibold text-ink">{agendamento.rotulo}</p>
            <p className="mt-1 text-xs text-inkDim">A loja confirma com você pelo WhatsApp antes do dia.</p>
          </div>
        )}
        {comEquipe && !agendamento && (
          <p className="px-1 text-xs text-inkDim">Um consultor da loja continua com você pelo WhatsApp {telefone}.</p>
        )}
        <span ref={fim} />
      </div>

      {sessao && (
        <form onSubmit={(e) => { e.preventDefault(); enviar(); }} className="flex gap-2 border-t border-linha p-3">
          <input value={texto} onChange={(e) => setTexto(e.target.value)} maxLength={600} placeholder="Escreva sua mensagem" aria-label="Sua mensagem"
            className="w-full rounded border border-linha bg-bg1 px-3 py-2.5 text-sm text-ink outline-none focus:border-ouro" />
          <button type="submit" disabled={!texto.trim() || digitando}
            className="shrink-0 rounded px-5 text-sm font-semibold text-bg0 disabled:opacity-45" style={{ background: OURO }}>
            Enviar
          </button>
        </form>
      )}
    </div>
  );
}
