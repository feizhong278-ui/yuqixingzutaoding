import { generateLetterWithProvider, validatePayload } from '../server/letterCore.mjs';

/**
 * Vercel Serverless Function.
 * Configure DEEPSEEK_API_KEY, DEEPSEEK_MODEL and (optionally) DEEPSEEK_BASE_URL
 * as server-side environment variables in the Vercel project.
 */
export const config = {
  api: {
    bodyParser: {
      sizeLimit: '200kb',
    },
  },
};

export default async function handler(request, response) {
  if (request.method !== 'POST') {
    response.setHeader('Allow', 'POST');
    response.status(405).json({ error: 'Method not allowed' });
    return;
  }

  try {
    const body = typeof request.body === 'string' ? JSON.parse(request.body) : request.body;
    const input = validatePayload(body);
    const result = await generateLetterWithProvider(input, process.env);
    response.setHeader('Cache-Control', 'no-store');
    response.status(200).json({ ...result, mode: 'remote' });
  } catch (error) {
    const statusCode = Number(error?.statusCode) || 400;
    response.status(statusCode).json({ error: error instanceof Error ? error.message : '请求失败' });
  }
}
