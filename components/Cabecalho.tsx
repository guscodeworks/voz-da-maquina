import type { ReactNode } from "react";
import { Logo } from "@/components/Logo";
import { listras } from "@/components/Icones";

/** Cabeçalho grafite único: logo à esquerda, conteúdo opcional à direita, faixa de 6px embaixo. */
export function Cabecalho({ children }: { children?: ReactNode }) {
  return (
    <header className="shrink-0 bg-grafite text-white">
      <div className="flex h-14 items-center gap-4 pr-[max(1rem,env(safe-area-inset-right))] pl-[max(1rem,env(safe-area-inset-left))]">
        <div className="shrink-0">
          <Logo />
        </div>
        {children && <div className="flex min-w-0 flex-1 items-center justify-end gap-3">{children}</div>}
      </div>
      <span aria-hidden="true" className={`block h-1.5 ${listras}`} />
    </header>
  );
}
