# Backend Tests

Test suite for backend functionality.

## Available Tests

### 1. test_og_generation.py

**Purpose:** Test OG image generation service layer

**Usage:**

```bash
cd backend
uv run python tests/test_og_generation.py
```

**What it tests:**

- ✅ Featured image generation
- ✅ Template-based generation
- ✅ Minimal generation (title only)
- ✅ Multiple template support
- ✅ API request format validation

**Requirements:**

- Cloudinary credentials in `.env`
- Templates uploaded to Cloudinary

**Output:**

- Detailed test results for each scenario
- Generated Cloudinary URLs
- Performance metrics
- Success/failure summary

---

### 2. test_og_api.py

**Purpose:** Test OG image API endpoints

**Usage:**

```bash
# Start backend first
cd backend
uv run python -m uvicorn app.main:app --reload --port 8000

# In another terminal, run tests
cd backend
uv run python tests/test_og_api.py
```

**What it tests:**

- ✅ POST `/api/og-images/generate` (with featured image)
- ✅ POST `/api/og-images/generate` (with template)
- ✅ GET `/api/og-images/templates`
- ✅ Minimal generation endpoint

**Requirements:**

- Backend running on <http://localhost:8000>
- Cloudinary configured
- Templates uploaded

**Output:**

- HTTP response status codes
- Generated URLs
- Template list
- API test summary

---

## Running Tests

### Quick Test (Service Layer)

```bash
cd backend
uv run python tests/test_og_generation.py
```

### Full Test (API Endpoints)

```bash
# Terminal 1: Start backend
cd backend
uv run python -m uvicorn app.main:app --reload --port 8000

# Terminal 2: Run tests
cd backend
uv run python tests/test_og_api.py
```

### Run All Tests

```bash
cd backend

# Service layer tests
uv run python tests/test_og_generation.py

# API tests (requires backend running)
uv run python tests/test_og_api.py
```

---

## Test Results

### Expected Output

#### test_og_generation.py

```
🚀 OG IMAGE GENERATION - COMPREHENSIVE TEST SUITE

TEST 1: With Featured Image (Recommended)
✓ Generated Successfully!
Full URL: https://res.cloudinary.com/...
Preview URL: https://res.cloudinary.com/...

TEST 2: With Template (Fallback)
✓ Generated Successfully!

TEST 3: Minimal (Title Only)
✓ Generated Successfully!

TEST 4: Different Templates
✓ All templates tested successfully!

✅ ALL TESTS PASSED!
```

#### test_og_api.py

```
🚀 OG IMAGE API - ENDPOINT TESTS

TEST 1: Generate with Featured Image
📥 Response Status: 200
✅ Success!

TEST 2: Generate with Template
📥 Response Status: 200
✅ Success!

TEST 3: List Templates
📥 Response Status: 200
✅ Found 10 templates

TEST 4: Minimal
📥 Response Status: 200
✅ Success!

🎉 ALL API TESTS PASSED!
```

---

## Test Coverage

### Current Coverage

- ✅ OG image generation (service layer)
- ✅ OG image API endpoints
- ✅ Template listing
- ✅ Featured image support
- ✅ Template fallback
- ✅ Minimal generation

### Future Tests

- [ ] Authentication tests
- [ ] Post CRUD operations
- [ ] User management
- [ ] Analytics endpoints
- [ ] Email service
- [ ] AI agent functionality
- [ ] Database operations
- [ ] Error handling
- [ ] Rate limiting
- [ ] Performance tests

---

## Writing New Tests

### Test Structure

```python
"""
Test Module Name
Description of what this module tests
"""
import asyncio

def print_section(title):
    """Print formatted section header"""
    print("\n" + "="*70)
    print(f"  {title}")
    print("="*70)

async def test_feature():
    """Test specific feature"""
    print_section("TEST: Feature Name")
    
    try:
        # Test logic here
        result = await some_function()
        
        print("✅ Test passed!")
        return True
    except Exception as e:
        print(f"❌ Test failed: {e}")
        return False

async def main():
    """Run all tests"""
    results = []
    results.append(await test_feature())
    
    # Summary
    passed = sum(results)
    total = len(results)
    print(f"\n✅ Passed: {passed}/{total}")

if __name__ == "__main__":
    asyncio.run(main())
```

### Best Practices

- ✅ Use descriptive test names
- ✅ Test both success and failure cases
- ✅ Provide clear output
- ✅ Include setup/teardown if needed
- ✅ Document requirements
- ✅ Handle exceptions gracefully
- ✅ Add to this README

---

## Troubleshooting

### Test Failures

#### "Cloudinary credentials not configured"

```bash
# Check .env file
cat .env | grep CLOUDINARY

# Verify credentials
uv run python -c "from app.config import settings; print(settings.CLOUDINARY_CLOUD_NAME)"
```

#### "Could not connect to backend"

```bash
# Start backend
uv run python -m uvicorn app.main:app --reload --port 8000

# Check if running
curl http://localhost:8000/docs
```

#### "Template not found"

```bash
# Upload templates
uv run python scripts/upload_templates_to_cloudinary.py

# Verify upload
uv run python -c "from app.services.cloudinary_og import get_og_service; from app.config import settings; print(get_og_service(settings).list_templates())"
```

#### "Import errors"

```bash
# Ensure dependencies installed
cd backend
uv sync

# Run with uv
uv run python tests/<test_file>.py
```

---

## Test Environment

### Requirements

- Python 3.11+
- UV package manager
- Cloudinary account
- Environment variables configured

### Setup

```bash
# Install dependencies
cd backend
uv sync

# Configure environment
cp .env.example .env
# Edit .env with your credentials

# Upload templates
uv run python scripts/create_og_templates.py
uv run python scripts/upload_templates_to_cloudinary.py

# Run tests
uv run python tests/test_og_generation.py
```

---

## Continuous Integration

### GitHub Actions (Future)

```yaml
name: Backend Tests

on: [push, pull_request]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - name: Set up Python
        uses: actions/setup-python@v2
        with:
          python-version: '3.11'
      - name: Install dependencies
        run: |
          cd backend
          pip install uv
          uv sync
      - name: Run tests
        env:
          CLOUDINARY_CLOUD_NAME: ${{ secrets.CLOUDINARY_CLOUD_NAME }}
          CLOUDINARY_API_KEY: ${{ secrets.CLOUDINARY_API_KEY }}
          CLOUDINARY_API_SECRET: ${{ secrets.CLOUDINARY_API_SECRET }}
        run: |
          cd backend
          uv run python tests/test_og_generation.py
```

---

## Related Documentation

- [Scripts README](../scripts/README.md)
- [OG Templates Documentation](../og_templates/README.md)
- [Test Results](../og_templates/TEST_RESULTS.md)
- [Backend API Docs](../docs/OG_IMAGE_BACKEND.md)
