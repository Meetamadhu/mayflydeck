# Mayfly deck

The interactive pitch page for [Mayfly](https://www.linkedin.com/company/mayflyy/), automatic preview environments for GitHub pull requests.

Live at https://mayflydeck.vercel.app

## Run locally

Needs Node.js 20+ (or Bun).

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # production build in dist/
```

## Changing the demo server address

All "Live demo" and "Contact us" links read one value, `VITE_DEMO_URL`.
Set it in `.env` locally (see `.env.example`) and in the Vercel project's environment variables, then redeploy.
If it isn't set, the deck falls back to the address in `src/config.ts`.
