import type { ApiRequest, ApiResponse } from './types';

export default async function handler(req: ApiRequest, res: ApiResponse) {
  try {
    const { name, count = '5', language = 'en' } = req.query;

    if (!name || String(name).trim().length < 2) {
      return res.status(200).json({ status: 'ok', results: [] });
    }

    const targetUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(
      String(name).trim()
    )}&count=${count}&language=${language}&format=json`;

    const apiRes = await fetch(targetUrl);
    if (!apiRes.ok) {
      return res.status(apiRes.status).json({ status: 'error', error: `Open-Meteo geocoding failed with status ${apiRes.status}` });
    }

    const data = await apiRes.json();
    res.setHeader('Cache-Control', 's-maxage=86400, stale-while-revalidate=172800');
    return res.status(200).json({
      status: 'ok',
      ...data
    });
  } catch (error: any) {
    return res.status(500).json({ status: 'error', error: error.message || 'Internal Server Error' });
  }
}
