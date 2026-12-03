/** Nomes de ícone que o back-end pode enviar. */
export type Icone = "desligar" | "ligar" | "epi" | "travar" | "atencao" | "limpar" | "verificar" | "ferramenta";

export type Passo = {
  texto: string;
  alerta: boolean;
  /** Número do parágrafo do manual (1, 2, 3…) de onde o passo saiu. */
  fonte?: number;
  icone?: Icone;
};

export type Instrucao = {
  titulo: string;
  passos: Passo[];
  /** O que a IA percebeu que falta no manual. */
  faltas?: string[];
};
