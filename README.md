# PulseBoard - Smart Appliance Analytics Dashboard

A production-grade analytics dashboard for LG Electronics' smart home ecosystem. PulseBoard visualizes telemetry data from LG smart appliances (washers, refrigerators, HVAC units, TVs, dishwashers), provides real-time anomaly detection, and enables CSV report exports for data-driven decision making.

## Architecture

```
+---------------------------------------------------+
|                   PulseBoard UI                    |
|  +------------+  +------------+  +--------------+ |
|  | Dashboard  |  |  Devices   |  |    Export     | |
|  | - Summary  |  | - Table    |  | - CSV Gen    | |
|  | - Charts   |  | - Detail   |  | - Date Range | |
|  | - Anomalies|  | - Filters  |  | - Preview    | |
|  +-----+------+  +-----+------+  +------+-------+ |
|        |               |                |          |
+--------+---------------+----------------+----------+
         |               |                |
+--------v---------------v----------------v----------+
|                  Next.js API Routes                 |
|  /api/stats  /api/devices  /api/telemetry          |
|  /api/anomalies           /api/export               |
+------------------------+----------------------------+
                         |
              +----------v-----------+
              |    Prisma ORM        |
              |   (Type-safe DB)     |
              +----------+-----------+
                         |
              +----------v-----------+
              |      SQLite DB       |
              |  - Devices           |
              |  - TelemetryReadings |
              |  - Anomalies         |
              +----------------------+
```

## Tech Stack

- **Framework:** Next.js 14 (App Router)
- **Language:** TypeScript (strict mode)
- **Database:** Prisma ORM + SQLite
- **Charts:** Recharts
- **Styling:** TailwindCSS (LG brand colors)
- **Testing:** Jest + React Testing Library

## Getting Started

### Prerequisites
- Node.js 18+
- npm 9+

### Installation

```bash
# Clone the repository
git clone <repository-url>
cd pulseboard

# Install dependencies
npm install

# Generate Prisma client
npx prisma generate

# Run database migration and seed
npm run db:setup

# Start development server
npm run dev
```

The dashboard will be available at `http://localhost:3000`.

### Quick Start (one command)

```bash
npm install && npx prisma generate && npm run db:setup && npm run dev
```

## Screenshots

### Dashboard Overview
The main dashboard displays summary cards (total devices, online count, anomalies today, average energy consumption), an energy consumption line chart for the past 7 days, an anomaly distribution bar chart, and a recent anomalies list.

### Device Management
The devices page shows a sortable, filterable table of all registered LG appliances with real-time status indicators (online/offline/maintenance) and quick access to device details.

### Device Detail
Individual device pages display detailed telemetry charts (energy, temperature, vibration) over the past 30 days alongside the device's anomaly history.

### Export Center
The export page provides date range selection, device filtering, a data preview table, and one-click CSV download functionality.

## API Routes

| Endpoint | Method | Parameters | Description |
|----------|--------|------------|-------------|
| `/api/stats` | GET | - | Dashboard aggregate statistics |
| `/api/devices` | GET | `?type=WASHER&status=ONLINE` | List devices with optional filters |
| `/api/devices/[id]` | GET | - | Device detail with recent telemetry and anomalies |
| `/api/telemetry` | GET | `?deviceId=&startDate=&endDate=` | Query telemetry readings |
| `/api/anomalies` | GET | `?deviceId=&severity=HIGH` | List anomalies with optional filters |
| `/api/export` | GET | `?deviceId=&startDate=&endDate=` | Generate CSV export |

## Testing

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage
npm run test:coverage
```

### Test Coverage
- **Anomaly Detection:** Energy spike, temperature anomaly, vibration excess, and normal reading validation
- **Utility Functions:** Date formatting, energy formatting, statistics calculation, color helpers
- **Components:** DashboardSummary rendering, DeviceTable rendering with status indicators

## Database

PulseBoard uses SQLite via Prisma for zero-configuration setup. The seed script populates:
- 8 LG smart appliances across 5 device types
- 500+ telemetry readings per device (30 days of data)
- 15+ anomalies with varying severities

### Schema Management

```bash
# Generate Prisma client after schema changes
npm run prisma:generate

# Create and apply migrations
npm run prisma:migrate

# Seed the database
npm run prisma:seed

# Full database setup (migrate + seed)
npm run db:setup
```

## Project Structure

```
pulseboard/
├── prisma/
│   ├── schema.prisma          # Database schema
│   └── seed.ts                # Seed data generator
├── src/
│   ├── app/
│   │   ├── layout.tsx         # Root layout
│   │   ├── page.tsx           # Landing (redirects to /dashboard)
│   │   ├── globals.css        # Global styles
│   │   ├── dashboard/
│   │   │   └── page.tsx       # Dashboard page
│   │   ├── devices/
│   │   │   ├── page.tsx       # Device list page
│   │   │   └── [id]/
│   │   │       └── page.tsx   # Device detail page
│   │   ├── export/
│   │   │   └── page.tsx       # Export page
│   │   └── api/
│   │       ├── devices/       # Device API routes
│   │       ├── telemetry/     # Telemetry API route
│   │       ├── anomalies/     # Anomalies API route
│   │       ├── export/        # CSV export API route
│   │       └── stats/         # Statistics API route
│   ├── components/
│   │   ├── Header.tsx         # LG-branded header
│   │   ├── Sidebar.tsx        # Navigation sidebar
│   │   ├── DashboardSummary.tsx
│   │   ├── EnergyChart.tsx
│   │   ├── AnomalyChart.tsx
│   │   ├── DeviceTable.tsx
│   │   └── AnomalyList.tsx
│   ├── lib/
│   │   ├── prisma.ts          # Prisma client singleton
│   │   ├── anomaly-detection.ts
│   │   └── utils.ts
│   └── types/
│       └── index.ts           # TypeScript interfaces
├── __tests__/
│   ├── lib/
│   │   ├── anomaly-detection.test.ts
│   │   └── utils.test.ts
│   └── components/
│       ├── DashboardSummary.test.tsx
│       └── DeviceTable.test.tsx
├── package.json
├── tsconfig.json
├── tailwind.config.ts
├── jest.config.ts
└── next.config.js
```

## License

Proprietary - LG Electronics Internal Use
