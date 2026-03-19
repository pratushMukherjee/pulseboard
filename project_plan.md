# PulseBoard - Architecture & Project Plan

## Architecture Decisions

### 1. Next.js 14 App Router
- Leverages React Server Components for efficient data fetching
- API routes colocated with page routes for clear organization
- Built-in routing eliminates need for external router

### 2. SQLite via Prisma
- Zero external dependency database - works out of the box
- Prisma provides type-safe database access
- Migration system for schema evolution
- Seed script for immediate demo data

### 3. Component Architecture
```
Layout (Server)
├── Header (Server)
├── Sidebar (Client - interactive navigation)
└── Page Content
    ├── Dashboard (Server - fetches data)
    │   ├── DashboardSummary (Client - renders cards)
    │   ├── EnergyChart (Client - Recharts)
    │   ├── AnomalyChart (Client - Recharts)
    │   └── AnomalyList (Client - renders list)
    ├── Devices (Server - fetches data)
    │   └── DeviceTable (Client - filterable table)
    ├── Device Detail (Server - fetches data)
    └── Export (Client - interactive form)
```

### 4. Data Flow
```
Browser → API Route → Prisma → SQLite
                         ↓
                    Type-safe response
                         ↓
              React Server Component
                         ↓
              Client Component (Recharts)
```

### 5. Anomaly Detection
- Pure functions for testability
- Statistical approach: readings outside 2 standard deviations
- Device-type-specific thresholds
- Three detection categories: energy, temperature, vibration

### 6. Testing Strategy
- Unit tests for pure utility functions
- Unit tests for anomaly detection algorithms
- Component tests for rendering with props
- Focus on testable pure functions over complex integration tests

## Database Schema

### Device
- Represents an LG smart appliance
- Types: WASHER, REFRIGERATOR, HVAC, TV, DISHWASHER
- Tracks online/offline/maintenance status

### TelemetryReading
- Time-series data from device sensors
- Energy consumption, temperature, vibration, cycle count
- Optional humidity and metadata fields

### Anomaly
- Detected issues from telemetry analysis
- Linked to both device and specific telemetry reading
- Severity levels: LOW, MEDIUM, HIGH, CRITICAL
- Resolution tracking

## API Design

| Endpoint | Method | Description |
|----------|--------|-------------|
| /api/devices | GET | List devices with filters |
| /api/devices/[id] | GET | Device detail with telemetry |
| /api/telemetry | GET | Query telemetry data |
| /api/anomalies | GET | List anomalies with filters |
| /api/export | GET | Generate CSV export |
| /api/stats | GET | Dashboard statistics |
