"use client";

import { Logo } from "@/components/Logo";
import { useCallback, useEffect, useRef, useState } from "react";
import { instrucaoExemplo, manualExemplo } from "./_dados/exemplo";
import type { Icone, Manual, Passo } from "@/lib/ia";

type Estado = "vazio" | "carregado" | "gerado";

const BOTAO_PRIMARIO =
  "min-h-11 rounded-md bg-grafite px-4 text-sm font-semibold text-white transition-colors hover:bg-black disabled:cursor-not-allowed disabled:bg-borda disabled:text-texto-suave";
const BOTAO_SECUNDARIO =
  "min-h-11 rounded-md border border-borda bg-superficie px-4 text-sm font-semibold transition-colors hover:bg-fundo disabled:cursor-not-allowed disabled:opacity-50";

const PLACEHOLDER_MANUAL = `7.3.1 Antes de qualquer intervenção de manutenção, ajuste ou limpeza, o operador deverá proceder à desenergização completa do equipamento…
7.3.2 Posicionar a chave seccionadora geral (Q1) em 0/OFF e aplicar dispositivo de bloqueio individual com etiqueta…
7.3.3 Proceder à despressurização do circuito hidráulico por meio da válvula de alívio (V3)…`;

/** Cartão cinza que mostra o formato de um passo antes de existir conteúdo. */
function CartaoFantasma({ compacto = false }: { compacto?: boolean }) {
  return (
    <div
      aria-hidden="true"
      className={`flex items-center gap-3 rounded-md border border-borda bg-superficie ${compacto ? "p-2.5" : "p-3.5"}`}
    >
      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-md bg-fundo text-texto-suave">
        <IconePasso className="h-5 w-5" />
      </span>
      <span className="flex flex-1 flex-col gap-2">
        <span className="h-2.5 w-11/12 rounded bg-borda" />
        <span className="h-2.5 w-3/5 rounded bg-borda" />
      </span>
    </div>
  );
}

const listras =
  "bg-[repeating-linear-gradient(-45deg,var(--color-grafite)_0_6px,var(--color-sinal)_6px_12px)]";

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

const BARRAS_ONDA = ["M2 10v4", "M6 7v10", "M10 3v18", "M14 7v10", "M18 10v4", "M22 11v2"];

// Com "animando", cada barra pulsa com um atraso diferente (parado se o sistema pedir menos movimento).
function IconeOnda({ className, animando = false }: { className?: string; animando?: boolean }) {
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

function CabecalhoColuna({ n, titulo, subtitulo }: { n: number; titulo: string; subtitulo: string }) {
  return (
    <div className="flex items-center gap-3.5 px-6 py-5">
      <span className="grid h-7.5 w-7.5 shrink-0 place-items-center rounded-full bg-grafite text-sm font-semibold text-white">
        {n}
      </span>
      <div>
        <h2 className="font-display text-xl font-bold uppercase leading-tight tracking-wide">{titulo}</h2>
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
function lerInstrucao(dado: unknown): Manual | null {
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
      icone: ICONES.includes(p.icone as Icone) ? (p.icone as Icone) : "atencao",
    });
  }
  const faltas = Array.isArray(d.faltas)
    ? d.faltas.filter((f): f is string => typeof f === "string" && f.trim() !== "")
    : [];
  return { titulo: d.titulo, passos, faltas };
}

export default function Home() {
  const [texto, setTexto] = useState("");
  const [instrucao, setInstrucao] = useState<Manual | null>(null);
  const [selecionado, setSelecionado] = useState(0);
  const [paragrafos, setParagrafos] = useState<{ numero: number; corpo: string }[] | null>(null);
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [aprovada, setAprovada] = useState(false);
  const [sessaoExemplo, setSessaoExemplo] = useState(false);
  const [resultadoExemplo, setResultadoExemplo] = useState(false);
  const listaManual = useRef<HTMLOListElement>(null);
  const [audio, setAudio] = useState<"parado" | "carregando" | "tocando">("parado");
  const [avisoAudio, setAvisoAudio] = useState<string | null>(null);
  const audiosGerados = useRef(new Map<string, string>()); // texto falado → URL do mp3 já pago
  const tocador = useRef<HTMLAudioElement | null>(null);
  const pedidoAudio = useRef(0); // invalida pedidos antigos ao parar ou trocar de passo

  const estado: Estado = instrucao ? "gerado" : paragrafos ? "carregado" : "vazio";
  const ehExemplo = texto === manualExemplo;
  const passoAtual = instrucao?.passos[selecionado];
  const exemploIntacto = sessaoExemplo && ehExemplo;

  const pararAudio = useCallback(() => {
    pedidoAudio.current++;
    tocador.current?.pause();
    tocador.current = null;
    if (typeof window !== "undefined" && "speechSynthesis" in window) window.speechSynthesis.cancel();
    setAudio("parado");
  }, []);

  // Trocar de passo (ou de instrução) interrompe o que estiver tocando.
  useEffect(() => {
    pararAudio();
    setAvisoAudio(null);
  }, [passoAtual, pararAudio]);

  async function vozPortugues(): Promise<SpeechSynthesisVoice | undefined> {
    const achar = () =>
      window.speechSynthesis.getVoices().find((v) => v.lang.replace("_", "-").toLowerCase() === "pt-br");
    if (window.speechSynthesis.getVoices().length === 0) {
      await new Promise<void>((ok) => {
        window.speechSynthesis.addEventListener("voiceschanged", () => ok(), { once: true });
        setTimeout(ok, 1000);
      });
    }
    return achar();
  }

  // Reserva: voz do próprio navegador, quando a ElevenLabs falha.
  async function falarNoNavegador(fala: string, pedido: number) {
    const voz = "speechSynthesis" in window ? await vozPortugues() : undefined;
    if (pedido !== pedidoAudio.current) return;
    if (!voz) {
      setAvisoAudio("Este aparelho não tem voz em português");
      setAudio("parado");
      return;
    }
    const frase = new SpeechSynthesisUtterance(fala);
    frase.lang = "pt-BR";
    frase.voice = voz;
    frase.onend = frase.onerror = () => {
      if (pedido === pedidoAudio.current) setAudio("parado");
    };
    window.speechSynthesis.speak(frase);
    setAudio("tocando");
  }

  async function ouvir() {
    if (!passoAtual) return;
    if (audio !== "parado") {
      pararAudio();
      return;
    }
    const fala = passoAtual.alerta ? `Atenção. ${passoAtual.texto}` : passoAtual.texto;
    const pedido = ++pedidoAudio.current;
    setAvisoAudio(null);
    setAudio("carregando");
    try {
      let url = audiosGerados.current.get(fala);
      if (!url) {
        const resposta = await fetch("/api/audio", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ texto: fala }),
        });
        if (!resposta.ok) throw new Error(String(resposta.status));
        url = URL.createObjectURL(await resposta.blob());
        audiosGerados.current.set(fala, url);
      }
      if (pedido !== pedidoAudio.current) return;
      const som = new Audio(url);
      tocador.current = som;
      som.onended = () => {
        if (pedido === pedidoAudio.current) setAudio("parado");
      };
      await som.play();
      if (pedido === pedidoAudio.current) setAudio("tocando");
    } catch {
      if (pedido !== pedidoAudio.current) return;
      tocador.current = null;
      await falarNoNavegador(fala, pedido);
    }
  }

  // Rola só a coluna do manual até o parágrafo de origem do passo escolhido.
  useEffect(() => {
    const lista = listaManual.current;
    const fonte = passoAtual?.fonte;
    if (!lista || !fonte || lista.scrollHeight <= lista.clientHeight) return;
    const alvo = lista.querySelector<HTMLElement>(`[data-paragrafo="${fonte}"]`);
    if (!alvo) return;
    const caixa = lista.getBoundingClientRect();
    const item = alvo.getBoundingClientRect();
    let delta = 0;
    if (item.top < caixa.top) delta = item.top - caixa.top;
    else if (item.bottom > caixa.bottom) delta = Math.min(item.bottom - caixa.bottom, item.top - caixa.top);
    if (delta === 0) return;
    const reduzir = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    lista.scrollBy({ top: delta, behavior: reduzir ? "auto" : "smooth" });
  }, [passoAtual]);

  function carregar(conteudo: string) {
    const lista = dividir(conteudo);
    if (lista.length === 0) return;
    setTexto(conteudo);
    setParagrafos(lista);
    setInstrucao(null);
    setErro(null);
    setAprovada(false);
    setResultadoExemplo(false);
  }

  function editarTexto() {
    setParagrafos(null);
    setInstrucao(null);
    setErro(null);
    setAprovada(false);
  }

  function usarExemplo() {
    carregar(manualExemplo);
    setSessaoExemplo(true);
  }

  function mostrarInstrucaoExemplo() {
    setInstrucao(structuredClone(instrucaoExemplo));
    setSelecionado(0);
    setResultadoExemplo(true);
  }

  function usarInstrucaoExemplo() {
    setTexto(manualExemplo);
    setParagrafos(dividir(manualExemplo));
    setSessaoExemplo(true);
    mostrarInstrucaoExemplo();
    setErro(null);
    setAprovada(false);
  }

  async function transformar() {
    if (!paragrafos) return;
    setCarregando(true);
    setErro(null);
    if (exemploIntacto) {
      // Exemplo pronto: mesmo fluxo visual da IA, sem chamar a rota.
      await new Promise((ok) => setTimeout(ok, 1500));
      mostrarInstrucaoExemplo();
      setCarregando(false);
      return;
    }
    try {
      const numerado = paragrafos.map((p) => `[${p.numero}] ${p.corpo}`).join("\n\n");
      const resposta = await fetch("/api/gerar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ texto: numerado }),
      });
      if (resposta.status === 504 || resposta.status === 503) {
        const corpo = await resposta.json().catch(() => null);
        setErro(corpo?.erro ?? "A IA demorou demais. Tente de novo ou use o exemplo.");
        return;
      }
      if (!resposta.ok) throw new Error(String(resposta.status));
      const lida = lerInstrucao(await resposta.json());
      if (!lida) throw new Error("formato");
      setInstrucao(lida);
      setSelecionado(0);
      setResultadoExemplo(false);
    } catch {
      setErro("Não deu para transformar o manual agora. Tente de novo em instantes ou veja como fica com o exemplo.");
    } finally {
      setCarregando(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-superficie lg:h-screen">
      <header className="relative flex h-15 shrink-0 items-center gap-5 bg-grafite px-6 text-white">
        <Logo />
        <span aria-hidden="true" className={`absolute inset-x-0 bottom-0 h-1 ${listras}`} />
        <span aria-hidden="true" className="hidden h-6 w-px bg-white/20 sm:block" />
        {estado === "vazio" ? (
          <span className="hidden text-sm font-semibold sm:block">Novo procedimento</span>
        ) : (
          <>
        <nav aria-label="Local" className="hidden min-w-0 items-center gap-2 truncate text-sm sm:flex">
          <span className="text-white/75">Prensa hidráulica · Linha 2</span>
          <span className="text-white/75">/</span>
          <span className="font-semibold">{instrucao?.titulo ?? instrucaoExemplo.titulo}</span>
        </nav>
        <span
          className={`rounded px-2 py-0.5 text-xs font-semibold uppercase tracking-wide ${
            aprovada ? "bg-white text-grafite" : "border border-white/40 text-white"
          }`}
        >
          {aprovada ? "Aprovado" : "Rascunho"}
        </span>
          </>
        )}
      </header>

      <div className="grid flex-1 grid-cols-1 lg:min-h-0 lg:grid-cols-[34fr_39fr_27fr]">
        {/* 1 · O manual */}
        <section aria-labelledby="col-manual" className="flex flex-col lg:min-h-0">
          <div id="col-manual" className="border-b border-borda">
            <CabecalhoColuna n={1} titulo="O manual" subtitulo="Como a empresa recebe: difícil de ler" />
          </div>
          <div className="flex flex-1 flex-col gap-3 p-6 lg:min-h-0">
            {!paragrafos ? (
              <>
                <label htmlFor="manual" className="text-sm font-semibold">
                  Cole o procedimento da máquina
                </label>
                <textarea
                  id="manual"
                  value={texto}
                  onChange={(e) => {
                    setTexto(e.target.value);
                    setSessaoExemplo(false);
                  }}
                  placeholder={PLACEHOLDER_MANUAL}
                  className="min-h-72 w-full flex-1 resize-y rounded-md border-2 border-dashed border-grafite/60 bg-superficie p-3.5 font-mono text-[13px] leading-relaxed placeholder:text-texto-suave/70"
                />
              </>
            ) : (
              <ol ref={listaManual} className="flex flex-col gap-3 overflow-y-auto font-mono text-[13px] leading-[1.65]">
                {paragrafos.map((p) => {
                  const ativo = passoAtual?.fonte === p.numero;
                  return (
                    <li
                      key={p.numero}
                      data-paragrafo={p.numero}
                      aria-current={ativo ? "true" : undefined}
                      className={`flex gap-3 rounded-md border px-3 py-2.5 transition-colors ${
                        ativo ? "border-borda border-l-4 border-l-grafite bg-fundo" : "border-transparent"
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
                  className={BOTAO_SECUNDARIO}
                >
                  Carregar manual
                </button>
              ) : (
                <button
                  type="button"
                  onClick={editarTexto}
                  disabled={carregando}
                  className="min-h-11 rounded-md border border-borda bg-superficie px-4 text-sm font-semibold transition-colors hover:bg-fundo disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Editar texto
                </button>
              )}
              <button
                type="button"
                onClick={usarExemplo}
                disabled={carregando || (ehExemplo && !!paragrafos)}
                className={paragrafos ? BOTAO_SECUNDARIO : BOTAO_PRIMARIO}
              >
                Usar exemplo: prensa hidráulica
              </button>
            </div>
          </div>
        </section>

        {/* 2 · O que a IA fez */}
        <section
          aria-labelledby="col-ia"
          className="flex flex-col border-y border-borda bg-fundo lg:min-h-0 lg:border-x lg:border-y-0"
        >
          <div id="col-ia" className="flex items-center justify-between gap-3 border-b border-borda pr-6">
            <CabecalhoColuna n={2} titulo="O que a IA fez" subtitulo="Passos curtos. Clique em um para ver a origem" />
            {instrucao && resultadoExemplo && (
              <span className="shrink-0 rounded border border-borda px-2 py-0.5 text-xs font-semibold text-texto-suave">
                Exemplo pronto
              </span>
            )}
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
                      className={`relative flex w-full gap-5 overflow-hidden rounded-md border bg-superficie p-3.5 text-left transition-colors ${
                        ativo ? "border-grafite ring-1 ring-grafite" : "border-borda hover:border-texto-suave"
                      }`}
                    >
                      {passo.alerta && (
                        <span aria-hidden="true" className={`absolute inset-y-0 left-0 w-1.5 ${listras}`} />
                      )}
                      <span className="w-4 pt-1.5 text-xs font-semibold text-texto-suave">{i + 1}</span>
                      <span
                        className={`grid h-11 w-11 shrink-0 place-items-center rounded-md ${
                          passo.alerta ? "bg-sinal text-texto-sinal" : "bg-fundo"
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
                            <span className="flex items-center gap-1.5 font-semibold">
                              <span aria-hidden="true" className={`h-2.5 w-4 rounded ${listras}`} />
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
                  <div key={k} className="opacity-50">
                    <CartaoFantasma />
                  </div>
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
                className="inline-flex min-h-13 items-center gap-2.5 rounded-md bg-grafite px-6 font-semibold text-white transition-colors hover:bg-black disabled:cursor-not-allowed disabled:bg-borda disabled:text-texto-suave"
              >
                {carregando ? "Transformando…" : "Transformar em instrução"}
                <Svg className="h-4 w-4">
                  <path d="M5 12h14M13 6l6 6-6 6" />
                </Svg>
              </button>
              <div role="alert" className="max-w-xs empty:hidden">
                {erro && (
                  <div className="flex flex-col items-center gap-3 rounded-md border border-borda bg-superficie p-4 text-center">
                    <p className="text-sm font-semibold leading-relaxed">{erro}</p>
                    <button
                      type="button"
                      onClick={usarInstrucaoExemplo}
                      className="min-h-11 rounded-md border border-grafite px-4 text-sm font-semibold text-grafite transition-colors hover:bg-fundo"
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
            <div className="mx-auto w-full max-w-[260px] overflow-hidden rounded-[28px] border-[10px] border-grafite bg-superficie">
              {passoAtual ? (
                <div className="flex aspect-[9/11] flex-col">
                  <div aria-hidden="true" className={`h-2.5 ${passoAtual.alerta ? listras : ""}`} />
                  <div className="flex flex-1 flex-col items-center gap-4 px-4 pb-4 pt-4">
                    <span
                      className={`grid h-19 w-19 place-items-center rounded-md ${
                        passoAtual.alerta ? "bg-sinal text-texto-sinal" : "bg-fundo"
                      }`}
                    >
                      <IconePasso icone={passoAtual.icone} className="h-9 w-9" />
                    </span>
                    <p className="font-display text-center text-2xl font-bold leading-tight">{passoAtual.texto}</p>
                    <button
                      type="button"
                      onClick={ouvir}
                      disabled={audio === "carregando"}
                      aria-busy={audio === "carregando"}
                      className="mt-auto inline-flex min-h-13 w-full items-center justify-center gap-2.5 rounded-md bg-sinal text-lg font-semibold text-texto-sinal disabled:cursor-wait disabled:opacity-70"
                    >
                      <IconeOnda className="h-5 w-5" animando={audio === "tocando"} />
                      {audio === "carregando" ? "Carregando…" : audio === "tocando" ? "Parar" : "Ouvir"}
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex aspect-[9/11] flex-col gap-4 p-4">
                  <div className="opacity-50">
                    <CartaoFantasma compacto />
                  </div>
                  <p className="text-center text-sm leading-relaxed text-texto-suave">
                    Um passo por vez, com ícone e o botão Ouvir.
                  </p>
                  <span
                    aria-hidden="true"
                    className="mt-auto inline-flex min-h-13 w-full items-center justify-center gap-2.5 rounded-md bg-sinal text-lg font-semibold text-texto-sinal opacity-40"
                  >
                    <IconeOnda className="h-5 w-5" />
                    Ouvir
                  </span>
                </div>
              )}
            </div>

            {avisoAudio && (
              <p role="status" className="text-center text-sm text-texto-suave">
                {avisoAudio}
              </p>
            )}

            {instrucao?.faltas && instrucao.faltas.length > 0 && (
              <div className="flex gap-3 rounded-md border border-borda bg-superficie p-3 text-sm leading-relaxed">
                <span
                  aria-hidden="true"
                  className="grid h-6 w-6 shrink-0 place-items-center rounded bg-sinal font-semibold text-texto-sinal"
                >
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
                className="min-h-13 w-full rounded-md bg-grafite font-semibold text-white transition-colors hover:bg-black disabled:cursor-not-allowed disabled:bg-borda disabled:text-texto-suave"
              >
                Aprovar e gerar QR Code
              </button>
              <p role="status" className="text-center text-sm font-semibold text-grafite">
                {aprovada ? "Instrução aprovada. O QR Code chega na próxima etapa." : ""}
              </p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
