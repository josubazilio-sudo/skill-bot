import { execSync } from 'child_process';

export class Bot {
  constructor(apiKey) {
    this.apiKey = apiKey;
    this.apiBase = 'https://api.inference.sh';
  }

  async start() {
    const args = process.argv.slice(2);
    const command = args[0] || 'help';

    switch (command) {
      case 'chat':
        await this.chat(args.slice(1).join(' ') || 'Ola!');
        break;
      case 'image':
        await this.image(args.slice(1).join(' '));
        break;
      case 'search':
        await this.search(args.slice(1).join(' '));
        break;
      case 'tts':
        await this.tts(args.slice(1).join(' '));
        break;
      case 'run':
        await this.runApp(args[1], args.slice(2).join(' '));
        break;
      case 'help':
      default:
        this.help();
    }
  }

  async chat(message) {
    console.log(`\nEnviando: "${message}"\n`);
    const result = await this._call('infsh/claude-sonnet-4@latest', { prompt: message });
    console.log(result.output?.result || JSON.stringify(result.output));
  }

  async image(prompt) {
    console.log(`\nGerando imagem: "${prompt}"\n`);
    const result = await this._call('infsh/flux-schnell@latest', { prompt });
    console.log('Imagem gerada:', result.output?.image || result.output);
  }

  async search(query) {
    console.log(`\nPesquisando: "${query}"\n`);
    const result = await this._call('infsh/tavily-search@latest', { query });
    console.log(result.output?.result || JSON.stringify(result.output));
  }

  async tts(text) {
    console.log(`\nGerando audio: "${text}"\n`);
    const result = await this._call('infsh/elevenlabs-tts@latest', { text });
    console.log('Audio gerado:', result.output?.audio || result.output);
  }

  async runApp(app, input) {
    let parsed;
    try { parsed = JSON.parse(input) } catch { parsed = { prompt: input } }
    console.log(`\nExecutando ${app}...\n`);
    const result = await this._call(app, parsed);
    console.log(JSON.stringify(result.output, null, 2));
  }

  async _call(app, input) {
    const resp = await fetch(`${this.apiBase}/v1/tasks`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${this.apiKey}`,
      },
      body: JSON.stringify({ app, input }),
    });
    if (!resp.ok) {
      const err = await resp.text();
      throw new Error(`API error ${resp.status}: ${err}`);
    }
    const task = await resp.json();
    return this._poll(task.id);
  }

  async _poll(taskId) {
    while (true) {
      const resp = await fetch(`${this.apiBase}/v1/tasks/${taskId}`, {
        headers: { 'Authorization': `Bearer ${this.apiKey}` },
      });
      const task = await resp.json();
      if (task.status === 'completed' || task.status === 'succeeded') return task;
      if (task.status === 'failed' || task.status === 'error') throw new Error(`Task failed: ${task.error}`);
      await new Promise(r => setTimeout(r, 2000));
    }
  }

  help() {
    console.log(`
Skill-Bot - IA via inference.sh

USO:
  node src/index.js <comando> [argumentos]

COMANDOS:
  chat <mensagem>    - Conversar com Claude
  image <prompt>     - Gerar imagem (FLUX)
  search <consulta>  - Pesquisar na web (Tavily)
  tts <texto>        - Texto para audio (ElevenLabs)
  run <app> <input>  - Executar qualquer app (input em JSON ou texto)
  help               - Mostrar esta ajuda

EXEMPLOS:
  node src/index.js chat "Ola, tudo bem?"
  node src/index.js image "gato astronauta no espaco"
  node src/index.js search "preco do bitcoin hoje"
  node src/index.js run infsh/flux-schnell@latest '{"prompt":"paisagem"}'
`);
  }
}
