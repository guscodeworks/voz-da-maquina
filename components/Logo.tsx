/** Logo desenhada em linha para seguir os tokens (fundo do topo em grafite). */
export function Logo() {
  return (
    <span className="inline-flex items-center gap-2.5">
      <svg aria-hidden="true" viewBox="0 0 130 130" className="h-7 w-7 shrink-0">
        <rect x="5" y="5" width="120" height="120" rx="14" fill="var(--color-superficie)" />
        <rect x="22" y="22" width="34" height="34" rx="5" fill="none" stroke="var(--color-grafite)" strokeWidth="7" />
        <rect x="32" y="32" width="14" height="14" rx="2" fill="var(--color-grafite)" />
        <rect x="68" y="64" width="9" height="36" rx="4.5" fill="var(--color-grafite)" />
        <rect x="83" y="54" width="9" height="56" rx="4.5" fill="var(--color-sinal)" />
        <rect x="98" y="70" width="9" height="24" rx="4.5" fill="var(--color-grafite)" />
        <rect x="24" y="76" width="9" height="20" rx="4.5" fill="var(--color-grafite)" />
        <rect x="39" y="70" width="9" height="32" rx="4.5" fill="var(--color-grafite)" />
      </svg>
      <span className="font-display text-xl font-extrabold uppercase tracking-wide text-white">Voz da Máquina</span>
    </span>
  );
}
