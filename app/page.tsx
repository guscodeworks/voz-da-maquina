"use client";

import { useState } from "react";
import { instrucaoExemplo, manualExemplo } from "./_dados/exemplo";
import type { Instrucao } from "./_dados/tipos";

const botaoBase =
  "inline-flex min-h-11 items-center justify-center rounded-lg px-5 font-bold transition-colors disabled:cursor-not-allowed disabled:opacity-60";
const botaoPrimario = `${botaoBase} bg-marca text-white hover:bg-texto`;
const botaoSecundario = `${botaoBase} border-2 border-marca text-marca hover:bg-marca-clara/10`;

function IconeAlerta() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="h-6 w-6 shrink-0"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.2}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z" />
      <path d="M12 9v4" />
      <path d="M12 17h.01" />
    </svg>
  );
}

function ehInstrucao(dado: unknown): dado is Instrucao {
  if (!dado || typeof dado !== "object") return false;
  const d = dado as Instrucao;
  return (
    typeof d.titulo === "string" &&
    Array.isArray(d.passos) &&
    d.passos.every((p) => typeof p?.texto === "string" && typeof p?.alerta === "boolean")
  );
}

export default function Home() {
  const [texto, setTexto] = useState("");
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [instrucao, setInstrucao] = useState<Instrucao | null>(null);
  const [aprovada, setAprovada] = useState<Instrucao | null>(null);

  async function gerar() {
    if (!texto.trim()) {
      setErro("Cole o texto do manual antes de gerar a instrução.");
      return;
    }
    setCarregando(true);
    setErro(null);
    try {
      const resposta = await fetch("/api/gerar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ texto }),
      });
      if (!resposta.ok) throw new Error(String(resposta.status));
      const dado: unknown = await resposta.json();
      if (!ehInstrucao(dado)) throw new Error("formato");
      setInstrucao(dado);
      setAprovada(null);
    } catch {
      setErro("Não deu para gerar a instrução agora. Tente de novo em instantes ou use o exemplo.");
    } finally {
      setCarregando(false);
    }
  }

  function usarExemplo() {
    setTexto(manualExemplo);
    setInstrucao(structuredClone(instrucaoExemplo));
    setAprovada(null);
    setErro(null);
  }

  function editar(atualizar: (atual: Instrucao) => Instrucao) {
    setInstrucao((atual) => (atual ? atualizar(atual) : atual));
    setAprovada(null);
  }

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-8 px-4 py-8 sm:py-12">
      <section className="flex flex-col gap-3">
        <h1 className="text-2xl font-extrabold leading-tight sm:text-3xl">
          Do manual técnico ao passo a passo seguro
        </h1>
        <p className="text-texto-suave">
          Manuais de segurança são longos e técnicos, e quem opera a máquina raramente consegue segui-los na hora.
        </p>
        <p className="text-texto-suave">
          Aqui você cola o procedimento e recebe passos curtos, com os riscos destacados, para revisar e aprovar.
        </p>
      </section>

      <section className="flex flex-col gap-3" aria-labelledby="titulo-manual">
        <label id="titulo-manual" htmlFor="manual" className="font-bold">
          Texto do manual
        </label>
        <textarea
          id="manual"
          value={texto}
          onChange={(e) => setTexto(e.target.value)}
          rows={8}
          placeholder="Cole aqui o procedimento do manual…"
          className="w-full rounded-lg border-2 border-texto/15 bg-superficie p-3 leading-relaxed"
        />
        <div className="flex flex-col gap-3 sm:flex-row">
          <button
            type="button"
            onClick={gerar}
            disabled={carregando}
            aria-busy={carregando}
            className={botaoPrimario}
          >
            {carregando ? "Gerando instrução…" : "Gerar instrução"}
          </button>
          <button type="button" onClick={usarExemplo} disabled={carregando} className={botaoSecundario}>
            Usar exemplo
          </button>
        </div>
        {erro && (
          <p role="alert" className="rounded-lg border-2 border-texto/20 bg-superficie p-3 font-semibold">
            {erro}
          </p>
        )}
      </section>

      {instrucao && (
        <section className="flex flex-col gap-4" aria-labelledby="titulo-resultado">
          <h2 id="titulo-resultado" className="text-xl font-extrabold">
            Instrução gerada
          </h2>
          <div className="flex flex-col gap-2">
            <label htmlFor="titulo-instrucao" className="font-bold">
              Título
            </label>
            <input
              id="titulo-instrucao"
              value={instrucao.titulo}
              onChange={(e) => editar((a) => ({ ...a, titulo: e.target.value }))}
              className="min-h-11 w-full rounded-lg border-2 border-texto/15 bg-superficie px-3 font-bold"
            />
          </div>

          <ol className="flex flex-col gap-3">
            {instrucao.passos.map((passo, i) => (
              <li
                key={i}
                className={
                  passo.alerta
                    ? "rounded-lg border-2 border-destaque bg-destaque/25 p-3"
                    : "rounded-lg border-2 border-texto/10 bg-superficie p-3"
                }
              >
                <label htmlFor={`passo-${i}`} className="mb-2 flex items-center gap-2 font-bold">
                  {passo.alerta && <IconeAlerta />}
                  Passo {i + 1}
                  {passo.alerta && <span className="text-sm uppercase tracking-wide">· Atenção</span>}
                </label>
                <textarea
                  id={`passo-${i}`}
                  value={passo.texto}
                  rows={2}
                  onChange={(e) =>
                    editar((a) => ({
                      ...a,
                      passos: a.passos.map((p, j) => (j === i ? { ...p, texto: e.target.value } : p)),
                    }))
                  }
                  className="w-full rounded-md border border-texto/15 bg-superficie p-2 leading-relaxed"
                />
              </li>
            ))}
          </ol>

          <button type="button" onClick={() => setAprovada(structuredClone(instrucao))} className={botaoPrimario}>
            Aprovar
          </button>
          <p role="status" className="font-bold text-marca">
            {aprovada ? "Instrução aprovada." : ""}
          </p>
        </section>
      )}
    </div>
  );
}
