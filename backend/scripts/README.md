# Backend Scripts

Utility scripts for backend operations and maintenance.

## Available Scripts

### 1. create_og_templates.py

**Purpose:** Generate base OG image templates with gradients and patterns

**Usage:**

```bash
cd backend
uv run python scripts/create_og_templates.py
```

**Output:**

- Creates 10 template images in `og_templates/` directory
- Templates: modern-blue, sunset, forest, purple-dream, ocean, dark-pro, clean-white, tech-grid, warm, minimal-gray

**When to use:**

- Initial setup
- Regenerating templates after design changes
- Creating new template variations

---

### 2. upload_templates_to_cloudinary.py

**Purpose:** Upload OG templates to Cloudinary

**Usage:**

```bash
cd backend
uv run python scripts/upload_templates_to_cloudinary.py
```

**Requirements:**

- Cloudinary credentials in `.env`
- Templates created in `og_templates/` directory

**Output:**

- Uploads all `.jpg` files from `og_templates/` to Cloudinary
- Creates them in `og-templates/` folder
- Displays upload summary

**When to use:**

- After creating templates
- When adding new templates
- After template updates

---

### 3. list_models.py

**Purpose:** List available AI models from configured providers

**Usage:**

```bash
cd backend
uv run python scripts/list_models.py
```

**Output:**

- Lists Gemini models (if API key configured)
- Lists Groq models (if API key configured)
- Shows model capabilities and limits

**When to use:**

- Checking available AI models
- Verifying API credentials
- Selecting models for AI features

---

## Running Scripts

### Prerequisites

```bash
# Install dependencies
cd backend
uv sync

# Ensure .env is configured
cp .env.example .env
# Edit .env with your credentials
```

### Run Any Script

```bash
cd backend
uv run python scripts/<script_name>.py
```

### Common Workflows

#### Initial OG Image Setup

```bash
# 1. Create templates
uv run python scripts/create_og_templates.py

# 2. Upload to Cloudinary
uv run python scripts/upload_templates_to_cloudinary.py

# 3. Test (see tests/README.md)
uv run python tests/test_og_generation.py
```

#### Check AI Models

```bash
uv run python scripts/list_models.py
```

---

## Adding New Scripts

When adding new scripts:

1. **Create the script** in `backend/scripts/`
2. **Add documentation** to this README
3. **Use proper imports:**

   ```python
   import sys
   from pathlib import Path
   
   # Add parent directory to path for imports
   sys.path.insert(0, str(Path(__file__).parent.parent))
   
   from app.config import settings
   ```

4. **Add error handling:**

   ```python
   try:
       # Script logic
   except Exception as e:
       print(f"Error: {e}")
       sys.exit(1)
   ```

5. **Include usage instructions** in docstring

---

## Script Guidelines

### Best Practices

- ✅ Use `uv run python` for execution
- ✅ Load environment variables from `.env`
- ✅ Provide clear output and progress indicators
- ✅ Handle errors gracefully
- ✅ Include help text and examples
- ✅ Document in this README

### Structure

```python
"""
Script Name
Brief description of what it does
"""
import os
from dotenv import load_dotenv

load_dotenv()

def main():
    """Main script logic"""
    print("Starting...")
    # Your code here
    print("Complete!")

if __name__ == "__main__":
    main()
```

---

## Troubleshooting

### Import Errors

```bash
# Ensure you're in the backend directory
cd backend

# Run with uv
uv run python scripts/<script>.py
```

### Environment Variables Not Found

```bash
# Check .env exists
ls .env

# Verify contents
cat .env | grep CLOUDINARY
```

### Cloudinary Upload Fails

```bash
# Verify credentials
uv run python -c "from app.config import settings; print(settings.CLOUDINARY_CLOUD_NAME)"

# Check templates exist
ls og_templates/*.jpg
```

---

## Related Documentation

- [OG Templates README](../og_templates/README.md)
- [OG Templates Quick Start](../og_templates/QUICK_START.md)
- [Tests README](../tests/README.md)
- [Backend API Docs](../docs/OG_IMAGE_BACKEND.md)
