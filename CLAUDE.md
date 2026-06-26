# skill-bot

Bot que chama skills de IA via inference.sh

## Comandos

```bash
npm start chat "mensagem"    # Conversar com Claude
npm start image "prompt"     # Gerar imagem (FLUX)
npm start search "consulta"  # Pesquisar na web (Tavily)
npm start tts "texto"        # Texto para áudio (ElevenLabs)
npm start run app input      # Executar qualquer app
```

## Setup

1. Copiar `.env.example` para `.env` e colocar a `INFERENCE_API_KEY`
2. `npm install`
3. `npm start chat "Ola"`
