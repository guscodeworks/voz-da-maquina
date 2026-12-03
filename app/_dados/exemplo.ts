import type { Instrucao } from "./tipos";

export const manualExemplo = `PROCEDIMENTO DE BLOQUEIO E ETIQUETAGEM — PRENSA HIDRÁULICA

1. Objetivo: garantir que a prensa esteja sem energia antes de qualquer manutenção ou limpeza.
2. Comunicar aos operadores da área que a prensa será desligada para intervenção.
3. Desligar a prensa pelo painel de comando, aguardando a parada total do martelo.
4. Abrir a chave seccionadora geral e aplicar o cadeado pessoal com etiqueta identificada. É proibido compartilhar cadeados.
5. Aliviar a pressão do sistema hidráulico pela válvula de alívio até o manômetro indicar zero. Risco de esmagamento por energia residual.
6. Apoiar o martelo sobre os calços de segurança.
7. Testar o acionamento no painel para confirmar que a máquina não liga.
8. Ao final, retirar ferramentas, conferir que ninguém está na área de risco e só então remover o próprio cadeado.`;

export const instrucaoExemplo: Instrucao = {
  titulo: "Bloquear a prensa hidráulica antes da manutenção",
  passos: [
    { texto: "Avise as pessoas da área que a prensa vai ser desligada.", alerta: false },
    { texto: "Desligue a prensa no painel e espere o martelo parar totalmente.", alerta: false },
    {
      texto: "Desligue a chave geral e coloque o SEU cadeado com etiqueta. Nunca use o cadeado de outra pessoa.",
      alerta: true,
    },
    {
      texto: "Abra a válvula de alívio até o manômetro mostrar zero. Com pressão, o martelo pode descer e esmagar.",
      alerta: true,
    },
    { texto: "Apoie o martelo nos calços de segurança.", alerta: false },
    { texto: "Aperte o botão de ligar para conferir que a máquina não liga.", alerta: false },
    {
      texto: "No fim, recolha as ferramentas e confira que ninguém está na área antes de tirar o seu cadeado.",
      alerta: true,
    },
  ],
};
