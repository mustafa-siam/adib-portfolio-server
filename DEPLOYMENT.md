# Deploying the server to Vercel

This project is configured to run as a single Vercel Function using
`api/index.js` plus `vercel.json`. The TypeScript source is compiled to `dist/`
during the Vercel build (`pnpm run build`).

## 1. Push the server to a Git repository

Vercel deploys from Git or the Vercel CLI. The server must be the project root
(`adib-portfolio-server`), or set **Root Directory** to `adib-portfolio-server`
when importing the repository.

## 2. Import the project in Vercel

- Framework Preset: **Other** (already forced with `"framework": null`)
- Build Command: `pnpm run build` (from `vercel.json`)
- Output Directory: `public` (from `vercel.json`; the folder must NOT be empty)
- Install Command: leave default (Vercel detects pnpm from `pnpm-lock.yaml`)
- Node.js version: use the version selected in Vercel Project Settings (no `engines` override)

## 3. Add environment variables

In **Project Settings → Environment Variables**, add every key from
`.env.example` with production values (Production + Preview as needed):

| Variable                | Notes                                                |
| ----------------------- | ---------------------------------------------------- |
| `MONGO_URI`             | MongoDB Atlas connection string (not localhost)      |
| `CLIENT_URI`            | Deployed frontend URL                                |
| `SERVER_URI`            | Deployed backend URL (`https://your-api.vercel.app`) |
| `CORS_ORIGINS`          | Comma-separated frontend origins                     |
| `CLERK_WEBHOOK_SECRET`  | Clerk webhook signing secret                         |
| `CLERK_SECRET_KEY`      | Clerk secret key                                     |
| `CLERK_PUBLISHABLE_KEY` | Clerk publishable key                                |
| `CLOUDINARY_API_KEY`    | Cloudinary key                                       |
| `CLOUDINARY_API_SECRET` | Cloudinary secret                                    |
| `CLOUDINARY_CLOUD_NAME` | Cloudinary cloud name                                |

`PORT` is optional on Vercel; the platform handles it. Do not commit `.env`.

## 4. Allowed MongoDB IPs

If you use MongoDB Atlas, allow Vercel egress. The simplest setup is
`0.0.0.0/0` in **Atlas → Network Access** (or use Atlas private endpoints for
stricter setups).

## 5. Verify the deployment

- `GET https://your-api.vercel.app/health` → `{ "status": "ok" }`
- `GET https://your-api.vercel.app/api/v1/projects` → project list
- Update the frontend's `NEXT_PUBLIC_API_URL` to
  `https://your-api.vercel.app/api/v1` and redeploy the client.

## Why `public/` exists

Vercel's build step always requires a **non-empty Output Directory** (default
`public`). This backend is served entirely by the Express function
(`api/index.js` → `dist/`), so `public/` only holds static files that should be
served from the CDN (`robots.txt`). Do not set the Output Directory to `dist`,
otherwise Vercel serves your compiled server code as a static website.

## Notes and limits

- Vercel Functions have a **4.5 MB request body limit**. The current upload
  middleware accepts up to 10 MB, so large poster/video uploads can be rejected
  by the platform before reaching Express. Upload directly to Cloudinary for
  larger files.
- The database connection is cached across warm invocations
  (`src/config/db.ts`), and every `/api/v1` request waits for it before running.
- Clerk webhook signatures are verified against the raw request body.
- Email templates are bundled with the function via `includeFiles` in
  `vercel.json`.
