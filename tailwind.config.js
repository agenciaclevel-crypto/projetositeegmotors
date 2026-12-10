/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./app/**/*.{js,jsx}", "./components/**/*.{js,jsx}", "./lib/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        tinta: "var(--marca-tinta)",
        fundo: "var(--marca-fundo)",
        superficie: "var(--marca-superficie)",
        linha: "var(--marca-linha)",
        texto: "var(--marca-texto)",
        suave: "var(--marca-texto-suave)",
        marca: "var(--marca-cor)",
        marcaForte: "var(--marca-cor-forte)",
        marcaSuave: "var(--marca-cor-suave)",
      },
      fontFamily: {
        titulo: ["var(--fonte-titulo)", "system-ui", "sans-serif"],
        corpo: ["var(--fonte-corpo)", "system-ui", "sans-serif"],
        mono: ["var(--fonte-mono)", "ui-monospace", "monospace"],
      },
      maxWidth: { conteudo: "1240px" },
      borderRadius: { md: "var(--raio-p)", lg: "var(--raio-m)", xl: "var(--raio-g)", "2xl": "var(--raio-gg)" },
    },
  },
  plugins: [],
};
