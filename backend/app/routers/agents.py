"""
API endpoints for AI agent operations.
Provides endpoints for SEO analysis, content review, content creation, and reader assistance.
"""

from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, Field

from app.agents import CreatorAgent, ReaderAgent, ReviewerAgent, SeoAgent

router = APIRouter()


# Request Models
class ContentRequest(BaseModel):
    """Request model for content-based operations."""

    content: str = Field(..., min_length=10, description="Content to analyze or review")


class TopicRequest(BaseModel):
    """Request model for topic-based content generation."""

    topic: str = Field(
        ..., min_length=3, max_length=200, description="Topic for content generation"
    )


class ChatRequest(BaseModel):
    """Request model for reader chat interactions."""

    query: str = Field(..., min_length=1, description="User's question")
    context: str = Field(..., min_length=10, description="Article content for context")


# Dependency injection for agents (enables caching and testing)
def get_seo_agent() -> SeoAgent:
    """Provide SeoAgent instance."""
    return SeoAgent()


def get_reviewer_agent() -> ReviewerAgent:
    """Provide ReviewerAgent instance."""
    return ReviewerAgent()


def get_creator_agent() -> CreatorAgent:
    """Provide CreatorAgent instance."""
    return CreatorAgent()


def get_reader_agent() -> ReaderAgent:
    """Provide ReaderAgent instance."""
    return ReaderAgent()


# Endpoints
@router.post("/seo/analyze", summary="Analyze content for SEO")
async def analyze_seo(
    request: ContentRequest, agent: Annotated[SeoAgent, Depends(get_seo_agent)]
):
    """
    Analyze blog post content for SEO optimization.

    Returns comprehensive SEO analysis including:
    - SEO score (0-100)
    - Missing keywords
    - Title suggestions
    - Meta description
    - Content gaps
    """
    try:
        result = await agent.run(request.content)
        return {"result": result}
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST, detail=f"Invalid content: {str(e)}"
        )
    except RuntimeError as e:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE, detail=str(e)
        )


@router.post("/review", summary="Review content quality")
async def review_content(
    request: ContentRequest,
    agent: Annotated[ReviewerAgent, Depends(get_reviewer_agent)],
):
    """
    Review blog post for grammar, tone, and readability.

    Returns editorial feedback including:
    - Grammar and style improvements
    - Tone analysis
    - Readability score
    - Strengths and priority fixes
    """
    try:
        result = await agent.run(request.content)
        return {"result": result}
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST, detail=f"Invalid content: {str(e)}"
        )
    except RuntimeError as e:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE, detail=str(e)
        )


@router.post("/create/outline", summary="Generate content outline")
async def create_outline(
    request: TopicRequest, agent: Annotated[CreatorAgent, Depends(get_creator_agent)]
):
    """
    Generate a detailed blog post outline for the given topic.

    Returns:
    - Compelling title
    - Introduction hook
    - Main content sections with subsections
    - Conclusion
    - Target audience and word count
    """
    try:
        result = await agent.run(request.topic)
        return {"result": result}
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST, detail=f"Invalid topic: {str(e)}"
        )
    except RuntimeError as e:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE, detail=str(e)
        )


@router.post("/create/titles", summary="Generate title suggestions")
async def create_titles(
    request: TopicRequest, agent: Annotated[CreatorAgent, Depends(get_creator_agent)]
):
    """
    Generate 5 compelling, SEO-friendly blog post titles.

    Returns titles in various formats:
    - How-to/Tutorial
    - Listicle
    - Question format
    - Ultimate guide
    - Contrarian angle
    """
    try:
        result = await agent.generate_titles(request.topic)
        return {"result": result}
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST, detail=f"Invalid topic: {str(e)}"
        )
    except RuntimeError as e:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE, detail=str(e)
        )


@router.post("/reader/chat", summary="Chat about article content")
async def reader_chat(
    request: ChatRequest, agent: Annotated[ReaderAgent, Depends(get_reader_agent)]
):
    """
    Answer reader questions based on article content.

    Provides conversational assistance for understanding the article,
    with answers grounded in the provided context.
    """
    try:
        result = await agent.run(request.query, request.context)
        return {"result": result}
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST, detail=f"Invalid request: {str(e)}"
        )
    except RuntimeError as e:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE, detail=str(e)
        )
