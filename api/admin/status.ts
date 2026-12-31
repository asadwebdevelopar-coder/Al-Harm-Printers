import {
  ApiRequest,
  ApiResponse,
  getEnvAuth,
  getEnvDiagnostics,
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
    const diag = getEnvDiagnostics();
    sendJson(res, 200, {
      configured: false,
      mode: 'unconfigured',
      storage,
      hasEmail: diag.hasEmail,
      hasPassword: diag.hasPassword,
    });
    return;
  }
  sendJson(res, 200, {
    configured: true,
    mode: 'env',
    storage,
    hasEmail: true,
    hasPassword: true,
  });
}
