import Image from "next/image";
import Link from "next/link";
import { MARCA, AGENCIA, linkWhatsApp, enderecoDe } from "../lib/marca.js";
import { buscarEstoque } from "../lib/estoque.js";

/* O rodapé lê o endereço da loja do mesmo endpoint do estoque (a chamada
   é a mesma da página, o Next não repete a requisição): se a loja mudar
   de endereço no CRM, o site acompanha sem republicar. */
export default async function Rodape() {
  const ano = new Date().getFullYear();
  const { loja } = await buscarEstoque();
  const onde = enderecoDe(loja);
  const horarios = MARCA.contato.horarios;

  return (
    <footer id="visite" style={{ borderTop: "1px solid var(--marca-linha)", background: "var(--marca-superficie)" }}>
      <div className="max-w-conteudo mx-auto px-4 sm:px-6 py-12 grid gap-10 md:grid-cols-3">
        <div>
          <Image
            src={MARCA.logo.escuro}
            alt={MARCA.nome}
            width={MARCA.logo.largura}
            height={MARCA.logo.altura}
            className="mb-4"
            style={{ height: 40, width: "auto" }}
          />
          <p className="text-[13px] leading-relaxed text-suave max-w-xs">{MARCA.discurso.apoio}</p>
          {MARCA.contato.instagram && (
            <a href={`https://www.instagram.com/${MARCA.contato.instagram}`} target="_blank" rel="noopener noreferrer"
              className="inline-block mt-3 text-[13px] font-semibold" style={{ color: "var(--marca-cor-texto)" }}>
              @{MARCA.contato.instagram}
            </a>
          )}
        </div>

        <div>
          <div className="olho mb-3">Visite a loja</div>
          <div className="text-[13.5px] text-texto leading-relaxed">
            {onde.endereco ? (
              <p>
                {onde.endereco}
                {onde.cep && <><br /><span className="text-suave text-[12.5px]">CEP {onde.cep}</span></>}
              </p>
            ) : (
              <p className="text-suave">
                {onde.cidade}/{onde.uf}
                <br />
                <span className="text-[12px]">Peça o endereço completo pelo WhatsApp.</span>
              </p>
            )}
          </div>
          {horarios?.length > 0 && (
            <dl className="mt-3 text-[12.5px] leading-relaxed">
              {horarios.map(([dias, horas]) => (
                <div key={dias} className="flex gap-2"><dt className="text-suave">{dias}:</dt><dd className="text-texto">{horas}</dd></div>
              ))}
            </dl>
          )}
          <div className="flex flex-col gap-2 mt-4">
            <Link href="/contato" className="inline-flex items-center gap-2 text-[13px] font-semibold" style={{ color: "var(--marca-cor-texto)" }}>
              Mapa e como chegar →
            </Link>
            {!horarios?.length && (
              <a
                href={linkWhatsApp("Olá! Queria confirmar o endereço e o horário da loja.")}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-[13px] font-semibold"
                style={{ color: "var(--marca-cor-texto)" }}
              >
                Confirmar horário no WhatsApp →
              </a>
            )}
          </div>
        </div>

        <div>
          <div className="olho mb-3">Navegar</div>
          <nav className="flex flex-col gap-2 text-[13.5px]">
            <Link href="/estoque" className="text-texto hover:text-tinta transition-colors">Estoque completo</Link>
            <Link href="/vender" className="text-texto hover:text-tinta transition-colors">Venda ou troque seu carro</Link>
            <Link href="/agenciamento" className="text-texto hover:text-tinta transition-colors">Agenciamento</Link>
            <Link href="/contato" className="text-texto hover:text-tinta transition-colors">Contato e como chegar</Link>
            <Link href="/privacidade" className="text-texto hover:text-tinta transition-colors">Privacidade</Link>
          </nav>
        </div>
      </div>

      <div className="max-w-conteudo mx-auto px-4 sm:px-6 py-5 flex flex-col sm:flex-row items-center justify-between gap-3" style={{ borderTop: "1px solid var(--marca-linha)" }}>
        <span className="text-[11.5px] text-suave">© {ano} {MARCA.nome}. Todos os direitos reservados.</span>
        {/* O estoque vem do CRM: o que está aqui é o que o vendedor vê.
            E o crédito da agência em todo site de loja. */}
        <a href={AGENCIA.site} target="_blank" rel="noopener noreferrer" className="olho hover:text-tinta transition-colors">
          Site e estoque por {AGENCIA.nome}
        </a>
      </div>
    </footer>
  );
}
