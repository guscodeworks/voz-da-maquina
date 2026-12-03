// Recebe { texto } e devolve a fala em mp3, gerada pela ElevenLabs.
// Chave, voz e modelo vêm só do .env.local. Erros nunca expõem a chave.
const ERRO_GENERICO = { erro: "Não foi possível gerar o áudio agora" };

export async function POST(request: Request) {
  let corpo: unknown;
  try {
    corpo = await request.json();
  } catch {
    return Response.json({ erro: "Texto inválido" }, { status: 400 });
  }

  const texto = (corpo as { texto?: unknown } | null)?.texto;
  if (typeof texto !== "string" || texto.trim().length < 1 || texto.length > 500) {
    return Response.json({ erro: "Texto inválido" }, { status: 400 });
  }

  const chave = process.env.ELEVENLABS_API_KEY;
  const voz = process.env.ELEVENLABS_VOICE_ID;
  const modelo = process.env.ELEVENLABS_MODEL || "eleven_multilingual_v2";
  if (!chave || !voz) {
    console.error("[api/audio] falta ELEVENLABS_API_KEY ou ELEVENLABS_VOICE_ID no .env.local");
    return Response.json(ERRO_GENERICO, { status: 502 });
  }

  try {
    const resposta = await fetch(
      `https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(voz)}`,
      {
        method: "POST",
        headers: { "xi-api-key": chave, "Content-Type": "application/json", Accept: "audio/mpeg" },
        body: JSON.stringify({ text: texto.trim(), model_id: modelo }),
        signal: AbortSignal.timeout(30_000),
      },
    );
    if (!resposta.ok) {
      console.error("[api/audio] ElevenLabs respondeu", resposta.status);
      return Response.json(ERRO_GENERICO, { status: 502 });
    }
    const audio = await resposta.arrayBuffer();
    return new Response(audio, { headers: { "Content-Type": "audio/mpeg" } });
  } catch (erro) {
    console.error("[api/audio]", erro instanceof Error ? erro.message : erro);
    return Response.json(ERRO_GENERICO, { status: 502 });
  }
}
