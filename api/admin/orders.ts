import {
  ApiRequest,
  ApiResponse,
  VALID_ORDER_STATUSES,
  getStorageMode,
  kvGetOrders,
  kvSetOrders,
  readJsonBody,
  requireAdminSession,
  sendJson,
} from '../_lib.js';

export default async function handler(req: ApiRequest, res: ApiResponse) {
  const session = requireAdminSession(req, res);
  if (!session) return;

  const storage = getStorageMode();

  if (req.method === 'GET') {
    try {
      const orders = storage === 'kv' ? await kvGetOrders() : [];
      sendJson(res, 200, { orders, storage });
    } catch {
      sendJson(res, 500, { error: 'Could not load orders.' });
    }
    return;
  }

  if (req.method === 'PATCH') {
    let body: Record<string, unknown>;
    try {
      body = await readJsonBody(req, 32 * 1024);
    } catch {
      sendJson(res, 400, { error: 'Invalid request body.' });
      return;
    }
    const id = typeof body.id === 'string' ? body.id.trim().slice(0, 80) : '';
    const status =
      typeof body.status === 'string' ? body.status.trim().slice(0, 40) : '';
    if (!id || !VALID_ORDER_STATUSES.has(status)) {
      sendJson(res, 400, { error: 'Invalid order id or status.' });
      return;
    }

    if (storage !== 'kv') {
      sendJson(res, 200, { orders: [], storage, updated: { id, status } });
      return;
    }

    try {
      const existing = await kvGetOrders();
      let found = false;
      const updated = existing.map((o) => {
        if (o.id === id) {
          found = true;
          return { ...o, status };
        }
        return o;
      });
      if (!found) {
        sendJson(res, 404, { error: 'Order not found.' });
        return;
      }
      await kvSetOrders(updated);
      sendJson(res, 200, { orders: updated, storage: 'kv' });
    } catch {
      sendJson(res, 500, { error: 'Failed to update order status.' });
    }
    return;
  }

  if (req.method === 'DELETE') {
    let id = '';
    const qId = req.query?.id;
    if (typeof qId === 'string') {
      id = qId.trim().slice(0, 80);
    } else if (req.url && req.url.includes('?')) {
      try {
        const u = new URL(req.url, 'http://localhost');
        id = (u.searchParams.get('id') || '').trim().slice(0, 80);
      } catch {
        id = '';
      }
    }
    if (!id) {
      try {
        const body = await readJsonBody(req, 16 * 1024);
        if (typeof body.id === 'string') id = body.id.trim().slice(0, 80);
      } catch {
        // ignore
      }
    }
    if (!id) {
      sendJson(res, 400, { error: 'Order id is required.' });
      return;
    }

    if (storage !== 'kv') {
      sendJson(res, 200, { orders: [], storage, deletedId: id });
      return;
    }

    try {
      const existing = await kvGetOrders();
      const filtered = existing.filter((o) => o.id !== id);
      await kvSetOrders(filtered);
      sendJson(res, 200, { orders: filtered, storage: 'kv' });
    } catch {
      sendJson(res, 500, { error: 'Failed to delete order.' });
    }
    return;
  }

  sendJson(res, 405, { error: 'Method not allowed.' });
}
