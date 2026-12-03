"use client";

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { decompressFromEncodedURIComponent } from "lz-string";
import { Cabecalho } from "@/components/Cabecalho";
import {
  DESENHO_POR_ICONE,
  IconeOnda,
  IconePasso,
  Svg,
  listras,
} from "@/components/Icones";
import { useOuvir } from "@/components/useOuvir";
import type { Icone } from "@/lib/ia";

type PassoTela = { texto: string; alerta: boolean; icone: Icone };
type InstrucaoTela = { titulo: string; passos: PassoTela[] };

const ICONES = Object.keys(DESENHO_POR_ICONE) as Icone[];

function assinarHash(avisar: () => void) {
  window.addEventListener("hashchange", avisar);
  return () => window.removeEventListener("hashchange", avisar);
}

/** Lê #d=<dados> (lz-string) e valida. Qualquer problema vira null. */
function lerHash(hash: string): InstrucaoTela | null {
  const dados = new URLSearchParams(hash.replace(/^#/, "")).get("d");
  if (!dados) return null;
  try {
    const json = decompressFromEncodedURIComponent(dados);
    if (!json) return null;
    const d = JSON.parse(json) as Record<string, unknown>;
    if (
      typeof d.titulo !== "string" ||
      !Array.isArray(d.passos) ||
      d.passos.length === 0
    )
      return null;
    const passos: PassoTela[] = [];
    for (const bruto of d.passos) {
      const p = (bruto ?? {}) as Record<string, unknown>;
      if (typeof p.texto !== "string" || !p.texto.trim()) return null;
      passos.push({
        texto: p.texto,
        alerta: p.alerta === true,
        icone: ICONES.includes(p.icone as Icone)
          ? (p.icone as Icone)
          : "atencao",
      });
    }
    return { titulo: d.titulo, passos };
  } catch {
    return null;
  }
}

const BOTAO_NAV =
  "inline-flex min-h-16 flex-1 items-center justify-center gap-2 rounded-md text-xl font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-40";

export default function Ver() {
  // null no servidor; no navegador, o hash atual.
  const hash = useSyncExternalStore(
    assinarHash,
    () => window.location.hash,
    () => null,
  );
  const instrucao = useMemo(
    () => (hash === null ? undefined : lerHash(hash)),
    [hash],
  );
  const [indice, setIndice] = useState(0);
  const [concluido, setConcluido] = useState(false);

  const passo =
    instrucao?.passos[Math.min(indice, instrucao.passos.length - 1)];
  const { audio, avisoAudio, ouvir, pararAudio } = useOuvir(
    concluido ? undefined : passo,
  );

  // Nova instrução no hash: volta ao começo.
  useEffect(() => {
    setIndice(0);
    setConcluido(false);
  }, [instrucao]);

  // Cada passo começa do topo da área que rola.
  const rolagem = useRef<HTMLDivElement>(null);
  useEffect(() => {
    rolagem.current?.scrollTo(0, 0);
  }, [indice]);

  const total = instrucao?.passos.length ?? 0;
  const ultimo = indice >= total - 1;

  return (
    <div
      className={`flex flex-col bg-fundo ${passo && !concluido ? "h-dvh overflow-hidden" : "min-h-dvh"}`}
    >
      <Cabecalho>
        {instrucao && (
          <p className="min-w-0 truncate text-right text-base text-borda" title={instrucao.titulo}>
            {instrucao.titulo}
          </p>
        )}
      </Cabecalho>

      <div className="mx-auto flex min-h-0 w-full max-w-[480px] flex-1 flex-col bg-superficie">
        {instrucao === undefined ? (
          <main className="flex-1" aria-busy="true" />
        ) : instrucao === null ? (
          <main className="flex flex-1 flex-col items-center justify-center gap-5 px-6 py-12 text-center">
            <span className="grid h-20 w-20 place-items-center rounded-md bg-sinal text-texto-sinal">
              <IconePasso icone="atencao" className="h-10 w-10" />
            </span>
            <h1 className="text-2xl font-extrabold leading-snug tracking-[-0.02em]">
              Instrução não encontrada.
            </h1>
            <p className="text-xl leading-snug">
              Escaneie o QR Code da máquina de novo.
            </p>
          </main>
        ) : concluido ? (
          <main className="flex flex-1 flex-col items-center justify-center gap-6 px-6 py-12 text-center">
            <span className="grid h-24 w-24 place-items-center rounded-full bg-grafite text-white">
              <Svg className="h-12 w-12">
                <path d="M5 12.5 10 17.5 19 7" />
              </Svg>
            </span>
            <h1 className="text-3xl font-extrabold leading-tight tracking-[-0.02em]">
              Concluído
            </h1>
            <p className="text-xl leading-snug">
              Você seguiu os {total} passos.
            </p>
            <button
              type="button"
              onClick={() => {
                setConcluido(false);
                setIndice(0);
              }}
              className={`${BOTAO_NAV} w-full max-w-sm flex-none border-2 border-grafite`}
            >
              Ver de novo
            </button>
          </main>
        ) : (
          passo && (
            <main className="flex min-h-0 flex-1 flex-col">
              <div className="flex shrink-0 items-center gap-3 px-5 py-3">
                <div
                  aria-hidden="true"
                  className="h-2 flex-1 overflow-hidden rounded-full bg-fundo"
                >
                  <div
                    className="h-full bg-grafite"
                    style={{ width: `${((indice + 1) / total) * 100}%` }}
                  />
                </div>
                <p
                  className="shrink-0 whitespace-nowrap text-base font-semibold tabular-nums"
                  aria-live="polite"
                >
                  Passo {indice + 1} de {total}
                </p>
              </div>

              <div
                ref={rolagem}
                className="min-h-0 flex-1 overflow-y-auto px-5"
              >
                <div className="flex min-h-full flex-col items-center justify-center gap-4 py-4">
                  <div className="flex items-center justify-center gap-3">
                    <span
                      className={`grid h-14 w-14 shrink-0 place-items-center rounded-md ${
                        passo.alerta ? "bg-sinal text-texto-sinal" : "bg-fundo"
                      }`}
                    >
                      <IconePasso icone={passo.icone} className="h-8 w-8" />
                    </span>
                    {passo.alerta && (
                      <p className="flex shrink-0 items-center gap-2 text-xl font-semibold">
                        <span
                          aria-hidden="true"
                          className={`h-4 w-7 rounded ${listras}`}
                        />
                        Atenção
                      </p>
                    )}
                  </div>
                  <h1 className="w-full break-words text-center text-[26px] font-bold leading-snug tracking-[-0.02em]">
                    {passo.texto}
                  </h1>
                </div>
              </div>

              <div className="flex shrink-0 flex-col gap-3 border-t border-borda px-5 pt-3 pb-[max(1rem,env(safe-area-inset-bottom))]">
                <button
                  type="button"
                  onClick={ouvir}
                  disabled={audio === "carregando"}
                  aria-busy={audio === "carregando"}
                  className="inline-flex h-16 w-full items-center justify-center gap-3 rounded-md bg-sinal text-2xl font-semibold text-texto-sinal disabled:cursor-wait disabled:opacity-70"
                >
                  <IconeOnda
                    className="h-8 w-8"
                    animando={audio === "tocando"}
                  />
                  {audio === "carregando"
                    ? "Carregando…"
                    : audio === "tocando"
                      ? "Parar"
                      : "Ouvir"}
                </button>
                {avisoAudio && (
                  <p role="status" className="text-center text-lg">
                    {avisoAudio}
                  </p>
                )}
                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={() => setIndice((i) => Math.max(0, i - 1))}
                    disabled={indice === 0}
                    className={`${BOTAO_NAV} border-2 border-grafite bg-superficie`}
                  >
                    <Svg className="h-6 w-6">
                      <path d="M19 12H5M11 6l-6 6 6 6" />
                    </Svg>
                    Anterior
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (ultimo) {
                        pararAudio();
                        setConcluido(true);
                      } else setIndice((i) => i + 1);
                    }}
                    className={`${BOTAO_NAV} bg-grafite text-white hover:bg-black`}
                  >
                    {ultimo ? "Concluído" : "Próximo"}
                    {!ultimo && (
                      <Svg className="h-6 w-6">
                        <path d="M5 12h14M13 6l6 6-6 6" />
                      </Svg>
                    )}
                  </button>
                </div>
              </div>
            </main>
          )
        )}
      </div>
    </div>
  );
}
