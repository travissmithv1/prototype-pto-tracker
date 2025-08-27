# PTO Tracker

A production-ready web application for tracking and projecting PTO (Paid Time Off) balances. Enables employees to make informed decisions about vacation scheduling and time off planning.

## Features

- **Dashboard Overview**: Real-time PTO balance, upcoming time off, and balance alerts
- **PTO Balance Tracking**: Monitor current and projected PTO balances with accrual calculations
- **Time Off Management**: Schedule, edit, and delete time off requests
- **Balance Projections**: Visualize PTO balance trends over time with interactive charts  
- **Smart Alerts**: Automatic notifications for low balances and maximum balance warnings
- **Accrual Configuration**: Flexible accrual rates (weekly, biweekly, monthly, annually)
- **Dark/Light Mode**: System theme preference support with toggle
- **Responsive Design**: Optimized for desktop, tablet, and mobile devices
- **Audit Trail**: Complete logging of all user actions and data changes

## Tech Stack

### Frontend
- React 18 with TypeScript
- Vite for development and build tooling
- styled-components for CSS-in-JS styling
- React Router for navigation
- Recharts for data visualization
- date-fns for date manipulation
- Axios for HTTP client

### Backend
- Node.js 20 with Express.js
- TypeScript for type safety
- PostgreSQL 15 for data persistence
- JWT authentication with bcrypt password hashing
- Connection pooling and audit middleware

### Infrastructure
- Docker containerization with multi-stage builds
- Docker Compose for local development orchestration
- Health checks and container restart policies
- Volume mounting for development hot reloading

## User Personas

### Employee
- **Goal**: Track personal PTO balance and plan time off effectively
- **Needs**: View current balance, schedule time off, see balance projections
- **Pain Points**: Not knowing when PTO will be available for planned vacations

### Manager
- **Goal**: Understand team PTO patterns and ensure adequate coverage
- **Needs**: Visibility into team time off schedules and balance trends
- **Pain Points**: Last-minute time off requests that impact project timelines

### HR Administrator  
- **Goal**: Configure PTO policies and monitor compliance
- **Needs**: Set accrual rates, manage PTO policies, audit PTO usage
- **Pain Points**: Manual tracking of complex accrual rules and balance calculations

## Prerequisites

- Docker Desktop 4.0+ installed and running
- Git for source code management
- 8GB+ RAM recommended for development

## Quick Start

### 1. Clone Repository
```bash
git clone <repository-url>
cd prototype-pto-tracker
```

### 2. Start Application
```bash
npm run dev
```

### 3. Access Application
Navigate to http://localhost:3000

### 4. Demo Login
- **Email**: demo@example.com  
- **Password**: demo1234

## Available Commands

```bash
npm run dev     # Start with build (recommended for first run)
npm run start   # Start without rebuild  
npm run stop    # Stop all containers
npm run clean   # Remove containers and volumes (fresh start)
```

## Application Architecture

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Frontend      │    │    Backend      │    │   Database      │
│   React/Vite    │◄──►│  Express/Node   │◄──►│  PostgreSQL     │
│   Port: 3000    │    │   Port: 4000    │    │   Port: 5432    │
└─────────────────┘    └─────────────────┘    └─────────────────┘
```

### Project Structure
```
prototype-pto-tracker/
├── packages/
│   ├── backend/              # API server
│   │   ├── src/
│   │   │   ├── routes/       # REST API endpoints
│   │   │   ├── services/     # Business logic layer
│   │   │   ├── middleware/   # Authentication, audit, error handling
│   │   │   └── types.ts      # TypeScript interfaces
│   │   └── Dockerfile
│   └── frontend/             # React SPA
│       ├── src/
│       │   ├── pages/        # Route components
│       │   ├── components/   # Reusable UI components
│       │   ├── contexts/     # State management
│       │   ├── services/     # API integration
│       │   └── styles/       # Styled components
│       └── Dockerfile
├── database/init.sql         # Schema and seed data
└── docker-compose.yml        # Container orchestration
```

## API Endpoints

### Authentication
- `POST /api/auth/login` - User authentication
- `GET /api/auth/me` - Get current user profile

### PTO Configuration  
- `GET /api/pto/configuration` - Get user PTO settings
- `PUT /api/pto/configuration` - Update accrual configuration

### Time Off Management
- `GET /api/time-off` - List all time off entries
- `POST /api/time-off` - Create time off request
- `PUT /api/time-off/:id` - Update existing request
- `DELETE /api/time-off/:id` - Remove time off entry

### Balance Projections
- `GET /api/projections/balance/:date` - Project balance for specific date
- `GET /api/projections/year/:year` - Monthly balance projections
- `POST /api/projections/check-availability` - Validate time off request

### Alerts
- `GET /api/alerts` - Get balance alerts
- `GET /api/alerts/upcoming` - Get upcoming balance warnings

## Database Schema

### Core Tables
- **users**: Authentication and profile data
- **pto_configurations**: Accrual rules and balance settings  
- **scheduled_time_off**: Time off requests and approvals
- **audit_log**: Complete activity trail for compliance

### Key Features
- Automatic database initialization with seed data
- Connection pooling for performance
- Audit logging for all data modifications
- Referential integrity without foreign key constraints

## Environment Configuration

Environment variables are managed through docker-compose.yml:

```yaml
DATABASE_URL=postgres://postgres:postgres@postgres:5432/pto_tracker
JWT_SECRET=dev-secret-change-in-production  
NODE_ENV=development
PORT=4000
VITE_API_URL=http://localhost:4000
```

**Production Requirements**: Update JWT_SECRET and database credentials before deployment.

## Security Features

- **Authentication**: JWT tokens with 7-day expiration
- **Password Security**: bcrypt hashing with salt rounds  
- **Rate Limiting**: Protection against brute force attacks
- **Audit Trail**: Complete logging of user actions
- **Input Validation**: Request validation and sanitization
- **CORS Protection**: Configurable cross-origin policies

## Troubleshooting

### Container Issues
```bash
npm run clean && npm run dev  # Complete reset
```

### Port Conflicts  
```bash
lsof -ti:3000,4000,5432 | xargs kill -9
```

### Apple Silicon Compatibility
The application runs in AMD64 emulation for stability. Performance may be slightly reduced on ARM64 systems but ensures compatibility.

### Docker Memory Issues
Ensure Docker Desktop has 4GB+ RAM allocated in settings.

## Production Deployment Considerations

- Update JWT_SECRET environment variable
- Configure production database credentials  
- Enable HTTPS with proper SSL certificates
- Set up monitoring and logging aggregation
- Configure backup strategies for PostgreSQL
- Review and adjust rate limiting thresholds
- Implement proper error monitoring (e.g., Sentry)

## License

MIT License - This is a production-ready application suitable for enterprise deployment.