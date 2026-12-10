import Link from "next/link";
import { MARCA, AGENCIA, linkWhatsApp } from "../../lib/marca.js";

export const metadata = {
  title: "Privacidade",
  description: `O que o site da ${MARCA.nome} registra sobre a sua visita, pra quê, e como pedir acesso ou exclusão dos seus dados.`,
  robots: { index: false, follow: true },
};

/* Texto-base da política, escrito a partir do que o site realmente faz
   (o pixel do C-LEVEL OS, o Pixel da Meta e o Google Analytics da loja —
   components/Rastreio.jsx). Mudou o que o site carrega, muda este texto.
   Vale uma revisão jurídica. */
export default function Privacidade() {
  const atualizado = "dezembro de 2026";

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 pt-10 pb-20">
      <div className="olho mb-2">Última atualização: {atualizado}</div>
      <h1 className="font-titulo font-bold text-tinta" style={{ fontSize: "clamp(26px, 4.5vw, 36px)", letterSpacing: "-.025em" }}>
        Privacidade
      </h1>
      <p className="text-[15px] leading-relaxed text-texto mt-4">
        Este site é da {MARCA.nome} e existe pra mostrar o estoque e conectar você a um vendedor pelo WhatsApp.
        Aqui está, em linguagem simples, o que registramos durante a sua visita e o que fazemos com isso,
        conforme a Lei Geral de Proteção de Dados (Lei 13.709/2018).
      </p>

      <Secao titulo="O que registramos">
        <p>Enquanto você navega, o site registra, de forma automática:</p>
        <ul className="list-disc pl-5 flex flex-col gap-1.5 mt-2">
          <li>as páginas que você abriu e os veículos que visualizou;</li>
          <li>se você clicou em um botão de WhatsApp (sem o conteúdo da conversa, que acontece no aplicativo do WhatsApp);</li>
          <li>de onde veio a visita: o site de origem e os parâmetros de campanha da URL (utm, gclid, fbclid), quando existirem;</li>
          <li>o tipo de navegador e de aparelho;</li>
          <li>o endereço IP, guardado apenas em forma de código embaralhado (hash) que muda todo dia e não permite reidentificar você.</li>
        </ul>
        <p className="mt-3">
          O registro do próprio site não usa cookies de rastreamento: um identificador de sessão fica guardado no seu navegador só até a aba fechar.
          As ferramentas de anúncio descritas mais abaixo (Meta e Google) usam cookies próprios.
          Nome, telefone e e-mail só são registrados se você preencher um formulário do site por vontade própria.
        </p>
      </Secao>

      <Secao titulo="Pra quê">
        <p>
          Pra entender quais carros despertam interesse, quais anúncios trazem visitas de verdade e como melhorar o site.
          Quando você preenche um formulário ou fala no WhatsApp, os dados servem pra um vendedor te atender e dar continuidade ao contato.
          A base legal é o legítimo interesse da loja (medir e melhorar o próprio site) e, no atendimento, a execução do que você pediu.
        </p>
      </Secao>

      <Secao titulo="Com quem os dados ficam">
        <p>
          Os registros ficam no sistema de gestão da loja, o C-LEVEL OS, operado pela {AGENCIA.nome} (
          <a href={AGENCIA.site} target="_blank" rel="noopener noreferrer" className="font-semibold" style={{ color: "var(--marca-cor-texto)" }}>{AGENCIA.site.replace("https://", "")}</a>
          ), com hospedagem em nuvem no Brasil. Não vendemos nem cedemos seus dados a terceiros para publicidade.
          O site também carrega o Pixel da Meta (Facebook e Instagram) e o Google Analytics, ferramentas que a loja usa pra medir
          os próprios anúncios: elas registram as páginas visitadas e quando um formulário é enviado ou o WhatsApp é aberto, usam
          cookies próprios e seguem as políticas de privacidade da Meta e do Google. Nome, telefone e mensagem dos formulários não
          são enviados a elas.
        </p>
        <p className="mt-3">
          Os formulários do site (interesse num carro e avaliação do seu carro) mandam o nome, o WhatsApp e a mensagem
          que você escreveu direto pro sistema da loja, pra um vendedor responder. A página de contato mostra um mapa do
          Google Maps: ao abrir essa página, o Google recebe a visita conforme a política de privacidade dele.
        </p>
      </Secao>

      <Secao titulo="Por quanto tempo">
        <p>
          Registros de navegação são mantidos enquanto forem úteis pra medição, por no máximo 12 meses.
          Dados de contato ficam enquanto houver um atendimento em aberto ou relação comercial com a loja.
        </p>
      </Secao>

      <Secao titulo="Seus direitos">
        <p>
          Você pode pedir confirmação de que tratamos seus dados, acesso a eles, correção, anonimização, exclusão,
          portabilidade e a revogação de qualquer consentimento. É só falar com a loja pelo WhatsApp:
        </p>
        <a
          href={linkWhatsApp("Olá! Quero falar sobre os meus dados registrados pelo site.")}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center h-11 px-5 mt-4 rounded-xl font-semibold text-[13.5px]"
          style={{ background: "var(--marca-cor)", color: "var(--marca-cor-tinta)" }}
        >
          Falar sobre meus dados
        </a>
      </Secao>

      <p className="text-[12.5px] text-suave mt-10">
        <Link href="/" className="hover:text-tinta transition-colors">← Voltar ao início</Link>
      </p>
    </div>
  );
}

function Secao({ titulo, children }) {
  return (
    <section className="mt-8 text-[14px] leading-relaxed text-texto">
      <h2 className="font-titulo font-semibold text-tinta text-[17px] mb-2" style={{ letterSpacing: "-.015em" }}>{titulo}</h2>
      {children}
    </section>
  );
}
