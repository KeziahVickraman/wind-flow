import type { ApiRequest, ApiResponse } from './types';

export default async function handler(req: ApiRequest, res: ApiResponse) {
  res.setHeader('Content-Type', 'application/json');
  return res.status(200).json({
    status: 'ok',
    message: 'Weather and WindScope API is healthy and operational',
    timestamp: new Date().toISOString(),
    endpoints: {
      health: '/api/health',
      forecast: '/api/forecast?latitude=1.29&longitude=103.85',
      geocode: '/api/geocode?name=Singapore',
      airQuality: '/api/air-quality?latitude=1.29&longitude=103.85',
      archive: '/api/archive?latitude=1.29&longitude=103.85&start_date=2024-07-01&end_date=2024-07-03'
    }
  });
}
