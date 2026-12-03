import OpenAI from "openai";

// Conexão com a IA por qualquer provedor compatível com a API da OpenAI
// (NVIDIA, Gemini, etc.). URL, chave e modelo vêm do .env.local, que nunca vai para o GitHub:
// IA_BASE_URL, IA_API_KEY e IA_MODEL. Sem eles, usa NVIDIA_API_KEY, NVIDIA_MODEL e a URL da NVIDIA.
// Este arquivo deve ser usado só no servidor (rotas e Server Components).

// Ícones que o front sabe mostrar junto do texto de cada passo.
export const ICONES = [
  "desligar",
  "ligar",
  "epi",
  "travar",
  "atencao",
  "limpar",
  "verificar",
  "ferramenta",
] as const;

export type Icone = (typeof ICONES)[number];

export type Passo = {
  texto: string;
  alerta: boolean; // true quando o passo é de segurança
  icone: Icone;
  fonte?: number; // número do parágrafo do manual de onde o passo saiu
};

export type Manual = {
  titulo: string;
  passos: Passo[];
  faltas: string[]; // o que o manual não explica e deveria
};

const NVIDIA_BASE_URL = "https://integrate.api.nvidia.com/v1";

const INSTRUCOES = `Você transforma manuais técnicos de máquinas em um passo a passo simples para trabalhadores.

O manual chega dividido em parágrafos numerados: [1], [2], [3]…

Regras:
- Escreva em português do Brasil simples, como se falasse com alguém que não gosta de ler.
- Escreva todo o texto (título, passos e faltas) sempre com acentuação correta (é, ê, ã, õ, ç), por exemplo "máquina", "pressão", "manutenção", "não". Texto sem acento é resposta errada.
- Cada passo tem no máximo 14 palavras e uma única ação.
- Troque termos técnicos por palavras do dia a dia, mas mantenha os códigos das peças (ex.: Q1, V3, M2). Ex.: "chave seccionadora geral Q1 em 0/OFF" vira "Desligue a chave geral Q1".
- Mantenha TODOS os avisos de segurança do manual. Nenhum pode ser perdido ou suavizado.
- Uma frase do manual pode ter várias instruções ou proibições: cada uma precisa aparecer no resultado. Cite todos os itens de uma lista.
- Antes de responder, releia o manual frase por frase e confira se nada ficou de fora.
- Não invente passos, peças, valores ou avisos que não estejam no manual.
- Mantenha a ordem do manual.
- Palavras de condição do manual ("somente então", "só depois", "antes de", "até que") nunca podem sumir. Se o manual disser para só começar o serviço depois de algo, isso vira um passo próprio, com "alerta": true. Ex.: "Só comece o serviço depois do teste."
- Marque "alerta": true SOMENTE quando errar o passo pode ferir alguém: usar EPI, desligar a energia, cadeado e proibições, liberar energia guardada (aliviar pressão, esperar medidor zerar), travar ou calçar partes que se movem, e testar se a máquina ainda liga. Avisar a equipe, limpar e organizar são "alerta": false.
- Em cada passo, escolha em "icone" exatamente uma destas palavras: ${ICONES.join(", ")}. Use:
  - epi para equipamento de proteção;
  - desligar para cortar a energia;
  - travar para cadeado, calço e bloqueios;
  - ferramenta para mexer em válvulas e peças;
  - verificar para conferir, esperar ou testar;
  - limpar para limpeza;
  - atencao para avisos e comunicação;
  - ligar só para religar a máquina.
- Em cada passo, coloque em "fonte" o número do parágrafo de onde ele saiu (só o número, ex.: 2).
- Em "faltas", liste coisas importantes que o manual não explica (ex.: como religar a máquina depois). Pense também no que o trabalhador faria se algo der errado (ex.: um medidor que não zera). No máximo 3 faltas. Se não faltar nada, use [].
- Responda SOMENTE com um JSON válido, sem texto antes ou depois, sem markdown, neste formato:
{"titulo": "Preparo do café", "passos": [{"texto": "Encha o reservatório com água.", "alerta": false, "icone": "ferramenta", "fonte": 1}], "faltas": ["O texto não diz quanto pó usar."]}`;

export async function gerarPassos(texto: string): Promise<Manual> {
  const baseURL = process.env.IA_BASE_URL || NVIDIA_BASE_URL;
  const apiKey = process.env.IA_API_KEY || process.env.NVIDIA_API_KEY;
  const modelo = process.env.IA_MODEL || process.env.NVIDIA_MODEL;

  if (!apiKey) throw new Error("Falta IA_API_KEY no .env.local");
  if (!modelo) throw new Error("Falta IA_MODEL no .env.local");
  if (!texto || !texto.trim()) throw new Error("O texto do manual está vazio");

  // Criado aqui dentro para que o "npm run build" não exija a chave.
  const cliente = new OpenAI({ apiKey, baseURL, timeout: 90_000, maxRetries: 0 });

  // chat_template_kwargs é um extra só da NVIDIA (não existe nos tipos da OpenAI):
  // desliga o "pensamento" do modelo, que gasta o espaço da resposta.
  // Outros provedores podem recusar o campo, então só vai para a NVIDIA.
  const ehNvidia = new URL(baseURL).hostname.endsWith("nvidia.com");
  const extras = ehNvidia ? { chat_template_kwargs: { enable_thinking: false } } : {};

  const resposta = await cliente.chat.completions.create({
    ...extras,
    model: modelo,
    temperature: 0.2, // baixa: menos criatividade, mais fidelidade ao manual
    max_tokens: 4096,
    messages: [
      { role: "system", content: INSTRUCOES },
      { role: "user", content: `Manual:\n\n${texto}` },
    ],
  });

  const escolha = resposta.choices[0];
  if (escolha?.finish_reason === "length") {
    throw new Error("A resposta da IA foi cortada (manual grande demais)");
  }

  const conteudo = escolha?.message?.content;
  if (!conteudo) throw new Error("A IA não devolveu resposta");

  return lerManual(conteudo);
}

// Alguns modelos colocam texto ou ```json em volta: pega só o objeto JSON.
function lerManual(conteudo: string): Manual {
  const inicio = conteudo.indexOf("{");
  const fim = conteudo.lastIndexOf("}");
  if (inicio === -1 || fim <= inicio) {
    throw new Error("A resposta da IA não tem JSON");
  }

  let dados: unknown;
  try {
    dados = JSON.parse(conteudo.slice(inicio, fim + 1));
  } catch {
    throw new Error("A IA devolveu um JSON inválido");
  }

  if (!ehManualBasico(dados)) {
    throw new Error("A resposta da IA não está no formato { titulo, passos }");
  }

  return {
    titulo: dados.titulo.trim(),
    passos: dados.passos.map((p) => ({
      texto: p.texto.trim(),
      alerta: p.alerta,
      icone: lerIcone(p.icone),
      fonte: lerFonte(p.fonte),
    })),
    faltas: lerFaltas(dados.faltas),
  };
}

// Aceita 2, "2" ou "[2]". Qualquer outra coisa é ignorada.
function lerFonte(valor: unknown): number | undefined {
  const numero = typeof valor === "string" ? Number(valor.replace(/[[\]\s]/g, "")) : valor;
  return typeof numero === "number" && Number.isInteger(numero) && numero > 0 ? numero : undefined;
}

// Só strings não vazias; qualquer outro formato vira lista vazia.
function lerFaltas(valor: unknown): string[] {
  if (!Array.isArray(valor)) return [];
  return valor.filter((f): f is string => typeof f === "string" && f.trim() !== "").map((f) => f.trim());
}

// Palavra fora da lista (ou ausente) vira "atencao".
function lerIcone(valor: unknown): Icone {
  const palavra = typeof valor === "string" ? valor.trim().toLowerCase() : "";
  return (ICONES as readonly string[]).includes(palavra) ? (palavra as Icone) : "atencao";
}

// Confere titulo, texto e alerta. Icone, fonte e faltas são tratados à parte.
function ehManualBasico(
  dados: unknown,
): dados is {
  titulo: string;
  passos: { texto: string; alerta: boolean; icone?: unknown; fonte?: unknown }[];
  faltas?: unknown;
} {
  if (typeof dados !== "object" || dados === null) return false;
  const d = dados as Record<string, unknown>;
  return (
    typeof d.titulo === "string" &&
    Array.isArray(d.passos) &&
    d.passos.length > 0 &&
    d.passos.every(
      (p) =>
        typeof p === "object" &&
        p !== null &&
        typeof (p as Record<string, unknown>).texto === "string" &&
        typeof (p as Record<string, unknown>).alerta === "boolean",
    )
  );
}
