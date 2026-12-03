import type { Metadata } from "next";
import { Nunito } from "next/font/google";
import Link from "next/link";
import { Logo } from "@/components/Logo";
import "./globals.css";

const nunito = Nunito({
  variable: "--font-nunito",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Voz da Máquina",
  description:
    "Transforma manuais técnicos em passos simples, com áudio, para quem trabalha na linha de frente.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR" className={`${nunito.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">
        <header className="border-b border-texto/10 bg-superficie">
          <div className="mx-auto flex h-16 max-w-5xl items-center px-4">
            <Link href="/" aria-label="Voz da Máquina — início" className="rounded-md">
              <Logo />
            </Link>
          </div>
        </header>
        <main className="flex-1">{children}</main>
      </body>
    </html>
  );
}
