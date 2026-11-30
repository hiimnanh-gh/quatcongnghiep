# Deployment & Setup Guide (`docs/deployment-guide.md`)

## 1. Environment Variables
Validated at startup by `src/config/envConfig.js` (Zod):
- `VITE_APP_NAME`: Application display name (default: `AgriVent IoT`)
- `VITE_APP_ENV`: `development` | `staging` | `production`
- `VITE_API_BASE_URL`: Backend REST API base URL
- `VITE_WS_URL`: Backend WebSocket URL
- `VITE_USE_MOCK_DATA`: `'true'` (demo mode) or `'false'` (real backend mode)

## 2. Build & Preview Commands
```bash
npm install
npm run lint
npm run test
npm run build
npm run preview
```

## 3. Static Hosting & SPA Fallback
The production output in `dist/` is a static Single-Page Application. Configure your web server (Nginx, Cloudflare Pages, Netlify, Vercel, S3/CloudFront) to rewrite all non-asset routes to `/index.html` (`try_files $uri $uri/ /index.html;`) so deep links (`/barns/BARN-A`, `/settings?section=users`, etc.) work on page refresh.
