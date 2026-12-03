import type { Instrucao } from "./tipos";

export const manualExemplo = `7.3.1 Antes de qualquer intervenção de manutenção, ajuste ou limpeza no conjunto do martelo, o operador deverá proceder à desenergização completa do equipamento, conforme o programa de bloqueio da unidade.

7.3.2 Posicionar a chave seccionadora geral (Q1) em 0/OFF e aplicar dispositivo de bloqueio individual com etiqueta de identificação do responsável, vedado o uso de dispositivo compartilhado.

7.3.3 Proceder à despressurização do circuito hidráulico por meio da válvula de alívio (V3), aguardando a indicação de pressão residual nula no manômetro M2 antes do prosseguimento.

7.3.4 Verificar a ausência de energia potencial gravitacional no martelo, com aplicação de calço de segurança conforme item 4.2.6.`;

export const instrucaoExemplo: Instrucao = {
  titulo: "Bloqueio para manutenção",
  passos: [
    { texto: "Avise a equipe que a prensa vai parar para manutenção.", alerta: false, fonte: 1, icone: "atencao" },
    { texto: "Desligue a chave geral e coloque o seu cadeado com etiqueta.", alerta: true, fonte: 2, icone: "desligar" },
    { texto: "Use só o seu cadeado. Nunca divida com um colega.", alerta: true, fonte: 2, icone: "travar" },
    { texto: "Abra a válvula V3 para tirar a pressão.", alerta: false, fonte: 3, icone: "ferramenta" },
    { texto: "Espere o relógio M2 marcar zero.", alerta: false, fonte: 3, icone: "verificar" },
    { texto: "Coloque o calço embaixo do martelo antes de mexer.", alerta: true, fonte: 4, icone: "ferramenta" },
  ],
  faltas: ["O manual não explica como religar a máquina."],
};
