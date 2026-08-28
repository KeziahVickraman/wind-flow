import type { ApiRequest, ApiResponse } from './types';

export default async function handler(req: ApiRequest, res: ApiResponse) {
  res.setHeader('Content-Type', 'application/json');
  return res.status(200).json({
    status: 'ok',
    service: 'Open-Meteo Weather API Proxy',
    version: '1.0.0',
    timestamp: new Date().toISOString(),
    endpoints: {
      health: '/api/health',
      forecast: '/api/forecast?latitude={lat}&longitude={lon}',
      geocode: '/api/geocode?name={query}',
      airQuality: '/api/air-quality?latitude={lat}&longitude={lon}',
      archive: '/api/archive?latitude={lat}&longitude={lon}&start_date={YYYY-MM-DD}&end_date={YYYY-MM-DD}'
    }
  });
}
