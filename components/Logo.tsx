import Image from "next/image";

/**
 * Marca "V" + nome. `fundo="escuro"` (padrão, topo grafite) usa a marca branca;
 * `fundo="claro"` usa a marca grafite.
 */
export function Logo({ fundo = "escuro" }: { fundo?: "escuro" | "claro" }) {
  const claro = fundo === "claro";
  return (
    <span className="inline-flex items-center gap-2.5">
      <Image
        src={claro ? "/marca-grafite.svg" : "/marca-branca.svg"}
        alt=""
        aria-hidden="true"
        width={30}
        height={28}
        priority
        className="h-7 w-auto shrink-0"
      />
      <span
        className={`font-display text-xl font-extrabold uppercase tracking-wide ${claro ? "text-grafite" : "text-white"}`}
      >
        Voz da Máquina
      </span>
    </span>
  );
}
