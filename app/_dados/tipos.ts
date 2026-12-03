export type Passo = {
  texto: string;
  alerta: boolean;
};

export type Instrucao = {
  titulo: string;
  passos: Passo[];
};
