import {
  ApiRequest,
  ApiResponse,
  getStorageMode,
  requireAdminSession,
  sendJson,
} from '../_lib.js';

export default function handler(req: ApiRequest, res: ApiResponse) {
  if (req.method !== 'GET') {
    sendJson(res, 405, { error: 'Method not allowed.' });
    return;
  }

  const session = requireAdminSession(req, res);
  if (!session) return;

  sendJson(res, 200, { email: session.email, storage: getStorageMode() });
}
