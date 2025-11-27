from fastapi import FastAPI
from app.config import settings
from app.routers import (
    posts,
    users,
    dashboard,
    analytics,
    agents,
    auth,
    categories,
    tags,
    og_images,
)
from app.middleware import setup_cors, setup_logging

app = FastAPI(title=settings.APP_NAME, debug=settings.DEBUG)

# Setup middleware
if settings.DEBUG:
    setup_logging(app)
setup_cors(app)

# Include Routers
app.include_router(auth.router, prefix="/api/auth", tags=["Authentication"])
app.include_router(posts.router, prefix="/api/posts", tags=["Posts"])
app.include_router(categories.router, prefix="/api/categories", tags=["Categories"])
app.include_router(tags.router, prefix="/api/tags", tags=["Tags"])
app.include_router(users.router, prefix="/api/users", tags=["Users"])
app.include_router(dashboard.router, prefix="/api/dashboard", tags=["Dashboard"])
app.include_router(analytics.router, prefix="/api/analytics", tags=["Analytics"])
app.include_router(agents.router, prefix="/api/agents", tags=["AI Agents"])
app.include_router(og_images.router, prefix="/api/og-images", tags=["OG Images"])


@app.get("/")
async def root():
    return {"message": "Welcome to the Professional AI Blog API"}
