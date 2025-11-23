from fastapi import FastAPI
from app.config import settings
from app.routers import agents, posts
from app.middleware import setup_cors

app = FastAPI(title=settings.APP_NAME, debug=settings.DEBUG)

# Setup middleware
setup_cors(app)

# Include Routers
app.include_router(agents.router, prefix="/api/agents", tags=["Agents"])
app.include_router(posts.router, prefix="/api/posts", tags=["Posts"])


@app.get("/")
async def root():
    return {"message": "Welcome to the Professional AI Blog API"}
