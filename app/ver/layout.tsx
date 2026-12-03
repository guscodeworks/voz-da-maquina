import type { Viewport } from "next";

// "cover" faz o env(safe-area-inset-*) valer em celulares com recorte ou barra de gesto.
export const viewport: Viewport = {
  viewportFit: "cover",
};

export default function VerLayout({ children }: LayoutProps<"/ver">) {
  return children;
}
