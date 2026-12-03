import type { Manual } from "@/lib/ia";

export const manualExemplo = `7.3.1 Previamente a qualquer intervenção de manutenção, ajuste ou limpeza no conjunto do martelo, o operador deverá comunicar a parada programada do equipamento ao líder do turno e aos demais colaboradores da área, sendo obrigatório o uso dos EPIs especificados: luvas de proteção, óculos de segurança e calçado de segurança.

7.3.2 Posicionar a chave seccionadora geral (Q1) em 0/OFF e aplicar dispositivo de bloqueio individual (cadeado) com etiqueta de identificação do responsável, vedado o compartilhamento do dispositivo de bloqueio entre colaboradores.

7.3.3 Proceder à despressurização do circuito hidráulico por meio da válvula de alívio (V3), aguardando a indicação de pressão residual nula no manômetro M2 antes do prosseguimento.

7.3.4 Eliminar a energia potencial gravitacional do martelo mediante a inserção do calço de segurança sob o martelo, conforme item 4.2.6.

7.3.5 Executar o teste de partida por meio do painel de comando, certificando-se de que o equipamento não apresenta qualquer movimentação; somente então iniciar a intervenção, mantendo a área de trabalho isenta de óleo.`;

export const instrucaoExemplo: Manual = {
  titulo: "Bloqueio da prensa para manutenção",
  passos: [
    { texto: "Avise o líder do turno e os colegas que a prensa vai parar.", alerta: false, fonte: 1, icone: "atencao" },
    { texto: "Use luvas, óculos e calçado de segurança.", alerta: true, fonte: 1, icone: "epi" },
    { texto: "Coloque a chave geral Q1 em OFF.", alerta: true, fonte: 2, icone: "desligar" },
    { texto: "Ponha o seu cadeado com etiqueta. Nunca divida o cadeado com um colega.", alerta: true, fonte: 2, icone: "travar" },
    { texto: "Abra a válvula V3 para tirar a pressão.", alerta: false, fonte: 3, icone: "ferramenta" },
    { texto: "Espere o manômetro M2 marcar zero.", alerta: false, fonte: 3, icone: "verificar" },
    { texto: "Coloque o calço de segurança embaixo do martelo.", alerta: true, fonte: 4, icone: "ferramenta" },
    { texto: "Faça o teste de partida no painel. A máquina não pode se mexer.", alerta: true, fonte: 5, icone: "verificar" },
    { texto: "Deixe a área livre de óleo e só então comece o serviço.", alerta: false, fonte: 5, icone: "limpar" },
  ],
  faltas: [
    "O manual não explica como religar a prensa depois do serviço.",
    "O manual não diz o que fazer se o manômetro M2 não zerar.",
  ],
};
