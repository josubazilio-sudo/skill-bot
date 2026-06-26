import 'dotenv/config';
import { Bot } from './bot.js';

async function main() {
  const apiKey = process.env.INFERENCE_API_KEY;
  if (!apiKey) {
    console.error('INFERENCE_API_KEY não definida. Crie um arquivo .env baseado no .env.example');
    process.exit(1);
  }

  const bot = new Bot(apiKey);
  await bot.start();
}

main().catch(console.error);
