# Backend Quick Reference

Quick commands and references for common tasks.

## 🚀 Getting Started

```bash
# Install dependencies
cd backend
uv sync

# Setup environment
cp .env.example .env
# Edit .env with your credentials

# Run server
uv run python -m uvicorn app.main:app --reload --port 8000
```

## 📝 Common Commands

### Development Server

```bash
# Start server
uv run python -m uvicorn app.main:app --reload --port 8000

# Start with specific host
uv run python -m uvicorn app.main:app --reload --host 0.0.0.0 --port 8000

# Access API docs
open http://localhost:8000/docs
```

### Scripts

```bash
# Create OG templates
uv run python scripts/create_og_templates.py

# Upload templates to Cloudinary
uv run python scripts/upload_templates_to_cloudinary.py

# List AI models
uv run python scripts/list_models.py
```

### Tests

```bash
# Service layer tests
uv run python tests/test_og_generation.py

# API tests (requires backend running)
uv run python tests/test_og_api.py
```

### Dependencies

```bash
# Add package
uv add package-name

# Add dev package
uv add --dev package-name

# Update all
uv sync

# Show installed
uv pip list
```

## 📁 File Locations

### Configuration

- `.env` - Environment variables (not in git)
- `.env.example` - Environment template
- `app/config.py` - Settings class

### Application

- `app/main.py` - FastAPI app entry point
- `app/routers/` - API endpoints
- `app/services/` - Business logic
- `app/models/` - Pydantic models
- `app/middleware/` - Auth, CORS, logging

### Scripts & Tests

- `scripts/` - Utility scripts
- `tests/` - Test suite
- `og_templates/` - OG image templates

### Documentation

- `README.md` - Main documentation
- `scripts/README.md` - Scripts guide
- `tests/README.md` - Testing guide
- `docs/` - Additional docs

## 🔧 Environment Variables

### Required

```env
# Supabase
SUPABASE_URL="https://xxx.supabase.co"
SUPABASE_ANON_KEY="xxx"
SUPABASE_SERVICE_ROLE_KEY="xxx"

# Email
SMTP_USERNAME="your-email@gmail.com"
SMTP_PASSWORD="your-app-password"

# AI
GEMINI_API_KEY="xxx"
```

### Optional

```env
# Cloudinary (for OG images)
CLOUDINARY_CLOUD_NAME="xxx"
CLOUDINARY_API_KEY="xxx"
CLOUDINARY_API_SECRET="xxx"

# Frontend URL
FRONTEND_URL="http://localhost:5173"

# Debug
DEBUG=True
```

## 🌐 API Endpoints

### Posts

- `GET /api/posts` - List posts
- `GET /api/posts/{id}` - Get post
- `POST /api/posts` - Create post
- `PUT /api/posts/{id}` - Update post
- `DELETE /api/posts/{id}` - Delete post

### Users

- `GET /api/users` - List users
- `POST /api/users/invite` - Invite user
- `PUT /api/users/{id}` - Update user

### Auth

- `POST /api/auth/forgot-password` - Request reset
- `POST /api/auth/reset-password` - Reset password

### OG Images

- `POST /api/og-images/generate` - Generate OG image
- `GET /api/og-images/templates` - List templates

### AI Agents

- `POST /api/agents/draft` - Generate draft
- `POST /api/agents/review` - Review content
- `POST /api/agents/seo` - SEO optimization

### Analytics

- `GET /api/analytics/overview` - Dashboard stats
- `GET /api/analytics/posts` - Post analytics

## 🧪 Testing

### Quick Test

```bash
# Test OG generation
uv run python tests/test_og_generation.py

# Expected: 5/5 tests passed
```

### Full Test

```bash
# Terminal 1: Start backend
uv run python -m uvicorn app.main:app --reload

# Terminal 2: Run API tests
uv run python tests/test_og_api.py

# Expected: 4/4 tests passed
```

## 🐛 Troubleshooting

### Port in use

```bash
# Windows
netstat -ano | findstr :8000
taskkill /PID <PID> /F

# macOS/Linux
lsof -ti:8000 | xargs kill -9
```

### Import errors

```bash
# Reinstall dependencies
uv sync

# Check Python version
python --version  # Should be 3.11+
```

### Cloudinary errors

```bash
# Check credentials
cat .env | grep CLOUDINARY

# Test connection
uv run python -c "from app.config import settings; print(settings.CLOUDINARY_CLOUD_NAME)"
```

### Database errors

```bash
# Check Supabase credentials
cat .env | grep SUPABASE

# Test connection
uv run python -c "from app.middleware.auth import get_supabase; print(get_supabase())"
```

## 📚 Documentation Links

- [Main README](README.md) - Full documentation
- [Scripts Guide](scripts/README.md) - Utility scripts
- [Testing Guide](tests/README.md) - Test suite
- [OG Templates](og_templates/README.md) - Template docs
- [Organization](ORGANIZATION_SUMMARY.md) - Structure overview

## 🔗 External Resources

- [FastAPI Docs](https://fastapi.tiangolo.com/)
- [Supabase Docs](https://supabase.com/docs)
- [Cloudinary Docs](https://cloudinary.com/documentation)
- [UV Docs](https://docs.astral.sh/uv/)

## 💡 Tips

### Development

- Use `--reload` for auto-restart on code changes
- Check `/docs` for interactive API documentation
- Use `.env` for local configuration
- Run tests before committing

### Production

- Set `DEBUG=False`
- Use production database
- Configure proper CORS
- Enable HTTPS
- Use environment-specific `.env`

### Performance

- Use async/await for I/O operations
- Cache frequently accessed data
- Optimize database queries
- Use CDN for static assets

### Security

- Never commit `.env` to git
- Use strong passwords
- Rotate API keys regularly
- Validate all inputs
- Use HTTPS in production
