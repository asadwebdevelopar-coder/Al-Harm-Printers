import {
  ApiRequest,
  ApiResponse,
  checkRateLimit,
  getEnvAuth,
  getStorageMode,
  normalizeEmail,
  readJsonBody,
  sendJson,
  signSessionToken,
  timingSafeStringEqual,
} from '../_lib.js';

export default async function handler(req: ApiRequest, res: ApiResponse) {
  if (req.method !== 'POST') {
    sendJson(res, 405, { error: 'Method not allowed.' });
    return;
  }

  if (!checkRateLimit(req)) {
    sendJson(res, 429, {
      error: 'Too many login attempts. Please wait a few minutes.',
    });
    return;
  }

  const envAuth = getEnvAuth();
  if (!envAuth) {
    sendJson(res, 503, {
      error:
        'Admin login is not configured on Vercel yet. Please add ADMIN_EMAIL and ADMIN_PASSWORD in Vercel Project Settings → Environment Variables and redeploy.',
    });
    return;
  }

  let body: Record<string, unknown>;
  try {
    body = await readJsonBody(req, 64 * 1024);
  } catch {
    sendJson(res, 400, { error: 'Invalid login request.' });
    return;
  }

  const email = normalizeEmail(body.email);
  const password = typeof body.password === 'string' ? body.password : '';

  if (!email || !password) {
    sendJson(res, 400, { error: 'Email and password are required.' });
    return;
  }

  const emailOk = timingSafeStringEqual(email, envAuth.email);
  const passOk = timingSafeStringEqual(password, envAuth.password);
  if (!emailOk || !passOk) {
    sendJson(res, 401, { error: 'Invalid email or password.' });
    return;
  }

  const token = signSessionToken(envAuth.email);
  sendJson(res, 200, {
    token,
    email: envAuth.email,
    storage: getStorageMode(),
  });
}
