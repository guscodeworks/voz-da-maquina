"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { Passo } from "@/lib/ia";

export type EstadoAudio = "parado" | "carregando" | "tocando";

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

/**
 * Fala o passo com a voz de /api/audio (mp3 guardado em cache por texto).
 * Se a rota falhar, usa a voz do navegador. Trocar de passo interrompe a fala.
 */
export function useOuvir(passo: Pick<Passo, "texto" | "alerta"> | undefined) {
  const [audio, setAudio] = useState<EstadoAudio>("parado");
  const [avisoAudio, setAvisoAudio] = useState<string | null>(null);
  const audiosGerados = useRef(new Map<string, string>()); // texto falado → URL do mp3 já pago
  const tocador = useRef<HTMLAudioElement | null>(null);
  const pedidoAudio = useRef(0); // invalida pedidos antigos ao parar ou trocar de passo

  const pararAudio = useCallback(() => {
    pedidoAudio.current++;
    tocador.current?.pause();
    tocador.current = null;
    if (typeof window !== "undefined" && "speechSynthesis" in window) window.speechSynthesis.cancel();
    setAudio("parado");
  }, []);

  useEffect(() => {
    pararAudio();
    setAvisoAudio(null);
  }, [passo, pararAudio]);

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
    if (!passo) return;
    if (audio !== "parado") {
      pararAudio();
      return;
    }
    const fala = passo.alerta ? `Atenção. ${passo.texto}` : passo.texto;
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

  return { audio, avisoAudio, ouvir, pararAudio };
}
