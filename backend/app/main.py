from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.config import settings
from app.routers import agents, posts

app = FastAPI(title=settings.APP_NAME, debug=settings.DEBUG)

# CORS
origins = [
    "http://localhost:5173",  # Vite default
    "http://localhost:3000",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include Routers
app.include_router(agents.router, prefix="/api/agents", tags=["Agents"])
app.include_router(posts.router, prefix="/api/posts", tags=["Posts"])


@app.get("/")
async def root():
    return {"message": "Welcome to the Professional AI Blog API"}
