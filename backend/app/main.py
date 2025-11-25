from fastapi import FastAPI
from app.config import settings
from app.routers import agents, posts, users
from app.middleware import setup_cors, setup_logging

app = FastAPI(title=settings.APP_NAME, debug=settings.DEBUG)

# Setup middleware (order matters: logging should be first)
if settings.DEBUG:
    setup_logging(app)  # Only enable in development
setup_cors(app)

# Include Routers
app.include_router(agents.router, prefix="/api/agents", tags=["Agents"])
app.include_router(posts.router, prefix="/api/posts", tags=["Posts"])
app.include_router(users.router, prefix="/api/users", tags=["Users"])


@app.get("/")
async def root():
    return {"message": "Welcome to the Professional AI Blog API"}
