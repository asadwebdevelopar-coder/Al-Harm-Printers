import {
  ApiRequest,
  ApiResponse,
  getStorageMode,
  kvGetContent,
  kvGetPublicReviews,
  sendJson,
} from './_lib.js';

export default async function handler(req: ApiRequest, res: ApiResponse) {
  if (req.method !== 'GET') {
    sendJson(res, 405, { error: 'Method not allowed.' });
    return;
  }

  const storage = getStorageMode();
  try {
    const [content, publicReviews] = await Promise.all([
      kvGetContent(),
      kvGetPublicReviews(),
    ]);
    sendJson(res, 200, { content, publicReviews, storage });
  } catch {
    sendJson(res, 200, { content: null, publicReviews: [], storage });
  }
}
