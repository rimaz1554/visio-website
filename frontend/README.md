# VISIO — Intelligent Crowd Monitoring and Occupancy Management System

VISIO is a frontend web application for a computer vision-based crowd monitoring and occupancy management platform tailored for banks, hospitals, and government offices.

## Interfaces

- **VISIO Public** (`/`, `/branches`, `/branches/:branchId`, `/smart-visits`, `/about`, `/login`) — Customer-facing portal for checking branch crowd status, viewing historical hourly patterns, and planning quieter visits without logging in.
- **VISIO Control** (`/control/*`) — Staff monitoring and management workspace featuring live simulated CCTV monitoring, camera management, interactive polygon zone calibration, sustained threshold alerts, incident lifecycle tracking, historical analytics, short-term crowd predictions, and persistent settings.

## Tech Stack

- React 19 + TypeScript
- Vite
- React Router DOM
- Tailwind CSS
- Lucide React
- Recharts

## Running Locally

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
```

## Demonstration Credentials (VISIO Control)

- **Email / Username:** `supervisor@visio-demo.lk`
- **Password:** `visio2026`

> **Note:** All branch occupancy figures, camera streams, and authentication flows in this frontend prototype use simulated local data and mock services. Replace the service implementations in `src/services/` and configure `VITE_API_BASE_URL` / `VITE_WS_BASE_URL` in `.env` when connecting the Spring Boot REST API, WebSocket broker, MySQL database, and Python OpenCV/YOLO worker.

## Frontend revision

The simulated alert engine now waits for the configured duration, resets pending timers when occupancy falls below the threshold or the camera disconnects, and escalates an existing warning incident instead of creating a second active incident. Home sections and route transitions use Motion; simulated CCTV has a scanning overlay. Reduced-motion preferences are respected.

Use Node.js 22 LTS. Run `npm run lint` and `npm run build` after installing dependencies. This revision has been syntax-checked, but dependency installation and browser execution have not been verified in the review environment. Authentication, camera connection tests and occupancy data remain demonstrations, not production services.

Manual alert test: select a connected simulated camera, increase occupancy above the warning threshold, wait for the configured duration, then increase above critical and wait again. Verify the same incident ID escalates. Repeat with a brief threshold crossing and with a disconnection before the timer expires; neither should generate a new alert.

## Backend Integration

- Frontend: http://localhost:3000
- Spring Boot backend: http://localhost:8081
- API base path: /api

The Vite development server proxies API requests
to the Spring Boot backend.

Start the backend before using features that
require live API responses.
