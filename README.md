# CoBot Studio

**AI-native collaborative robot management platform** for small and medium businesses in agriculture, healthcare, and logistics. Deploy, train, and reconfigure modular robotic arms and mobile units through an intuitive no-code interface.

## Features

- 🤖 **Robot Management** — Add, configure, and monitor collaborative robots
- 🧩 **Visual Task Builder** — Create robot task sequences with drag-and-drop steps
- 🛡️ **Real-Time Collision Mesh** — Monitor collision risk across all sensors
- 📡 **Sensor Fusion Dashboard** — Aggregate and visualize sensor data (LiDAR, camera, force, proximity, temperature)
- ✋ **Adaptive Grip Calibration** — Fine-tune gripper profiles with AI optimization
- 🔗 **Fleet Sync Manager** — Coordinate multiple robots in synchronized fleets
- 🧠 **AI-Powered** — Natural language task generation and grip optimization via Claude AI

## Quick Start — One Command Setup

1. Clone the repository
2. Copy .env.example to .env and configure your secrets
3. Run: docker compose up --build

The application will be available at http://localhost:3000.

## Environment Variables

| Variable | Description |
|---|---|
| POSTGRES_USER | PostgreSQL username |
| POSTGRES_PASSWORD | PostgreSQL password |
| POSTGRES_DB | PostgreSQL database name |
| DATABASE_URL | Full PostgreSQL connection string |
| JWT_SECRET | Secret for JWT token signing (min 32 chars) |
| ANTHROPIC_API_KEY | Anthropic API key for AI features |
| NODE_ENV | production or development |
| PORT | Server port (default: 3000) |

## Tech Stack

- **Backend:** Node.js, Express, Prisma ORM
- **Frontend:** React 18, Vite 5, React Router, Lucide Icons
- **Database:** PostgreSQL 16
- **AI:** Anthropic Claude (claude-sonnet-4-6)
- **Infrastructure:** Docker, Docker Compose

## API Endpoints

### Auth
- POST /api/auth/register — Register new user
- POST /api/auth/login — Login
- GET /api/auth/me — Get current user

### Robots
- GET /api/robots — List robots
- POST /api/robots — Create robot
- GET /api/robots/:id — Get robot details
- PUT /api/robots/:id — Update robot
- DELETE /api/robots/:id — Delete robot

### Tasks
- GET /api/tasks — List tasks
- POST /api/tasks — Create task
- GET /api/tasks/:id — Get task with steps
- PUT /api/tasks/:id — Update task
- DELETE /api/tasks/:id — Delete task
- POST /api/tasks/:id/steps — Add step
- PUT /api/tasks/:taskId/steps/:stepId — Update step
- DELETE /api/tasks/:taskId/steps/:stepId — Delete step

### Sensors
- GET /api/sensors — List sensors
- POST /api/sensors — Create sensor
- GET /api/sensors/:id — Get sensor
- GET /api/sensors/:id/readings — Get readings
- POST /api/sensors/:id/readings — Record reading
- GET /api/sensors/collision-mesh — Get collision mesh data

### Grip Profiles
- GET /api/grip-profiles — List profiles
- POST /api/grip-profiles — Create profile
- GET /api/grip-profiles/:id — Get profile
- PUT /api/grip-profiles/:id — Update profile
- DELETE /api/grip-profiles/:id — Delete profile

### Fleets
- GET /api/fleets — List fleets
- POST /api/fleets — Create fleet
- GET /api/fleets/:id — Get fleet with assignments
- PUT /api/fleets/:id — Update fleet
- DELETE /api/fleets/:id — Delete fleet
- POST /api/fleets/:id/assign — Assign robot
- DELETE /api/fleets/:fleetId/assignments/:assignmentId — Remove assignment
- POST /api/fleets/:id/sync — Trigger fleet sync

### AI
- POST /api/ai/generate-task — Generate task steps from natural language
- POST /api/ai/optimize-grip — AI-optimize grip calibration

### Health
- GET /api/health — Health check