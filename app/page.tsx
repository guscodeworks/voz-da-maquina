"use client";

import Image from "next/image";
import { useState } from "react";
import { instrucaoExemplo, manualExemplo } from "./_dados/exemplo";
import type { Icone, Instrucao, Passo } from "./_dados/tipos";

type Estado = "vazio" | "carregado" | "gerado";

const listras =
  "bg-[repeating-linear-gradient(-45deg,var(--color-texto)_0_6px,var(--color-destaque)_6px_12px)]";

function Svg({ children, className = "h-5 w-5" }: { children: React.ReactNode; className?: string }) {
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
const DESENHO_POR_ICONE: Record<Icone, Desenho> = {
  travar: "cadeado",
  desligar: "energia",
  ligar: "energia",
  epi: "capacete",
  verificar: "relogio",
  limpar: "ferramenta",
  ferramenta: "ferramenta",
  atencao: "alerta",
};

function IconePasso({ icone, className }: { icone?: Icone; className?: string }) {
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

function IconeOnda({ className }: { className?: string }) {
  return (
    <Svg className={className}>
      <path d="M2 10v4M6 7v10M10 3v18M14 7v10M18 10v4M22 11v2" />
    </Svg>
  );
}

function CabecalhoColuna({ n, titulo, subtitulo }: { n: number; titulo: string; subtitulo: string }) {
  return (
    <div className="flex items-center gap-3.5 px-6 py-5">
      <span className="grid h-7.5 w-7.5 shrink-0 place-items-center rounded-full bg-texto text-sm font-bold text-white">
        {n}
      </span>
      <div>
        <h2 className="text-lg font-bold leading-tight">{titulo}</h2>
        <p className="text-[13px] text-texto-suave">{subtitulo}</p>
      </div>
    </div>
  );
}

const ICONES = Object.keys(DESENHO_POR_ICONE) as Icone[];

/** Divide o manual em parágrafos numerados a partir de 1. */
function dividir(texto: string) {
  return texto
    .split(/\n\s*\n/)
    .map((p) => p.replace(/\s+/g, " ").trim())
    .filter(Boolean)
    .map((corpo, i) => ({ numero: i + 1, corpo }));
}

/** Valida e normaliza a resposta de /api/gerar. Campos opcionais inválidos são descartados. */
function lerInstrucao(dado: unknown): Instrucao | null {
  if (!dado || typeof dado !== "object") return null;
  const d = dado as Record<string, unknown>;
  if (typeof d.titulo !== "string" || !Array.isArray(d.passos) || d.passos.length === 0) return null;
  const passos: Passo[] = [];
  for (const bruto of d.passos) {
    const p = (bruto ?? {}) as Record<string, unknown>;
    if (typeof p.texto !== "string" || !p.texto.trim()) return null;
    const fonte = Number(p.fonte);
    passos.push({
      texto: p.texto,
      alerta: p.alerta === true,
      fonte: Number.isInteger(fonte) && fonte > 0 ? fonte : undefined,
      icone: ICONES.includes(p.icone as Icone) ? (p.icone as Icone) : undefined,
    });
  }
  const faltas = Array.isArray(d.faltas)
    ? d.faltas.filter((f): f is string => typeof f === "string" && f.trim() !== "")
    : [];
  return { titulo: d.titulo, passos, faltas };
}

export default function Home() {
  const [texto, setTexto] = useState("");
  const [instrucao, setInstrucao] = useState<Instrucao | null>(null);
  const [selecionado, setSelecionado] = useState(0);
  const [paragrafos, setParagrafos] = useState<{ numero: number; corpo: string }[] | null>(null);
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [aprovada, setAprovada] = useState(false);

  const estado: Estado = instrucao ? "gerado" : paragrafos ? "carregado" : "vazio";
  const ehExemplo = texto === manualExemplo;
  const passoAtual = instrucao?.passos[selecionado];

  function carregar(conteudo: string) {
    const lista = dividir(conteudo);
    if (lista.length === 0) return;
    setTexto(conteudo);
    setParagrafos(lista);
    setInstrucao(null);
    setErro(null);
    setAprovada(false);
  }

  function editarTexto() {
    setParagrafos(null);
    setInstrucao(null);
    setErro(null);
    setAprovada(false);
  }

  function usarExemplo() {
    carregar(manualExemplo);
  }

  function usarInstrucaoExemplo() {
    setTexto(manualExemplo);
    setParagrafos(dividir(manualExemplo));
    setInstrucao(structuredClone(instrucaoExemplo));
    setSelecionado(0);
    setErro(null);
    setAprovada(false);
  }

  async function transformar() {
    if (!paragrafos) return;
    setCarregando(true);
    setErro(null);
    try {
      const numerado = paragrafos.map((p) => `[${p.numero}] ${p.corpo}`).join("\n\n");
      const resposta = await fetch("/api/gerar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ texto: numerado }),
      });
      if (!resposta.ok) throw new Error(String(resposta.status));
      const lida = lerInstrucao(await resposta.json());
      if (!lida) throw new Error("formato");
      setInstrucao(lida);
      setSelecionado(0);
    } catch {
      setErro("Não deu para transformar o manual agora. Tente de novo em instantes ou veja como fica com o exemplo.");
    } finally {
      setCarregando(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-superficie lg:h-screen">
      <header className="flex h-15 shrink-0 items-center gap-5 border-b border-texto/10 px-6">
        <span className="flex items-center gap-2.5">
          <Image src="/logo.svg" alt="" width={28} height={28} priority />
          <span className="text-base font-bold tracking-tight">Voz da Máquina</span>
        </span>
        <span aria-hidden="true" className="hidden h-6 w-px bg-texto/15 sm:block" />
        <nav aria-label="Local" className="hidden min-w-0 items-center gap-2 truncate text-sm sm:flex">
          <span className="text-texto-suave">Prensa hidráulica · Linha 2</span>
          <span className="text-texto-suave">/</span>
          <span className="font-semibold">{instrucao?.titulo ?? instrucaoExemplo.titulo}</span>
        </nav>
        <span
          className={`rounded-md border px-2 py-0.5 text-xs font-bold ${
            aprovada ? "border-marca/40 bg-marca/10 text-marca" : "border-destaque bg-destaque/25 text-texto"
          }`}
        >
          {aprovada ? "Aprovado" : "Rascunho"}
        </span>
      </header>

      <div className="grid flex-1 grid-cols-1 lg:min-h-0 lg:grid-cols-[34fr_39fr_27fr]">
        {/* 1 · O manual */}
        <section aria-labelledby="col-manual" className="flex flex-col lg:min-h-0">
          <div id="col-manual" className="border-b border-texto/10">
            <CabecalhoColuna n={1} titulo="O manual" subtitulo="Como a empresa recebe: difícil de ler" />
          </div>
          <div className="flex flex-1 flex-col gap-3 p-6 lg:min-h-0">
            {!paragrafos ? (
              <>
                <label htmlFor="manual" className="text-sm font-bold">
                  Cole o procedimento da máquina
                </label>
                <textarea
                  id="manual"
                  value={texto}
                  onChange={(e) => setTexto(e.target.value)}
                  placeholder="7.3.1 Antes de qualquer intervenção de manutenção…"
                  className="min-h-72 w-full flex-1 resize-y rounded-md border border-dashed border-texto/35 bg-fundo p-3.5 font-mono text-[13px] leading-relaxed placeholder:text-texto-suave/70"
                />
              </>
            ) : (
              <ol className="flex flex-col gap-3 overflow-y-auto font-mono text-[13px] leading-[1.65]">
                {paragrafos.map((p) => {
                  const ativo = passoAtual?.fonte === p.numero;
                  return (
                    <li
                      key={p.numero}
                      aria-current={ativo ? "true" : undefined}
                      className={`flex gap-3 rounded-md border px-3 py-2.5 transition-colors ${
                        ativo ? "border-marca-clara/50 bg-marca-clara/12" : "border-transparent"
                      }`}
                    >
                      <span className="w-5 shrink-0 text-right font-semibold text-texto-suave">{p.numero}</span>
                      <span>{p.corpo}</span>
                    </li>
                  );
                })}
              </ol>
            )}
            <div className="mt-auto flex flex-wrap gap-2 pt-1">
              {!paragrafos ? (
                <button
                  type="button"
                  onClick={() => carregar(texto)}
                  disabled={!texto.trim()}
                  className="min-h-11 rounded-md bg-marca px-4 text-sm font-bold text-white transition-colors hover:bg-texto disabled:cursor-not-allowed disabled:bg-texto/10 disabled:text-texto-suave"
                >
                  Carregar manual
                </button>
              ) : (
                <button
                  type="button"
                  onClick={editarTexto}
                  disabled={carregando}
                  className="min-h-11 rounded-md border border-texto/15 bg-superficie px-4 text-sm font-semibold transition-colors hover:bg-fundo disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Editar texto
                </button>
              )}
              <button
                type="button"
                onClick={usarExemplo}
                disabled={carregando || (ehExemplo && !!paragrafos)}
                className="min-h-11 rounded-md border border-texto/15 bg-superficie px-4 text-sm font-semibold transition-colors hover:bg-fundo disabled:cursor-not-allowed disabled:opacity-50"
              >
                Usar exemplo: prensa hidráulica
              </button>
            </div>
          </div>
        </section>

        {/* 2 · O que a IA fez */}
        <section
          aria-labelledby="col-ia"
          className="flex flex-col border-y border-texto/10 bg-fundo lg:min-h-0 lg:border-x lg:border-y-0"
        >
          <div id="col-ia" className="border-b border-texto/10">
            <CabecalhoColuna n={2} titulo="O que a IA fez" subtitulo="Passos curtos. Clique em um para ver a origem" />
          </div>
          {instrucao ? (
            <ol className="flex flex-col gap-2.5 overflow-y-auto p-6 pt-4">
              {instrucao.passos.map((passo, i) => {
                const ativo = i === selecionado;
                return (
                  <li key={i}>
                    <button
                      type="button"
                      onClick={() => setSelecionado(i)}
                      aria-pressed={ativo}
                      className={`relative flex w-full gap-5 overflow-hidden rounded-lg border bg-superficie p-3.5 text-left transition-colors ${
                        ativo ? "border-marca ring-1 ring-marca" : "border-texto/10 hover:border-texto/25"
                      }`}
                    >
                      {passo.alerta && (
                        <span aria-hidden="true" className={`absolute inset-y-0 left-0 w-1.5 ${listras}`} />
                      )}
                      <span className="w-4 pt-1.5 text-xs font-bold text-texto-suave">{i + 1}</span>
                      <span
                        className={`grid h-11 w-11 shrink-0 place-items-center rounded-lg ${
                          passo.alerta ? "bg-destaque/30" : "bg-fundo"
                        }`}
                      >
                        <IconePasso icone={passo.icone} />
                      </span>
                      <span className="flex flex-col gap-1.5">
                        <span className="text-[17px] font-medium leading-snug">{passo.texto}</span>
                        <span className="flex items-center gap-2.5 text-xs">
                          {passo.fonte && (
                            <span className="rounded bg-fundo px-1.5 py-0.5 font-mono text-texto-suave">
                              de §{passo.fonte}
                            </span>
                          )}
                          {passo.alerta && (
                            <span className="flex items-center gap-1.5 font-bold">
                              <span aria-hidden="true" className={`h-2.5 w-4 rounded-sm ${listras}`} />
                              Segurança
                            </span>
                          )}
                        </span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ol>
          ) : (
            <div className="flex flex-1 flex-col items-center justify-center gap-5 px-6 py-12">
              <div aria-hidden="true" className="flex w-full max-w-sm flex-col gap-2">
                {[0, 1, 2].map((k) => (
                  <div key={k} className="h-15 rounded-lg border border-dashed border-texto/15 bg-superficie/40" />
                ))}
              </div>
              <p className="max-w-xs text-center text-[15px] leading-relaxed text-texto-suave">
                Os passos simples aparecem aqui, cada um ligado ao trecho do manual de onde saiu.
              </p>
              <button
                type="button"
                onClick={transformar}
                disabled={estado !== "carregado" || carregando}
                aria-busy={carregando}
                className="inline-flex min-h-13 items-center gap-2.5 rounded-lg bg-marca px-6 font-bold text-white transition-colors hover:bg-texto disabled:cursor-not-allowed disabled:bg-texto/10 disabled:text-texto-suave"
              >
                {carregando ? "Transformando…" : "Transformar em instrução"}
                <Svg className="h-4 w-4">
                  <path d="M5 12h14M13 6l6 6-6 6" />
                </Svg>
              </button>
              <div role="alert" className="max-w-xs empty:hidden">
                {erro && (
                  <div className="flex flex-col items-center gap-3 rounded-lg border border-texto/15 bg-superficie p-4 text-center">
                    <p className="text-sm font-semibold leading-relaxed">{erro}</p>
                    <button
                      type="button"
                      onClick={usarInstrucaoExemplo}
                      className="min-h-11 rounded-md border border-marca px-4 text-sm font-bold text-marca transition-colors hover:bg-marca/10"
                    >
                      Usar exemplo
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}
        </section>

        {/* 3 · O que o operário vê */}
        <section aria-labelledby="col-operario" className="flex flex-col lg:min-h-0">
          <div id="col-operario">
            <CabecalhoColuna n={3} titulo="O que o operário vê" subtitulo="No celular, com voz" />
          </div>
          <div className="flex flex-1 flex-col gap-5 px-6 pb-5">
            <div className="mx-auto w-full max-w-64 overflow-hidden rounded-[30px] border-8 border-texto bg-superficie">
              {passoAtual ? (
                <div className="flex aspect-[9/11] flex-col">
                  <div aria-hidden="true" className={`h-2.5 ${passoAtual.alerta ? listras : ""}`} />
                  <div className="flex flex-1 flex-col items-center gap-4 px-4 pb-4 pt-4">
                    <span
                      className={`grid h-19 w-19 place-items-center rounded-2xl ${
                        passoAtual.alerta ? "bg-destaque/30" : "bg-fundo"
                      }`}
                    >
                      <IconePasso icone={passoAtual.icone} className="h-9 w-9" />
                    </span>
                    <p className="text-center text-lg font-bold leading-tight">{passoAtual.texto}</p>
                    <button
                      type="button"
                      className="mt-auto inline-flex min-h-13 w-full items-center justify-center gap-2.5 rounded-xl bg-marca text-lg font-bold text-white"
                    >
                      <IconeOnda className="h-5 w-5" />
                      Ouvir
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex aspect-[9/13] flex-col items-center justify-center gap-4 px-5 text-center">
                  <IconeOnda className="h-9 w-9 text-texto-suave/60" />
                  <p className="text-sm leading-relaxed text-texto-suave">
                    Um passo por vez, com ícone e o botão Ouvir.
                  </p>
                </div>
              )}
            </div>

            {instrucao?.faltas && instrucao.faltas.length > 0 && (
              <div className="flex gap-2.5 rounded-md border border-destaque/60 bg-destaque/20 p-3 text-sm leading-relaxed">
                <span aria-hidden="true" className="font-bold">
                  !
                </span>
                <div>
                  <strong>
                    {instrucao.faltas.length === 1 ? "A IA encontrou uma falha:" : "A IA encontrou falhas no manual:"}
                  </strong>
                  {instrucao.faltas.length === 1 ? (
                    <span> {instrucao.faltas[0]}</span>
                  ) : (
                    <ul className="mt-1 list-disc pl-4">
                      {instrucao.faltas.map((f, i) => (
                        <li key={i}>{f}</li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            )}

            <div className="mt-auto flex flex-col gap-2">
              <button
                type="button"
                onClick={() => setAprovada(true)}
                disabled={estado !== "gerado" || aprovada}
                className="min-h-13 w-full rounded-lg bg-marca font-bold text-white transition-colors hover:bg-texto disabled:cursor-not-allowed disabled:bg-texto/10 disabled:text-texto-suave"
              >
                Aprovar e gerar QR Code
              </button>
              <p role="status" className="text-center text-sm font-semibold text-marca">
                {aprovada ? "Instrução aprovada. O QR Code chega na próxima etapa." : ""}
              </p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
