# Backend - Professional AI Blog

FastAPI backend for the Professional AI Blog platform.

## 📁 Project Structure

```text
backend/
├── app/                      # Main application code
│   ├── agents/              # AI agent implementations
│   ├── middleware/          # Authentication, CORS, logging
│   ├── models/              # Pydantic models
│   ├── routers/             # API endpoints
│   ├── services/            # Business logic & external services
│   ├── utils/               # Utility functions
│   ├── config.py            # Configuration & settings
│   └── main.py              # FastAPI application entry point
│
├── scripts/                 # Utility scripts
│   ├── create_og_templates.py
│   ├── upload_templates_to_cloudinary.py
│   ├── list_models.py
│   └── README.md
│
├── tests/                   # Test suite
│   ├── test_og_generation.py
│   ├── test_og_api.py
│   └── README.md
│
├── og_templates/            # OG image templates
│   ├── *.jpg               # Template images
│   ├── README.md
│   ├── QUICK_START.md
│   ├── CHANGES.md
│   ├── VISUAL_GUIDE.md
│   ├── TEST_RESULTS.md
│   └── EXAMPLE_URLS.md
│
├── docs/                    # Documentation
│   └── OG_IMAGE_BACKEND.md
│
├── .env                     # Environment variables (not in git)
├── .env.example             # Environment template
├── pyproject.toml           # Project dependencies
├── uv.lock                  # Locked dependencies
└── README.md                # This file
```

## 🚀 Quick Start

### Prerequisites

- Python 3.11+
- UV package manager
- Supabase account
- Cloudinary account (for OG images)
- Gmail account (for SMTP)
- Gemini API key (for AI features)

### Installation

1. **Install UV** (if not already installed)

   ```bash
   # Windows
   powershell -c "irm https://astral.sh/uv/install.ps1 | iex"

   # macOS/Linux
   curl -LsSf https://astral.sh/uv/install.sh | sh
   ```

2. **Clone and setup**

   ```bash
   cd backend

   # Install dependencies
   uv sync

   # Copy environment template
   cp .env.example .env

   # Edit .env with your credentials
   ```

3. **Configure environment variables**
   Edit `.env` with your credentials:

   ```env
   # Supabase
   SUPABASE_URL="https://your-project.supabase.co"
   SUPABASE_ANON_KEY="your-anon-key"
   SUPABASE_SERVICE_ROLE_KEY="your-service-role-key"

   # Cloudinary
   CLOUDINARY_CLOUD_NAME="your-cloud-name"
   CLOUDINARY_API_KEY="your-api-key"
   CLOUDINARY_API_SECRET="your-api-secret"

   # Gmail SMTP
   SMTP_USERNAME="your-email@gmail.com"
   SMTP_PASSWORD="your-app-password"

   # Gemini AI
   GEMINI_API_KEY="your-gemini-api-key"
   ```

4. **Setup OG image templates** (optional)

   ```bash
   # Create templates
   uv run python scripts/create_og_templates.py

   # Upload to Cloudinary
   uv run python scripts/upload_templates_to_cloudinary.py
   ```

5. **Run the server**

   ```bash
   uv run python -m uvicorn app.main:app --reload --port 8000
   ```

6. **Access the API**
   - API: <http://localhost:8000>
   - Docs: <http://localhost:8000/docs>
   - ReDoc: <http://localhost:8000/redoc>

## 📚 API Documentation

### Core Endpoints

#### Posts

- `GET /api/posts` - List posts
- `GET /api/posts/{id}` - Get post
- `POST /api/posts` - Create post
- `PUT /api/posts/{id}` - Update post
- `DELETE /api/posts/{id}` - Delete post

#### Users

- `GET /api/users` - List users
- `GET /api/users/{id}` - Get user
- `POST /api/users/invite` - Invite user
- `PUT /api/users/{id}` - Update user

#### Authentication

- `POST /api/auth/forgot-password` - Request password reset
- `POST /api/auth/reset-password` - Reset password

#### Analytics

- `GET /api/analytics/overview` - Dashboard stats
- `GET /api/analytics/posts` - Post analytics
- `GET /api/analytics/engagement` - Engagement metrics

#### OG Images

- `POST /api/og-images/generate` - Generate OG image
- `GET /api/og-images/templates` - List templates
- `POST /api/og-images/upload-template` - Upload template (admin)

#### AI Agents

- `POST /api/agents/draft` - Generate draft
- `POST /api/agents/review` - Review content
- `POST /api/agents/seo` - SEO optimization

### Interactive Documentation

Visit <http://localhost:8000/docs> for full interactive API documentation.

## 🧪 Testing

### Run Tests

```bash
# Service layer tests
uv run python tests/test_og_generation.py

# API tests (requires backend running)
uv run python tests/test_og_api.py
```

See [tests/README.md](tests/README.md) for detailed testing documentation.

## 🛠️ Scripts

### Available Scripts

```bash
# Create OG templates
uv run python scripts/create_og_templates.py

# Upload templates to Cloudinary
uv run python scripts/upload_templates_to_cloudinary.py

# List available AI models
uv run python scripts/list_models.py
```

See [scripts/README.md](scripts/README.md) for detailed script documentation.

## 🔧 Development

### Project Dependencies

Managed with UV and defined in `pyproject.toml`:

- **FastAPI** - Web framework
- **Uvicorn** - ASGI server
- **Supabase** - Database & auth
- **Cloudinary** - Image management
- **Google Generative AI** - AI features
- **Pydantic** - Data validation
- **Python-dotenv** - Environment management

### Adding Dependencies

```bash
# Add a package
uv add package-name

# Add dev dependency
uv add --dev package-name

# Update dependencies
uv sync
```

### Code Style

- Follow PEP 8
- Use type hints
- Document functions with docstrings
- Keep functions focused and small

### Environment Variables

All configuration is in `.env`:

- Never commit `.env` to git
- Update `.env.example` when adding new variables
- Use `settings` from `app.config` to access variables

## 📖 Documentation

- [OG Image Backend](docs/OG_IMAGE_BACKEND.md) - OG image generation
- [Scripts](scripts/README.md) - Utility scripts
- [Tests](tests/README.md) - Testing guide
- [OG Templates](og_templates/README.md) - Template documentation

## 🔐 Security

### Best Practices

- ✅ Environment variables for secrets
- ✅ JWT authentication via Supabase
- ✅ Role-based access control
- ✅ Signed Cloudinary URLs
- ✅ CORS configuration
- ✅ Input validation with Pydantic

### Authentication

Uses Supabase Auth:

- JWT tokens in Authorization header
- Role-based permissions (admin, editor, author)
- Middleware validates tokens

## 🚢 Deployment

### Production Setup

1. Set `DEBUG=False` in `.env`
2. Configure production database
3. Set up proper CORS origins
4. Use production SMTP settings
5. Enable HTTPS

### Environment Variables for Production

```env
DEBUG=False
FRONTEND_URL="https://yourdomain.com"
SUPABASE_URL="https://your-prod-project.supabase.co"
# ... other production settings
```

### Running in Production

```bash
# Using uvicorn
uv run python -m uvicorn app.main:app --host 0.0.0.0 --port 8000

# Or with gunicorn
uv run gunicorn app.main:app -w 4 -k uvicorn.workers.UvicornWorker
```

## 🐛 Troubleshooting

### Common Issues

#### "Module not found" errors

```bash
# Reinstall dependencies
uv sync

# Check Python version
python --version  # Should be 3.11+
```

#### "Cloudinary credentials not configured"

```bash
# Check .env file
cat .env | grep CLOUDINARY

# Verify credentials
uv run python -c "from app.config import settings; print(settings.CLOUDINARY_CLOUD_NAME)"
```

#### "Database connection failed"

```bash
# Check Supabase credentials
cat .env | grep SUPABASE

# Test connection
uv run python -c "from app.middleware.auth import get_supabase; print(get_supabase())"
```

#### Port already in use

```bash
# Kill process on port 8000
# Windows
netstat -ano | findstr :8000
taskkill /PID <PID> /F

# macOS/Linux
lsof -ti:8000 | xargs kill -9
```

## 📝 Contributing

### Adding New Features

1. Create feature branch
2. Add code in appropriate directory
3. Write tests
4. Update documentation
5. Submit pull request

### Code Review Checklist

- [ ] Tests pass
- [ ] Documentation updated
- [ ] Type hints added
- [ ] Error handling implemented
- [ ] Environment variables documented

## 📄 License

[Your License Here]

## 🤝 Support

For issues or questions:

1. Check documentation
2. Review troubleshooting section
3. Check existing issues
4. Create new issue with details

## 🔗 Related

- [Frontend README](../frontend/README.md)
- [Setup Guide](../SETUP_GUIDE.md)
- [Setup Instructions](../SETUP_INSTRUCTIONS.md)
