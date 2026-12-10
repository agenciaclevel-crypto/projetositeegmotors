import { buscarEstoque } from "../../lib/estoque.js";
import { MARCA, linkWhatsApp, enderecoDe, telefoneLoja } from "../../lib/marca.js";
import IconeWhats from "../../components/IconeWhats.jsx";

// 5 minutos: o Next exige um literal aqui (não lê constante importada).
export const revalidate = 300;

export const metadata = {
  title: "Contato e como chegar",
  description: `Endereço, WhatsApp e rota até a ${MARCA.nome}, em ${MARCA.contato.cidade}/${MARCA.contato.uf}.`,
  alternates: { canonical: "/contato" },
};

/* Onde fica a loja. O endereço vem do CRM (endpoint do estoque), com o
   retrato de MARCA de reserva — nunca inventado. Sem endereço, a página
   não mostra mapa (mapa de cidade inteira não leva ninguém à loja) e
   manda confirmar pelo WhatsApp. O mapa é o embed público do Google Maps,
   sem chave de API; se a loja tiver o embed oficial da ficha dela no
   Google, ele entra em MARCA.contato.mapaEmbed e tem prioridade. */
export default async function Contato() {
  const { loja } = await buscarEstoque();
  const onde = enderecoDe(loja);
  const tel = telefoneLoja();
  const busca = onde.endereco ? `${MARCA.nome}, ${onde.endereco}` : null;
  const mapa = MARCA.contato.mapaEmbed || (busca ? `https://www.google.com/maps?q=${encodeURIComponent(busca)}&output=embed` : null);
  const rota = busca ? `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(busca)}` : null;
  const horarios = MARCA.contato.horarios;

  return (
    <div className="max-w-conteudo mx-auto px-4 sm:px-6 pt-10 sm:pt-14 pb-20">
      <div className="olho mb-3">{onde.cidade}/{onde.uf}</div>
      <h1 className="font-titulo font-bold text-tinta" style={{ fontSize: "clamp(28px, 4.6vw, 44px)", lineHeight: 1.05, letterSpacing: "-.03em" }}>
        Venha ver de perto
      </h1>
      <p className="mt-3 text-[15px] leading-relaxed text-texto max-w-xl">
        Combine a visita pelo WhatsApp e veja o carro que você quer com calma, no pátio.
      </p>

      <div className={`mt-9 grid gap-5 ${mapa ? "lg:grid-cols-[minmax(0,1fr)_minmax(0,1.35fr)]" : ""} items-start`}>
        <div className="flex flex-col gap-3">
          <Bloco rotulo="Endereço">
            {onde.endereco ? (
              <>
                <p className="text-[15px] text-tinta leading-relaxed">{onde.endereco}</p>
                {onde.cep && <p className="text-[12.5px] text-suave mt-0.5">CEP {onde.cep}</p>}
                {rota && (
                  <a href={rota} target="_blank" rel="noopener noreferrer" className="inline-flex items-center h-10 px-4 mt-3.5 rounded-xl text-[13px] font-semibold" style={{ background: "var(--marca-cor)", color: "var(--marca-cor-tinta)" }}>
                    Traçar rota até a loja
                  </a>
                )}
              </>
            ) : (
              <p className="text-[14px] text-texto">{onde.cidade}/{onde.uf} — peça o endereço completo pelo WhatsApp.</p>
            )}
          </Bloco>

          <Bloco rotulo="WhatsApp">
            <a href={linkWhatsApp("Olá! Quero combinar uma visita à loja.")} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 text-[15px] font-semibold text-tinta">
              <span style={{ color: "var(--marca-cor-texto)" }}><IconeWhats tamanho={18} /></span>
              <span className="num">{tel.texto}</span>
            </a>
            {tel.tel && (
              <a href={tel.tel} className="block mt-1.5 text-[12.5px] text-suave hover:text-tinta transition-colors">Prefere ligar? Toque aqui</a>
            )}
          </Bloco>

          <Bloco rotulo="Horário">
            {horarios?.length ? (
              <dl className="text-[14px]">
                {horarios.map(([dias, horas]) => (
                  <div key={dias} className="flex justify-between gap-4 py-1">
                    <dt className="text-texto">{dias}</dt>
                    <dd className="text-tinta num">{horas}</dd>
                  </div>
                ))}
              </dl>
            ) : (
              <a href={linkWhatsApp("Olá! Qual o horário de funcionamento da loja?")} target="_blank" rel="noopener noreferrer" className="text-[14px] font-semibold" style={{ color: "var(--marca-cor-texto)" }}>
                Confirme o horário pelo WhatsApp →
              </a>
            )}
          </Bloco>

          {MARCA.contato.instagram && (
            <Bloco rotulo="Instagram">
              <a href={MARCA.contato.instagram} target="_blank" rel="noopener noreferrer" className="text-[14.5px] font-semibold text-tinta hover:underline underline-offset-2">
                @{MARCA.contato.instagram.replace(/\/+$/, "").split("/").pop()}
              </a>
            </Bloco>
          )}
        </div>

        {mapa && (
          <div className="cartao overflow-hidden">
            <iframe
              title={`Mapa: localização da ${MARCA.nome}`}
              src={mapa}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="block w-full border-0"
              style={{ height: "min(62vh, 460px)", minHeight: 300 }}
            />
          </div>
        )}
      </div>
    </div>
  );
}

function Bloco({ rotulo, children }) {
  return (
    <div className="cartao p-5">
      <div className="olho mb-2">{rotulo}</div>
      {children}
    </div>
  );
}
