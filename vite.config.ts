import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import { defineConfig, Plugin } from 'vite';

function localApiPlugin(): Plugin {
  return {
    name: 'local-api-endpoints',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        if (!req.url?.startsWith('/api')) return next();

        const url = new URL(req.url, `http://${req.headers.host || 'localhost:3000'}`);
        const pathname = url.pathname;

        try {
          if (pathname === '/api' || pathname === '/api/') {
            res.setHeader('Content-Type', 'application/json');
            return res.end(
              JSON.stringify({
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
              })
            );
          }

          if (pathname === '/api/health') {
            res.setHeader('Content-Type', 'application/json');
            return res.end(
              JSON.stringify({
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
              })
            );
          }

          if (pathname === '/api/forecast') {
            const lat = url.searchParams.get('latitude') || '1.29';
            const lon = url.searchParams.get('longitude') || '103.85';
            const tz = url.searchParams.get('timezone') || 'auto';
            const target = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,precipitation,windspeed_10m,winddirection_10m,windgusts_10m&daily=temperature_2m_max,precipitation_probability_max,windspeed_10m_max,windgusts_10m_max&hourly=windspeed_10m,winddirection_10m,temperature_2m,precipitation&timezone=${encodeURIComponent(tz)}&forecast_days=7`;
            const r = await fetch(target);
            const data = await r.json();
            res.setHeader('Content-Type', 'application/json');
            return res.end(JSON.stringify({ status: 'ok', ...data }));
          }

          if (pathname === '/api/geocode') {
            const name = url.searchParams.get('name') || '';
            const count = url.searchParams.get('count') || '5';
            if (name.trim().length < 2) {
              res.setHeader('Content-Type', 'application/json');
              return res.end(JSON.stringify({ status: 'ok', results: [] }));
            }
            const target = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(name.trim())}&count=${count}&language=en&format=json`;
            const r = await fetch(target);
            const data = await r.json();
            res.setHeader('Content-Type', 'application/json');
            return res.end(JSON.stringify({ status: 'ok', ...data }));
          }

          if (pathname === '/api/air-quality') {
            const lat = url.searchParams.get('latitude') || '1.29';
            const lon = url.searchParams.get('longitude') || '103.85';
            const target = `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${lat}&longitude=${lon}&current=pm2_5,pm10,european_aqi,us_aqi`;
            const r = await fetch(target);
            const data = await r.json();
            res.setHeader('Content-Type', 'application/json');
            return res.end(JSON.stringify({ status: 'ok', ...data }));
          }

          if (pathname === '/api/archive') {
            const lat = url.searchParams.get('latitude') || '1.29';
            const lon = url.searchParams.get('longitude') || '103.85';
            const start = url.searchParams.get('start_date') || '';
            const end = url.searchParams.get('end_date') || '';
            const target = `https://archive-api.open-meteo.com/v1/archive?latitude=${lat}&longitude=${lon}&start_date=${encodeURIComponent(start)}&end_date=${encodeURIComponent(end)}&daily=temperature_2m_max,windspeed_10m_max,windgusts_10m_max&timezone=auto`;
            const r = await fetch(target);
            const data = await r.json();
            res.setHeader('Content-Type', 'application/json');
            return res.end(JSON.stringify({ status: 'ok', ...data }));
          }

          next();
        } catch (err: any) {
          res.statusCode = 500;
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify({ status: 'error', error: err.message || 'API Proxy Error' }));
        }
      });
    },
  };
}

export default defineConfig(() => {
  return {
    plugins: [react(), tailwindcss(), localApiPlugin()],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      hmr: process.env.DISABLE_HMR !== 'true',
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
