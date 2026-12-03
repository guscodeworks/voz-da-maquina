/**
 * Confere o texto do manual antes de mandar para a IA:
 * não pode ser vazio nem passar de 6000 caracteres.
 * A resposta da IA é validada em lib/ia.ts (gerarPassos).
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
