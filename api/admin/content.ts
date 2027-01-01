import {
  ApiRequest,
  ApiResponse,
  getStorageMode,
  kvClearPublicReviews,
  kvSetContent,
  readJsonBody,
  requireAdminSession,
  sanitizeContent,
  sendJson,
} from '../_lib.js';

export default async function handler(req: ApiRequest, res: ApiResponse) {
  if (req.method !== 'PUT') {
    sendJson(res, 405, { error: 'Method not allowed.' });
    return;
  }

  const session = requireAdminSession(req, res);
  if (!session) return;

  let body: Record<string, unknown>;
  try {
    body = await readJsonBody(req, 4 * 1024 * 1024);
  } catch {
    sendJson(res, 413, { error: 'Content payload is too large.' });
    return;
  }

  const sanitized = sanitizeContent(body.content);
  if (!sanitized) {
    sendJson(res, 400, { error: 'Invalid content payload.' });
    return;
  }

  const storage = getStorageMode();
  if (storage === 'kv') {
    try {
      await kvSetContent(sanitized);
      await kvClearPublicReviews();
      sendJson(res, 200, { content: sanitized, storage: 'kv' });
    } catch {
      sendJson(res, 500, { error: 'Failed to save site content.' });
    }
    return;
  }

  sendJson(res, 200, {
    content: sanitized,
    storage: 'ephemeral',
    warning:
      'Connect Vercel KV / Upstash Redis env vars to save changes permanently for all visitors.',
  });
}
