import type { Icone } from "@/lib/ia";

/** Listras de sinalização amarela e preta. */
export const listras =
  "bg-[repeating-linear-gradient(-45deg,var(--color-grafite)_0_6px,var(--color-sinal)_6px_12px)]";

export function Svg({ children, className = "h-5 w-5" }: { children: React.ReactNode; className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className={`shrink-0 ${className}`}
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {children}
    </svg>
  );
}

type Desenho = "alerta" | "cadeado" | "energia" | "capacete" | "relogio" | "ferramenta";

/** Traduz o nome vindo do back-end para o desenho exibido. Desconhecido vira alerta. */
export const DESENHO_POR_ICONE: Record<Icone, Desenho> = {
  travar: "cadeado",
  desligar: "energia",
  ligar: "energia",
  epi: "capacete",
  verificar: "relogio",
  limpar: "ferramenta",
  ferramenta: "ferramenta",
  atencao: "alerta",
};

export function IconePasso({ icone, className }: { icone?: Icone; className?: string }) {
  const desenho: Desenho = (icone && DESENHO_POR_ICONE[icone]) ?? "alerta";
  switch (desenho) {
    case "cadeado":
      return (
        <Svg className={className}>
          <rect x="5" y="11" width="14" height="10" rx="2" />
          <path d="M8 11V7a4 4 0 0 1 8 0v4" />
        </Svg>
      );
    case "energia":
      return (
        <Svg className={className}>
          <path d="M12 3v9" />
          <path d="M6.3 7a8 8 0 1 0 11.4 0" />
        </Svg>
      );
    case "capacete":
      return (
        <Svg className={className}>
          <path d="M3 18h18v-2a9 9 0 0 0-18 0v2Z" />
          <path d="M10 7V5h4v2M12 7v4M2 18h20" />
        </Svg>
      );
    case "ferramenta":
      return (
        <Svg className={className}>
          <path d="m15 12-8.4 8.4a2 2 0 0 1-2.9-2.9L12 9" />
          <path d="M17.6 15 22 10.6M20.9 11.7l-1.3-1.3c-.6-.6-.9-1.3-.9-2.1v-.9L16.2 5a5.6 5.6 0 0 0-4-1.6H9.6l.9.8a6.2 6.2 0 0 1 2 4.5V10l2 2h1.2c.8 0 1.6.3 2.1.9l1.3 1.3" />
        </Svg>
      );
    case "relogio":
      return (
        <Svg className={className}>
          <circle cx="12" cy="13" r="8" />
          <path d="M12 13l3-3M10 2h4" />
        </Svg>
      );
    default:
      return (
        <Svg className={className}>
          <path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z" />
          <path d="M12 9v4M12 17h.01" />
        </Svg>
      );
  }
}

const BARRAS_ONDA = ["M2 10v4", "M6 7v10", "M10 3v18", "M14 7v10", "M18 10v4", "M22 11v2"];

// Com "animando", cada barra pulsa com um atraso diferente (parado se o sistema pedir menos movimento).
export function IconeOnda({ className, animando = false }: { className?: string; animando?: boolean }) {
  return (
    <Svg className={className}>
      {BARRAS_ONDA.map((d, i) => (
        <path
          key={d}
          d={d}
          className={animando ? "animate-pulse motion-reduce:animate-none" : undefined}
          style={animando ? { animationDelay: `${i * 150}ms` } : undefined}
        />
      ))}
    </Svg>
  );
}
