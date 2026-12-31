import {
  ApiRequest,
  ApiResponse,
  getEnvAuth,
  getStorageMode,
  sendJson,
} from '../_lib.js';

export default function handler(req: ApiRequest, res: ApiResponse) {
  if (req.method !== 'GET') {
    sendJson(res, 405, { error: 'Method not allowed.' });
    return;
  }

  const envAuth = getEnvAuth();
  const storage = getStorageMode();
  if (!envAuth) {
    sendJson(res, 200, { configured: false, mode: 'unconfigured', storage });
    return;
  }
  sendJson(res, 200, { configured: true, mode: 'env', storage });
}
