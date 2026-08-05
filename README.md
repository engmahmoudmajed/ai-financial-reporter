# AI Financial Reporter

A React + TypeScript + Vite app that generates stock market summaries using OpenRouter for AI analysis and Polygon for historical pricing data.

## Features

- Add one or more stock tickers
- Fetch recent daily stock data from Polygon
- Generate a clear AI financial report with trend, volatility, and investment insights
- Render reports in readable sections and bullet points
- Keep API keys local with `.env`

## Quick Start

### Install dependencies

```bash
npm install
```

### Create local env file

Copy the example and add your real keys:

```bash
cp .env.example .env
```

Then edit `.env`:

```env
VITE_AI_API_KEY=your_openrouter_api_key_here
VITE_POLYGON_API_KEY=your_polygon_api_key_here
```

### Run the app

```bash
npm run dev
```

Open `http://localhost:5173` in your browser.

## Available Scripts

- `npm run dev` — start the Vite development server
- `npm run build` — build the production app
- `npm run preview` — preview the built app locally
- `npm run lint` — run ESLint across the project

## Project Structure

- `src/App.tsx` — main React application and API integration
- `src/index.css` — application styles and report layout
- `utils/dates.ts` — date range helper for Polygon
- `.env.example` — environment variable template

## Environment Variables

This project uses environment variables via Vite:

- `VITE_AI_API_KEY` — OpenRouter API key
- `VITE_POLYGON_API_KEY` — Polygon API key

> `.env` is ignored by git. Only `.env.example` is committed.

## Notes

- Keep API keys out of source control.
- The app reads `import.meta.env` values at build time.

## License

Provided as-is.
