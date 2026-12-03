import { APIConnectionTimeoutError, APIError } from "openai";
import { gerarPassos } from "@/lib/ia";
import { validarTextoManual } from "@/lib/validacao";

// Recebe { texto } com o manual em parágrafos numerados e devolve
// { titulo, passos, faltas }. Erros nunca expõem detalhes nem a chave.
export async function POST(request: Request) {
  let corpo: unknown;
  try {
    corpo = await request.json();
  } catch {
    return Response.json({ erro: "Texto inválido" }, { status: 400 });
  }

  const texto = (corpo as { texto?: unknown } | null)?.texto;
  const validacao = validarTextoManual(texto);
  if (!validacao.valido) {
    return Response.json({ erro: validacao.erro }, { status: 400 });
  }

  try {
    const { titulo, passos, faltas } = await gerarPassos(texto as string);
    return Response.json({ titulo, passos, faltas });
  } catch (erro) {
    if (erro instanceof APIConnectionTimeoutError) {
      console.error("[api/gerar] conexao interrompida:", erro.message, erro.cause);
      return Response.json(
        { erro: "A IA demorou demais. Tente de novo ou use o exemplo." },
        { status: 504 },
      );
    }
    if (erro instanceof APIError && erro.status === 503) {
      return Response.json(
        { erro: "A IA está sobrecarregada agora. Tente de novo ou use o exemplo." },
        { status: 503 },
      );
    }
    if (erro instanceof APIError && erro.status === 429) {
      return Response.json({ erro: "Muitas requisições, aguarde um pouco" }, { status: 429 });
    }
    console.error("[api/gerar]", erro instanceof Error ? erro.message : erro);
    return Response.json({ erro: "Não foi possível gerar a instrução agora" }, { status: 500 });
  }
}
