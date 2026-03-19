# PulseBoard - Claude Context

## Project Overview
PulseBoard is a Smart Appliance Analytics Dashboard for LG Electronics. It visualizes telemetry data from LG smart home appliances (washers, refrigerators, HVAC units, TVs, dishwashers), provides anomaly detection, and exports reports.

## Tech Stack
- **Framework:** Next.js 14 (App Router)
- **Language:** TypeScript (strict mode)
- **Database:** Prisma ORM with SQLite
- **Charts:** Recharts
- **Styling:** TailwindCSS with LG brand colors
- **Testing:** Jest + React Testing Library

## Project Structure
- `src/app/` - Next.js App Router pages and API routes
- `src/components/` - Reusable React components
- `src/lib/` - Utility functions, Prisma client, anomaly detection
- `src/types/` - TypeScript type definitions
- `prisma/` - Database schema and seed data
- `__tests__/` - Test files

## Key Commands
- `npm run dev` - Start development server
- `npm test` - Run tests
- `npm run db:setup` - Initialize database with seed data
- `npm run prisma:generate` - Regenerate Prisma client

## Architecture Decisions
- SQLite for zero-config database setup
- Server Components for data fetching pages
- Client Components for interactive charts
- API routes for data access layer
- Pure function anomaly detection for testability

## LG Brand Colors
- Primary Red: #A50034
- Dark Red: #8B002C
- Light Red: #C41045
