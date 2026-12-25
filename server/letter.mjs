import { createServer } from 'node:http';
import { existsSync } from 'node:fs';
import { generateLetterWithProvider, validatePayload } from './letterCore.mjs';

for (const file of ['.env.local', '.env']) {
  if (existsSync(file) && typeof process.loadEnvFile === 'function') {
    try {
      process.loadEnvFile(file);
    } catch {
      // Ignore an unreadable env file; deployment environments may provide real env vars.
    }
  }
}

const PORT = Number(process.env.API_PORT || 8787);

async function readJson(request) {
  let size = 0;
  const chunks = [];
  for await (const chunk of request) {
    size += chunk.length;
    if (size > 250_000) throw new Error('请求内容过大。');
    chunks.push(chunk);
  }
  return JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}');
}

const server = createServer(async (request, response) => {
  const headers = { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' };
  if (process.env.LETTER_API_ALLOW_ORIGIN) {
    headers['Access-Control-Allow-Origin'] = process.env.LETTER_API_ALLOW_ORIGIN;
    headers['Access-Control-Allow-Headers'] = 'Content-Type';
    headers['Access-Control-Allow-Methods'] = 'POST, OPTIONS';
  }

  if (request.method === 'OPTIONS') {
    response.writeHead(204, headers);
    response.end();
    return;
  }

  if (request.method !== 'POST' || request.url !== '/api/letter') {
    response.writeHead(404, headers);
    response.end(JSON.stringify({ error: 'Not found' }));
    return;
  }

  try {
    const body = await readJson(request);
    const input = validatePayload(body);
    const result = await generateLetterWithProvider(input, process.env);
    response.writeHead(200, headers);
    response.end(JSON.stringify({ ...result, mode: 'remote' }));
  } catch (error) {
    const statusCode = Number(error?.statusCode) || (error instanceof SyntaxError ? 400 : 400);
    response.writeHead(statusCode, headers);
    response.end(JSON.stringify({ error: error instanceof Error ? error.message : '请求失败' }));
  }
});

server.listen(PORT, '127.0.0.1', () => {
  console.log(`良渚灵韵 AI 信笺服务运行于 http://127.0.0.1:${PORT}/api/letter`);
});
