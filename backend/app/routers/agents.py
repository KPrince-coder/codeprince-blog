from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from app.agents import SeoAgent, ReviewerAgent, CreatorAgent, ReaderAgent

router = APIRouter()


# Request Models
class ContentRequest(BaseModel):
    content: str


class TopicRequest(BaseModel):
    topic: str


class ChatRequest(BaseModel):
    query: str
    context: str


# Endpoints
@router.post("/seo/analyze")
async def analyze_seo(request: ContentRequest):
    agent = SeoAgent()
    try:
        result = await agent.run(request.content)
        return {"result": result}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/review")
async def review_content(request: ContentRequest):
    agent = ReviewerAgent()
    try:
        result = await agent.run(request.content)
        return {"result": result}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/create/outline")
async def create_outline(request: TopicRequest):
    agent = CreatorAgent()
    try:
        result = await agent.run(request.topic)
        return {"result": result}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/create/titles")
async def create_titles(request: TopicRequest):
    agent = CreatorAgent()
    try:
        result = await agent.generate_titles(request.topic)
        return {"result": result}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/reader/chat")
async def reader_chat(request: ChatRequest):
    agent = ReaderAgent()
    try:
        result = await agent.run(request.query, request.context)
        return {"result": result}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
