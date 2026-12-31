import {
  ALLOWED_IMAGE_TYPES,
  ApiRequest,
  ApiResponse,
  MAX_UPLOAD_BYTES,
  matchesMagicBytes,
  readJsonBody,
  requireAdminSession,
  sendJson,
} from '../_lib.js';

export default async function handler(req: ApiRequest, res: ApiResponse) {
  if (req.method !== 'POST') {
    sendJson(res, 405, { error: 'Method not allowed.' });
    return;
  }

  const session = requireAdminSession(req, res);
  if (!session) return;

  let body: Record<string, unknown>;
  try {
    body = await readJsonBody(req, 3 * 1024 * 1024);
  } catch {
    sendJson(res, 413, {
      error:
        'On Vercel, please upload images smaller than 1.5 MB or paste an image URL.',
    });
    return;
  }

  const rawDataUrl = typeof body.dataUrl === 'string' ? body.dataUrl : '';
  const match =
    /^data:(image\/(?:png|jpeg|webp|gif));base64,([A-Za-z0-9+/=]+)$/.exec(
      rawDataUrl
    );
  if (!match) {
    sendJson(res, 400, {
      error: 'Only PNG, JPG, WEBP, and GIF images are supported.',
    });
    return;
  }

  const mime = match[1];
  if (!ALLOWED_IMAGE_TYPES.has(mime)) {
    sendJson(res, 400, { error: 'Unsupported image format.' });
    return;
  }

  const buf = Buffer.from(match[2], 'base64');
  if (buf.length === 0 || buf.length > MAX_UPLOAD_BYTES) {
    sendJson(res, 400, {
      error:
        'On Vercel, please upload images smaller than 1.5 MB or paste an image URL.',
    });
    return;
  }

  if (!matchesMagicBytes(buf, mime)) {
    sendJson(res, 400, {
      error: 'Uploaded file does not match image format.',
    });
    return;
  }

  sendJson(res, 201, {
    url: `data:${mime};base64,${buf.toString('base64')}`,
  });
}
