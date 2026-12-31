import { ApiRequest, ApiResponse, sendJson } from '../_lib.js';

export default function handler(req: ApiRequest, res: ApiResponse) {
  if (req.method !== 'POST') {
    sendJson(res, 405, { error: 'Method not allowed.' });
    return;
  }

  sendJson(res, 400, {
    error:
      'Set ADMIN_EMAIL and ADMIN_PASSWORD in Vercel Environment Variables and redeploy.',
  });
}
