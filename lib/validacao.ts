export interface Passo {
  texto: string;
  alerta: string;
}

export interface ResultadoValidado {
  titulo: string;
  passos: Passo[];
}

export const RESPOSTA_VAZIA: ResultadoValidado = {
  titulo: "",
  passos: [],
};

/**
 * Confere o texto do manual antes de mandar para a IA:
 * não pode ser vazio nem passar de 6000 caracteres.
 */
export function validarTextoManual(texto: unknown): {
  valido: boolean;
  erro?: string;
} {
  if (typeof texto !== "string") {
    return { valido: false, erro: "Texto inválido" };
  }

  const textoLimpo = texto.trim();

  if (textoLimpo.length === 0) {
    return { valido: false, erro: "Texto inválido" };
  }

  if (textoLimpo.length > 6000) {
    return { valido: false, erro: "Texto inválido" };
  }

  return { valido: true };
}

/**
 * Confere a resposta da IA:
 * tem que ter título, de 1 a 30 passos, cada passo com texto e alerta.
 * Se vier errado, devolve vazio em vez de dar erro.
 */
export function validarRespostaIA(dados: unknown): ResultadoValidado {
  if (!dados || typeof dados !== "object") {
    return RESPOSTA_VAZIA;
  }

  const obj = dados as Record<string, unknown>;

  if (typeof obj.titulo !== "string" || obj.titulo.trim().length === 0) {
    return RESPOSTA_VAZIA;
  }

  if (!Array.isArray(obj.passos)) {
    return RESPOSTA_VAZIA;
  }

  if (obj.passos.length < 1 || obj.passos.length > 30) {
    return RESPOSTA_VAZIA;
  }

  const passosValidados: Passo[] = [];

  for (const item of obj.passos) {
    if (!item || typeof item !== "object") {
      return RESPOSTA_VAZIA;
    }

    const passo = item as Record<string, unknown>;

    if (
      typeof passo.texto !== "string" ||
      passo.texto.trim().length === 0 ||
      typeof passo.alerta !== "string"
    ) {
      return RESPOSTA_VAZIA;
    }

    passosValidados.push({
      texto: passo.texto.trim(),
      alerta: passo.alerta.trim(),
    });
  }

  return {
    titulo: obj.titulo.trim(),
    passos: passosValidados,
  };
}
