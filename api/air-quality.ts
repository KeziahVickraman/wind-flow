import type { ApiRequest, ApiResponse } from './types';

export default async function handler(req: ApiRequest, res: ApiResponse) {
  try {
    const { latitude, longitude, current = 'pm2_5,pm10,european_aqi,us_aqi' } = req.query;

    if (!latitude || !longitude) {
      return res.status(400).json({ status: 'error', error: 'Latitude and Longitude query parameters are required' });
    }

    const targetUrl = `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${latitude}&longitude=${longitude}&current=${current}`;

    const apiRes = await fetch(targetUrl);
    if (!apiRes.ok) {
      return res.status(apiRes.status).json({ status: 'error', error: `Open-Meteo Air Quality failed with status ${apiRes.status}` });
    }

    const data = await apiRes.json();
    res.setHeader('Cache-Control', 's-maxage=600, stale-while-revalidate=1200');
    return res.status(200).json({
      status: 'ok',
      ...data
    });
  } catch (error: any) {
    return res.status(500).json({ status: 'error', error: error.message || 'Internal Server Error' });
  }
}
