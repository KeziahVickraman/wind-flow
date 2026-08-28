import type { ApiRequest, ApiResponse } from './types';

export default async function handler(req: ApiRequest, res: ApiResponse) {
  try {
    const { latitude, longitude, timezone = 'auto', current, daily, hourly, forecast_days = '7' } = req.query;

    if (!latitude || !longitude) {
      return res.status(400).json({ status: 'error', error: 'Latitude and Longitude query parameters are required' });
    }

    const currentParams = current || 'temperature_2m,precipitation,windspeed_10m,winddirection_10m,windgusts_10m';
    const dailyParams = daily || 'temperature_2m_max,precipitation_probability_max,windspeed_10m_max,windgusts_10m_max';
    const hourlyParams = hourly || 'windspeed_10m,winddirection_10m,temperature_2m,precipitation';

    const targetUrl = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=${currentParams}&daily=${dailyParams}&hourly=${hourlyParams}&timezone=${encodeURIComponent(
      String(timezone)
    )}&forecast_days=${forecast_days}`;

    const apiRes = await fetch(targetUrl);
    if (!apiRes.ok) {
      return res.status(apiRes.status).json({ status: 'error', error: `Open-Meteo forecast failed with status ${apiRes.status}` });
    }

    const data = await apiRes.json();
    res.setHeader('Cache-Control', 's-maxage=300, stale-while-revalidate=600');
    return res.status(200).json({
      status: 'ok',
      ...data
    });
  } catch (error: any) {
    return res.status(500).json({ status: 'error', error: error.message || 'Internal Server Error' });
  }
}
