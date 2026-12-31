import {
  ApiRequest,
  ApiResponse,
  getStorageMode,
  kvGetContent,
  sendJson,
} from './_lib.js';

export default async function handler(req: ApiRequest, res: ApiResponse) {
  if (req.method !== 'GET') {
    sendJson(res, 405, { error: 'Method not allowed.' });
    return;
  }

  const storage = getStorageMode();
  try {
    const content = await kvGetContent();
    sendJson(res, 200, { content, storage });
  } catch {
    sendJson(res, 200, { content: null, storage });
  }
}
