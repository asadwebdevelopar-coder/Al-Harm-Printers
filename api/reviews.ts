import {
  ApiRequest,
  ApiResponse,
  buildPublicReview,
  checkReviewRateLimit,
  getStorageMode,
  kvGetContent,
  kvGetPublicReviews,
  kvSetContent,
  kvSetPublicReviews,
  readJsonBody,
  sendJson,
} from './_lib.js';

export default async function handler(req: ApiRequest, res: ApiResponse) {
  if (req.method !== 'POST') {
    sendJson(res, 405, { error: 'Method not allowed.' });
    return;
  }

  if (!checkReviewRateLimit(req)) {
    sendJson(res, 429, {
      error: 'Too many reviews submitted recently. Please try again later.',
    });
    return;
  }

  let body: Record<string, unknown>;
  try {
    body = await readJsonBody(req, 32 * 1024);
  } catch {
    sendJson(res, 400, { error: 'Invalid review request.' });
    return;
  }

  const built = buildPublicReview(body.name, body.text, body.rating);
  if ('error' in built && typeof built.error === 'string') {
    sendJson(res, 400, { error: built.error });
    return;
  }

  const storage = getStorageMode();
  if (storage === 'kv') {
    try {
      const existing = await kvGetContent();
      if (existing && typeof existing === 'object' && !Array.isArray(existing)) {
        const obj = existing as Record<string, unknown>;
        const prevReviews = Array.isArray(obj.reviews)
          ? (obj.reviews as Record<string, unknown>[])
          : [];
        const updated = {
          ...obj,
          reviews: [built, ...prevReviews].slice(0, 200),
        };
        await kvSetContent(updated);
        sendJson(res, 201, { review: built, storage: 'kv' });
        return;
      }

      const pending = await kvGetPublicReviews();
      await kvSetPublicReviews([built, ...pending]);
      sendJson(res, 201, { review: built, storage: 'kv' });
    } catch {
      sendJson(res, 500, { error: 'Failed to save your review.' });
    }
    return;
  }

  sendJson(res, 201, { review: built, storage: 'ephemeral' });
}
