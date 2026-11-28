# BugPilot AI - Backend

FastAPI backend for BugPilot AI authentication and user management.

## Quick Start

### Prerequisites
- Python 3.11+
- PostgreSQL (via Supabase)
- Supabase project with Auth enabled

### Installation

```bash
cd backend
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env
# Edit .env with your configuration
```

### Database Migrations

```bash
# Run migrations
alembic upgrade head

# Create new migration
alembic revision --autogenerate -m "description"
```

### Development Server

```bash
uvicorn app.main:app --reload --port 8000
```

### API Documentation
- Swagger UI: http://localhost:8000/docs
- ReDoc: http://localhost:8000/redoc

## API Endpoints

### Health & Readiness
- `GET /api/v1/health` - Basic health check
- `GET /api/v1/ready` - Readiness check (database + Supabase)

### Authentication
- `GET /api/v1/auth/session` - Get current session info (protected)

### Users
- `GET /api/v1/users/me` - Get current user profile (protected)
- `PATCH /api/v1/users/me` - Update current user profile (protected)

## Authentication

All protected endpoints require a valid Supabase access token in the Authorization header:

```
Authorization: Bearer <access_token>
```

The backend validates the JWT using Supabase's JWKS endpoint.

## Project Structure

```
backend/
├── app/
│   ├── api/v1/
│   │   ├── endpoints/
│   │   │   ├── auth.py
│   │   │   ├── health.py
│   │   │   └── users.py
│   │   └── router.py
│   ├── core/
│   │   ├── config.py
│   │   ├── exceptions.py
│   │   ├── logging.py
│   │   └── security.py
│   ├── db/
│   │   └── session.py
│   ├── dependencies/
│   │   └── auth.py
│   ├── middleware/
│   │   ├── logging.py
│   │   └── request_id.py
│   ├── models/
│   │   └── profile.py
│   ├── schemas/
│   │   ├── auth.py
│   │   └── user.py
│   ├── services/
│   │   ├── auth_service.py
│   │   └── user_service.py
│   └── main.py
├── alembic/
│   ├── env.py
│   └── versions/
├── tests/
├── requirements.txt
├── .env.example
├── Dockerfile
└── README.md
```

## Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `DATABASE_URL` | PostgreSQL connection string | Yes |
| `SUPABASE_URL` | Supabase project URL | Yes |
| `SUPABASE_JWT_ISSUER` | Supabase JWT issuer URL | Yes |
| `SUPABASE_JWT_AUDIENCE` | JWT audience (usually "authenticated") | Yes |
| `SUPABASE_JWKS_URL` | Supabase JWKS endpoint | Yes |
| `SUPABASE_SERVICE_ROLE_KEY` | Service role key for admin operations | Yes |
| `FRONTEND_URL` | Frontend URL for CORS | Yes |
| `CORS_ALLOWED_ORIGINS` | JSON array of allowed origins | Yes |
| `LOG_LEVEL` | Logging level (DEBUG, INFO, WARNING, ERROR) | No |

## Testing

```bash
pytest tests/ -v --cov=app
```

## Deployment

### Docker

```bash
docker build -t bugpilot-backend .
docker run -p 8000:8000 --env-file .env bugpilot-backend
```

### Production Considerations
- Set `APP_ENV=production`
- Set `APP_DEBUG=false`
- Use a proper PostgreSQL connection pooler (PgBouncer)
- Configure structured logging to a log aggregation service
- Set up monitoring and alerting
- Use secrets management for sensitive environment variables