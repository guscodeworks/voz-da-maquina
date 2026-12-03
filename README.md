<p align="center">
  <img src="public/logo-1024.png" alt="Logo do Voz da Máquina" width="160">
</p>

<h1 align="center">Voz da Máquina</h1>

<p align="center">Transforma o texto de um manual técnico de máquina em um passo a passo curto, com ícones e áudio, que o trabalhador abre no celular por um QR Code.</p>

## O problema

Manuais de máquinas são escritos em linguagem técnica, com frases longas e termos que pouca gente usa no dia a dia. Quem opera ou faz manutenção na máquina muitas vezes tem dificuldade de leitura e acaba pulando instruções, inclusive avisos de segurança.

## Como funciona

1. **Manual:** o técnico cola o texto do manual, dividido em parágrafos numerados.
2. **IA:** a rota `/api/gerar` envia o texto para um modelo de linguagem, que devolve um título e passos curtos em português simples, cada um com um ícone e marcação de alerta de segurança.
3. **Origem de cada passo:** cada passo guarda o número do parágrafo de onde saiu. Ao clicar no passo, a tela mostra esse trecho do manual.
4. **Falhas do manual:** a IA lista até três pontos importantes que o manual não explica.
5. **Revisão do técnico:** o técnico confere os passos e aprova.
6. **Voz:** o botão Ouvir lê o passo em voz alta pela rota `/api/audio` (ElevenLabs). Se ela falhar, usa a voz do próprio navegador.
7. **QR Code:** ao aprovar, a instrução é comprimida no próprio link (sem banco de dados) e vira um QR Code.
8. **Trabalhador:** ao escanear, o celular abre a página `/ver`, com um passo por vez, ícone e botão Ouvir.

## Tecnologias

- [Next.js](https://nextjs.org) 16 (App Router) com React 19 e TypeScript
- Tailwind CSS 4
- SDK `openai`, usado com qualquer provedor compatível com a API da OpenAI (padrão: NVIDIA)
- ElevenLabs, para gerar o áudio dos passos
- `qrcode`, para gerar o QR Code
- `lz-string`, para comprimir a instrução dentro do link

## Como instalar e rodar

Requisitos: Node.js 20 ou mais novo e npm. O `package.json` não define um campo `engines`; a versão segue o `@types/node` 20 usado no projeto.

```bash
git clone <url-do-repositorio>
cd voz-da-maquina
npm install
```

Crie o arquivo `.env.local` na raiz do projeto com as variáveis da seção abaixo:

```bash
IA_API_KEY=sua-chave
IA_MODEL=nome-do-modelo
ELEVENLABS_API_KEY=sua-chave
ELEVENLABS_VOICE_ID=id-da-voz
```

Inicie o servidor de desenvolvimento:

```bash
npm run dev
```

Abra http://localhost:3000.

Outros comandos: `npm run build`, `npm run start` e `npm run lint`.

## Variáveis de ambiente

| Nome | Para que serve | Obrigatória |
| --- | --- | --- |
| `IA_BASE_URL` | URL do provedor de IA compatível com a API da OpenAI. Sem ela, usa a URL da NVIDIA. | Não |
| `IA_API_KEY` | Chave do provedor de IA. | Sim, ou `NVIDIA_API_KEY` |
| `IA_MODEL` | Nome do modelo que gera os passos. | Sim, ou `NVIDIA_MODEL` |
| `NVIDIA_API_KEY` | Chave da NVIDIA, usada quando `IA_API_KEY` não existe. | Não |
| `NVIDIA_MODEL` | Modelo da NVIDIA, usado quando `IA_MODEL` não existe. | Não |
| `ELEVENLABS_API_KEY` | Chave da ElevenLabs para gerar o áudio. | Sim, para a voz da ElevenLabs |
| `ELEVENLABS_VOICE_ID` | Voz da ElevenLabs usada na leitura. | Sim, para a voz da ElevenLabs |
| `ELEVENLABS_MODEL` | Modelo de voz da ElevenLabs. Padrão: `eleven_multilingual_v2`. | Não |

Sem as variáveis da ElevenLabs, o botão Ouvir usa a voz do navegador.

## Estrutura de pastas

```text
app/
  page.tsx            tela do técnico: manual, passos, falhas, revisão e QR Code
  ver/                tela do trabalhador, aberta pelo QR Code
  api/gerar/          rota que chama a IA
  api/audio/          rota que gera o áudio na ElevenLabs
  _dados/exemplo.ts   manual de exemplo
components/           cabeçalho, logo, ícones e o hook useOuvir
lib/
  ia.ts               instruções e conexão com a IA
  validacao.ts        validação do texto do manual
public/               logos e imagens
```

## Aviso sobre as chaves

O `.env.local` nunca vai para o GitHub: o `.gitignore` ignora todos os arquivos `.env*`. Ao publicar o projeto, cadastre as variáveis de ambiente no painel da plataforma de hospedagem.
