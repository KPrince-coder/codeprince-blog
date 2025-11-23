"""
Base agent class for AI-powered content operations.
Uses Google's Generative AI SDK (google-generativeai).
"""

from abc import ABC, abstractmethod
from functools import lru_cache
from typing import Any

import google.generativeai as genai
from google.generativeai.types import GenerationConfig

from app.config import settings

# Configure Gemini SDK globally (done once at module load)
if settings.GEMINI_API_KEY:
    genai.configure(api_key=settings.GEMINI_API_KEY)


@lru_cache(maxsize=4)
def get_model(model_name: str) -> genai.GenerativeModel:
    """
    Get a cached GenerativeModel instance.

    Models are expensive to create, so we cache them using LRU cache.
    This ensures we reuse the same model instance across requests.

    Args:
        model_name: Name of the Gemini model to use

    Returns:
        Configured GenerativeModel instance
    """
    generation_config = GenerationConfig(
        temperature=0.7,  # Balance creativity and consistency
        top_p=0.95,
        top_k=40,
        # max_output_tokens=2048,  # Reasonable limit for blog content
    )

    return genai.GenerativeModel(
        model_name=model_name,
        generation_config=generation_config,
    )


class BaseAgent(ABC):
    """
    Abstract base class for AI agents.

    All agent implementations should inherit from this class
    and implement the `run` method.
    """

    def __init__(self, model_name: str | None = None):
        """
        Initialize the agent.

        Args:
            model_name: Optional model name override. Defaults to config setting.
        """
        self.model_name = model_name or settings.GEMINI_MODEL
        self._model = get_model(self.model_name)  # Use cached model

    @abstractmethod
    async def run(self, *args, **kwargs) -> str:
        """
        Execute the agent with the given inputs.

        This method must be implemented by all subclasses.

        Returns:
            Generated content as a string
        """
        pass

    async def _generate_gemini(
        self,
        prompt: str,
        **generation_kwargs: Any,
    ) -> str:
        """
        Call Gemini API with proper error handling and safety settings.

        Args:
            prompt: The prompt to send to Gemini
            **generation_kwargs: Additional generation parameters

        Returns:
            Generated text response

        Raises:
            ValueError: If the response is blocked or empty
            Exception: For other API errors
        """
        try:
            # Generate content asynchronously
            response = await self._model.generate_content_async(
                prompt, **generation_kwargs
            )

            # Check if response was blocked
            if not response.text:
                # Check for safety ratings or other blocks
                if hasattr(response, "prompt_feedback"):
                    feedback = response.prompt_feedback
                    raise ValueError(f"Content generation blocked. Reason: {feedback}")
                raise ValueError("Empty response from Gemini API")

            return response.text

        except ValueError:
            # Re-raise value errors (blocked content, empty response)
            raise
        except Exception as e:
            # Log the actual error for debugging
            print(f"Gemini API error [{self.model_name}]: {type(e).__name__}: {e}")
            # Raise a more user-friendly error
            raise RuntimeError(
                f"AI generation failed. Please try again later. ({type(e).__name__})"
            ) from e
