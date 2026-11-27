# Market Opportunity Analyzer

An AI-assisted research workspace for turning market signals into structured opportunity reports.

[![Next.js](https://img.shields.io/badge/Next.js-16-black?logo=next.js)](https://nextjs.org/) [![React](https://img.shields.io/badge/React-19-61dafb?logo=react)](https://react.dev/) [![TypeScript](https://img.shields.io/badge/TypeScript-5-3178c6?logo=typescript)](https://www.typescriptlang.org/) [![Gemini](https://img.shields.io/badge/Google%20Gemini-AI-4285f4)](https://ai.google.dev/) [![Supabase](https://img.shields.io/badge/Supabase-Data-3ecf8e?logo=supabase)](https://supabase.com/)

## Overview

Market Opportunity Analyzer helps founders, researchers, and product teams move from an early idea to a repeatable market-analysis workflow. The application organizes research, runs specialized analysis steps, and presents findings in a dashboard that can support product decisions.

## Highlights

- Guided market-opportunity research workflow
- Specialized analysis agents for extraction, competition, grouping, reporting, and opportunity scoring
- Dashboard and job-oriented user experience
- AI integration through the Google GenAI SDK
- Supabase integration for persistence and application data
- TypeScript-first Next.js implementation

## Analysis workflow

```text
Research input
      ↓
Extract signals → Clean and group evidence
      ↓
Analyze competitors and opportunities
      ↓
Generate a structured report
```

## Tech stack

- Next.js App Router and React 19
- TypeScript
- Google GenAI SDK
- Supabase
- Tailwind CSS
- ESLint

## Getting started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

Create a local `.env.local` file with the required AI and Supabase configuration. Keep API keys out of source control.

## Available scripts

```bash
npm run dev      # Start the development server
npm run build    # Create a production build
npm run start    # Serve the production build
npm run lint     # Run ESLint
```

## Project structure

```text
app/          Application routes, dashboard, and job views
lib/agents/   Analysis agents and orchestration logic
lib/database/ Persistence helpers
database/     Database schema and SQL setup
```

## Why this project matters

This project demonstrates how to turn open-ended research into a structured product workflow, combine multiple AI analysis stages, and build an interface that helps users make decisions from generated evidence.

## Status

Active portfolio project.

## License

See the repository for licensing details.
