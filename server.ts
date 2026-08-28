import express, { Request, Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Health check
  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({
      status: 'ok',
      service: 'WindScope Meteorological Backend',
      timestamp: new Date().toISOString(),
    });
  });

  /**
   * 1. Current conditions and 7-day forecast
   * Open-Meteo Forecast API:
   * https://api.open-meteo.com/v1/forecast?latitude=1.29&longitude=103.85&current=temperature_2m,precipitation,windspeed_10m,winddirection_10m,windgusts_10m&daily=temperature_2m_max,precipitation_probability_max,windspeed_10m_max,windgusts_10m_max&timezone=Asia/Singapore
   */
  app.get('/api/weather', async (req: Request, res: Response) => {
    try {
      const lat = parseFloat(req.query.latitude as string);
      const lon = parseFloat(req.query.longitude as string);
      const timezone = (req.query.timezone as string) || 'auto';

      if (isNaN(lat) || isNaN(lon)) {
        res.status(400).json({ error: 'Valid latitude and longitude query parameters are required.' });
        return;
      }

      const params = new URLSearchParams({
        latitude: lat.toString(),
        longitude: lon.toString(),
        current: 'temperature_2m,precipitation,windspeed_10m,winddirection_10m,windgusts_10m',
        hourly: 'windspeed_10m,winddirection_10m,temperature_2m,precipitation',
        daily: 'temperature_2m_max,precipitation_probability_max,windspeed_10m_max,windgusts_10m_max',
        timezone: timezone,
        forecast_days: '7',
      });

      const url = `https://api.open-meteo.com/v1/forecast?${params.toString()}`;
      const response = await fetch(url, {
        headers: { 'User-Agent': 'WindScope-App/1.0' },
      });

      if (!response.ok) {
        throw new Error(`Open-Meteo Weather API responded with status ${response.status}`);
      }

      const data = await response.json();
      res.json(data);
    } catch (error: any) {
      console.error('Error fetching weather forecast:', error);
      res.status(502).json({
        error: 'Failed to retrieve forecast data from meteorological service.',
        details: error?.message,
      });
    }
  });

  /**
   * 2. Turn a typed place name into coordinates (needs 2+ characters)
   * Open-Meteo Geocoding API:
   * https://geocoding-api.open-meteo.com/v1/search?name=Singapore&count=1
   */
  app.get('/api/geocode', async (req: Request, res: Response) => {
    try {
      const name = (req.query.name as string || '').trim();
      const count = parseInt(req.query.count as string, 10) || 5;

      if (name.length < 2) {
        res.status(400).json({
          error: 'Search query must be at least 2 characters long.',
          results: [],
        });
        return;
      }

      const params = new URLSearchParams({
        name: name,
        count: Math.min(Math.max(count, 1), 10).toString(),
        language: 'en',
        format: 'json',
      });

      const url = `https://geocoding-api.open-meteo.com/v1/search?${params.toString()}`;
      const response = await fetch(url, {
        headers: { 'User-Agent': 'WindScope-App/1.0' },
      });

      if (!response.ok) {
        throw new Error(`Geocoding API responded with status ${response.status}`);
      }

      const data = await response.json();
      res.json({
        query: name,
        results: data.results || [],
      });
    } catch (error: any) {
      console.error('Error geocoding place name:', error);
      res.status(502).json({
        error: 'Failed to search for location coordinates.',
        details: error?.message,
        results: [],
      });
    }
  });

  /**
   * 3. Air quality, including PM2.5
   * Open-Meteo Air Quality API:
   * https://air-quality-api.open-meteo.com/v1/air-quality?latitude=1.29&longitude=103.85&current=pm2_5
   */
  app.get('/api/air-quality', async (req: Request, res: Response) => {
    try {
      const lat = parseFloat(req.query.latitude as string);
      const lon = parseFloat(req.query.longitude as string);

      if (isNaN(lat) || isNaN(lon)) {
        res.status(400).json({ error: 'Valid latitude and longitude query parameters are required.' });
        return;
      }

      const params = new URLSearchParams({
        latitude: lat.toString(),
        longitude: lon.toString(),
        current: 'pm2_5,pm10,european_aqi,us_aqi',
      });

      const url = `https://air-quality-api.open-meteo.com/v1/air-quality?${params.toString()}`;
      const response = await fetch(url, {
        headers: { 'User-Agent': 'WindScope-App/1.0' },
      });

      if (!response.ok) {
        throw new Error(`Air Quality API responded with status ${response.status}`);
      }

      const data = await response.json();
      res.json(data);
    } catch (error: any) {
      console.error('Error fetching air quality:', error);
      res.status(502).json({
        error: 'Failed to retrieve air quality data.',
        details: error?.message,
      });
    }
  });

  /**
   * 4. Historical weather for a date range
   * Open-Meteo Historical Archive API:
   * https://archive-api.open-meteo.com/v1/archive?latitude=1.29&longitude=103.85&start_date=2026-07-01&end_date=2026-07-03&daily=temperature_2m_max
   */
  app.get('/api/historical', async (req: Request, res: Response) => {
    try {
      const lat = parseFloat(req.query.latitude as string);
      const lon = parseFloat(req.query.longitude as string);
      const startDate = req.query.start_date as string;
      const endDate = req.query.end_date as string;

      if (isNaN(lat) || isNaN(lon) || !startDate || !endDate) {
        res.status(400).json({
          error: 'Latitude, longitude, start_date (YYYY-MM-DD), and end_date (YYYY-MM-DD) parameters are required.',
        });
        return;
      }

      const params = new URLSearchParams({
        latitude: lat.toString(),
        longitude: lon.toString(),
        start_date: startDate,
        end_date: endDate,
        daily: 'temperature_2m_max,windspeed_10m_max,windgusts_10m_max',
        timezone: 'auto',
      });

      const url = `https://archive-api.open-meteo.com/v1/archive?${params.toString()}`;
      const response = await fetch(url, {
        headers: { 'User-Agent': 'WindScope-App/1.0' },
      });

      if (!response.ok) {
        throw new Error(`Archive API responded with status ${response.status}`);
      }

      const data = await response.json();
      res.json(data);
    } catch (error: any) {
      console.error('Error fetching historical archive weather:', error);
      res.status(502).json({
        error: 'Failed to retrieve historical archive data.',
        details: error?.message,
      });
    }
  });

  // Vite middleware for development vs static build in production
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`WindScope Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
