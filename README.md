# Āhāra-Viśleṣaṇam

Āhāra-Viśleṣaṇam is a full-stack food recognition and nutrition analysis app. Upload or capture a meal photo, and the app runs a multimodal pipeline to identify the dish, detect ingredients, estimate nutrients, and show dashboard/history views for tracking meals over time.

## Features

- Food image upload and camera capture
- Ingredient detection with bounding boxes
- AI-generated dish description and health insights
- Nutrient breakdown for calories, macros, vitamins, and minerals
- Meal saving and searchable meal history
- Nutrition dashboard with charts and daily summaries
- Responsive React UI with theme support
- Optional YOLOv8 ingredient detection via `best.pt`

## Tech Stack

- Frontend: React 18, TypeScript, Vite, Wouter, TanStack Query
- UI: Tailwind CSS, shadcn/ui, Radix UI, Framer Motion, Recharts
- Backend: Node.js, Express, TypeScript
- Database: PostgreSQL with Drizzle ORM and Neon serverless driver
- AI: Gemini Vision-Language Model plus optional LLM nutrient reasoning with Groq, OpenAI, or Anthropic

## Project Structure

- `client/` - React frontend
- `server/` - Express API, AI pipeline, database access, and static serving
- `shared/` - Shared Drizzle schema and validation types
- `best.pt` - Optional YOLO model file for ingredient detection

## Prerequisites

- Node.js 18+ recommended
- npm
- A PostgreSQL database URL
- At least one AI API key for nutrient reasoning
- Google Gemini API key for image analysis

## Environment Variables

Create a `.env` file in the project root with the values you need:

```env
DATABASE_URL=postgresql://user:password@host:5432/database
GEMINI_API_KEY=your_gemini_api_key
GROQ_API_KEY=your_groq_api_key
OPENAI_API_KEY=your_openai_api_key
ANTHROPIC_API_KEY=your_anthropic_api_key
PORT=5000
```

Notes:

- `DATABASE_URL` is required.
- `GEMINI_API_KEY` is required for the food image analysis step.
- For nutrient estimation, the app uses the first available key in this order: Groq, Anthropic, OpenAI.
- `best.pt` is optional. If it is missing, the app still runs, but YOLO ingredient detection is skipped.

## Getting Started

1. Install dependencies:

```bash
npm install
```

2. Push the database schema:

```bash
npm run db:push
```

3. Run the app in development:

On Windows Command Prompt:

```bat
set NODE_ENV=development&& npx tsx server/index.ts
```

On PowerShell:

```powershell
$env:NODE_ENV="development"; npx tsx server/index.ts
```

On macOS/Linux:

```bash
NODE_ENV=development npx tsx server/index.ts
```

4. Open the app in your browser:

```text
http://localhost:5000
```

## Build for Production

```bash
npm run build
```

Start the production server:

```bash
npm start
```

## Available Scripts

- `npm run dev` - Starts the app in development mode
- `npm run build` - Builds the client and server for production
- `npm start` - Runs the production server from `dist/`
- `npm run check` - Type-checks the project
- `npm run db:push` - Pushes the Drizzle schema to the database

## How It Works

1. A user uploads or captures a food photo.
2. The server sends the image through a 3-step pipeline:
   - YOLOv8 ingredient detection when `best.pt` is available
   - Gemini VLM analysis for dish understanding and ingredient semantics
   - LLM nutrient estimation using Groq, OpenAI, or Anthropic
3. The result is returned as structured JSON and displayed in the UI.
4. Meals can be saved and later viewed in the dashboard and history pages.

## Main Routes

- `/` - Home page
- `/analyze` - Upload and analyze a food image
- `/dashboard` - Nutrition dashboard and charts
- `/history` - Meal history and search

## Deployment Notes

- Build the project before deploying.
- Make sure the production environment has `DATABASE_URL`, `GEMINI_API_KEY`, and one nutrient-provider API key.
- Include `best.pt` only if you want YOLO detection in production.
- Do not commit `.env` or other secrets to GitHub.

## GitHub Upload Checklist

- Confirm `.env` is in `.gitignore`
- Remove any local-only files you do not want public
- Verify the app builds with `npm run build`
- Verify the production server starts with `npm start`

## License

MIT
