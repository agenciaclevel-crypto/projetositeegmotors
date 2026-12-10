/* Só pra rodar o site sem alcançar o storage do Supabase (sandbox sem
   saída, revisão de layout offline). Ligado por PREVIEW_FOTOS=1; em
   produção nunca entra, e as fotos reais seguem intactas no fixture. */
export function trocarFotosPorPreview(dados) {
  if (process.env.PREVIEW_FOTOS !== "1") return dados;
  return {
    ...dados,
    veiculos: dados.veiculos.map((v, i) => {
      const n = (i % 6) + 1;
      const fotos = (v.fotos || []).map((_, k) => `/preview/carro-${((i + k) % 6) + 1}.svg`);
      return { ...v, foto_principal: `/preview/carro-${n}.svg`, fotos };
    }),
  };
}
