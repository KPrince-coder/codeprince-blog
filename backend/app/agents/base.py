from abc import ABC, abstractmethod
import google.generativeai as genai
from app.config import settings

# Configure Gemini
if settings.GEMINI_API_KEY:
    genai.configure(api_key=settings.GEMINI_API_KEY)


class BaseAgent(ABC):
    def __init__(self, model_name: str | None = None):
        self.model_name = model_name or settings.GEMINI_MODEL
        self.model = genai.GenerativeModel(self.model_name)

    @abstractmethod
    async def run(self, prompt: str, **kwargs) -> str:
        """
        Execute the agent with the given prompt.
        """
        pass

    async def _generate_gemini(self, prompt: str) -> str:
        """
        Helper to call Gemini API.
        """
        try:
            response = await self.model.generate_content_async(prompt)
            return response.text
        except Exception as e:
            # In a real app, log this error
            print(f"Error calling Gemini: {e}")
            raise e
