import type { ApiRequest, ApiResponse } from './types';

export default async function handler(req: ApiRequest, res: ApiResponse) {
  try {
    const { latitude, longitude, start_date, end_date, daily = 'temperature_2m_max,windspeed_10m_max,windgusts_10m_max', timezone = 'auto' } = req.query;

    if (!latitude || !longitude || !start_date || !end_date) {
      return res.status(400).json({ status: 'error', error: 'latitude, longitude, start_date, and end_date are required' });
    }

    const targetUrl = `https://archive-api.open-meteo.com/v1/archive?latitude=${latitude}&longitude=${longitude}&start_date=${encodeURIComponent(
      String(start_date)
    )}&end_date=${encodeURIComponent(String(end_date))}&daily=${daily}&timezone=${encodeURIComponent(
      String(timezone)
    )}`;

    const apiRes = await fetch(targetUrl);
    if (!apiRes.ok) {
      return res.status(apiRes.status).json({ status: 'error', error: `Open-Meteo archive request failed with status ${apiRes.status}` });
    }

    const data = await apiRes.json();
    res.setHeader('Cache-Control', 's-maxage=86400, stale-while-revalidate=604800');
    return res.status(200).json({
      status: 'ok',
      ...data
    });
  } catch (error: any) {
    return res.status(500).json({ status: 'error', error: error.message || 'Internal Server Error' });
  }
}
