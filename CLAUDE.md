# Regras do editor de vídeo

Fale sempre em português simples, sem termos técnicos.

## Pastas
- `brutos/` — vídeos e áudios originais. **Nunca alterar, renomear, mover ou apagar nada aqui.** Sempre trabalhar em cópias (numa pasta de trabalho temporária).
- `referencias/` — vídeos e imagens de referência de estilo.
- `marca/` — logos, fontes, cores e elementos da marca.
- `finalizados/` — onde vai o vídeo pronto.

## Formato padrão
- Vertical **1080x1920**.
- Arquivo **MP4**, vídeo **H.264** (com `yuv420p` e `+faststart`), áudio **AAC**.
- Só usar outro formato se eu pedir.

## Jeito de trabalhar
1. Antes de cada passo, diga em **uma frase** o que vai fazer.
2. Antes de renderizar o vídeo inteiro, **mostre alguns quadros de teste** (imagens) e espere eu aprovar.
3. Salve o vídeo pronto em `finalizados/`.
4. Os ajustes virão em linguagem simples ("aumenta a legenda", "corta aquele pedaço"). **Refaça só aquela parte**, sem mexer no resto.

## Ferramentas instaladas (notas técnicas para o Claude)
- **FFmpeg** — cortes, juntar, exportar. Exportação padrão:
  `ffmpeg -i entrada -vf "scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,setsar=1" -c:v libx264 -pix_fmt yuv420p -c:a aac -movflags +faststart saida.mp4`
- **Whisper** (faster-whisper, em Python) — transcrição com tempo de cada palavra:
  `WhisperModel("small", device="cpu", compute_type="int8").transcribe(arquivo, language="pt", word_timestamps=True)`.
  Precisa de `av<19` (a versão 19 quebra a leitura de áudio). Os modelos vêm de huggingface.co.
- **Remotion** — criar projeto com `npx create-video@latest --yes --blank <pasta>`. A rede bloqueia o navegador que o Remotion baixa sozinho, então renderizar sempre com
  `--browser-executable=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell`
  (ou `Config.setBrowserExecutable(...)` no `remotion.config.ts`).
- **Hyperframes** — `hyperframes init <pasta> --non-interactive --skip-skills --resolution=portrait`, depois `hyperframes render`. Quadros de teste: `hyperframes snapshot`.
- **yt-dlp** — baixar vídeos. YouTube e outras redes sociais estão bloqueados pela rede deste ambiente; se precisar, peça para o usuário colocar o arquivo em `brutos/`.
- Quadros de teste com FFmpeg: `ffmpeg -ss <segundo> -i video.mp4 -frames:v 1 quadro.jpg`.

## Observação sobre o SKILL.md
O `SKILL.md` (curta animado em 3D) tem regras próprias (inglês, sem legendas, exportação 1440x2560). Elas valem só quando eu pedir esse tipo de curta. No resto, valem as regras deste arquivo.

## Perfil Rota Próspera (@_rotaprospera)
- Antes de cada leva de vídeos, **pesquisar no vidIQ o que está bombando** no nicho de finanças. Cada pesquisa custa 5 créditos, então avise o custo.
- **Nunca repetir o estilo visual do vídeo anterior**: alternar pelo banco de estilos e anotar o estilo usado em `perfis/rota-prospera/ESTRATEGIA.md`.
- Os 7 primeiros vídeos só ajudam, sem vender nada.
- Conteúdo não é só finanças: família e filhos também, **sempre direto na dor** do público (nada genérico).
- Vídeos 06 e 07: no final, mandar clicar no link da bio e pegar o material grátis, e pedir pra compartilhar (sem palavra-chave).
- Voz padrão: **Diego** (vidIQ, voiceId `rpNe0HOx7heUulPiOEaG`). Cada narração custa no mínimo 14 créditos, então não regerar frase solta sem necessidade. Conferir a voz com Whisper "medium" antes de regravar.
- Peças prontas: `estilo-texto/src/rota/kit.tsx` (estilo A), `estilo-texto/src/rota/editorial.tsx` (estilo B), `perfis/rota-prospera/ferramentas/sincronizar.py` (tempo de cada palavra) e `connect-01/mixar_audio.py` (mistura do som).
