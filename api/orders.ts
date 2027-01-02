import {
  ApiRequest,
  ApiResponse,
  buildOrderRecord,
  checkOrderRateLimit,
  getStorageMode,
  kvGetOrders,
  kvSetOrders,
  readJsonBody,
  sendJson,
} from './_lib.js';

export default async function handler(req: ApiRequest, res: ApiResponse) {
  if (req.method !== 'POST') {
    sendJson(res, 405, { error: 'Method not allowed.' });
    return;
  }

  if (!checkOrderRateLimit(req)) {
    sendJson(res, 429, {
      error: 'Too many orders submitted recently. Please try again later.',
    });
    return;
  }

  let body: Record<string, unknown>;
  try {
    body = await readJsonBody(req, 64 * 1024);
  } catch {
    sendJson(res, 400, { error: 'Invalid order request.' });
    return;
  }

  const built = buildOrderRecord(body);
  if ('error' in built && typeof built.error === 'string') {
    sendJson(res, 400, { error: built.error });
    return;
  }

  const storage = getStorageMode();
  if (storage === 'kv') {
    try {
      const existing = await kvGetOrders();
      await kvSetOrders([built, ...existing]);
      sendJson(res, 201, { order: built, storage: 'kv' });
    } catch {
      sendJson(res, 500, { error: 'Failed to place your order.' });
    }
    return;
  }

  sendJson(res, 201, { order: built, storage: 'ephemeral' });
}
