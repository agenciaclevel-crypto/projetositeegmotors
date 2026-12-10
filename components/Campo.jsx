/* Peças visuais dos formulários do site (ficha e vender/trocar). Só
   aparência, tudo por token — cada loja herda a própria cara. */

export const estiloEntrada = {
  background: "var(--marca-fundo)",
  border: "1px solid var(--marca-linha-forte)",
  color: "var(--marca-tinta)",
};

export const classeEntrada = "w-full h-11 px-3.5 rounded-lg text-[14px] outline-none placeholder:opacity-60";

export function Campo({ rotulo, dica, children, className = "" }) {
  return (
    <label className={`block ${className}`}>
      <span className="block text-[12.5px] text-texto mb-1.5">
        {rotulo}
        {dica && <span className="text-suave"> · {dica}</span>}
      </span>
      {children}
    </label>
  );
}

export function Marcador({ checked, onChange, children, name, value, type = "checkbox" }) {
  return (
    <label className="flex items-center gap-2.5 text-[13.5px] text-texto cursor-pointer select-none">
      <input
        type={type}
        name={name}
        value={value}
        checked={checked}
        onChange={onChange}
        className="w-4 h-4 shrink-0"
        style={{ accentColor: "var(--marca-cor)" }}
      />
      {children}
    </label>
  );
}
