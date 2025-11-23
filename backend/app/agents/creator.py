from app.agents.base import BaseAgent


class CreatorAgent(BaseAgent):
    """
    Agent specialized in content creation assistance.
    """

    async def run(self, topic: str, **kwargs) -> str:
        """
        Generate a draft or outline based on a topic.
        """
        prompt = f"""
        You are a professional blog writer. Create a detailed outline for a blog post about: "{topic}".
        Include:
        - Catchy Title
        - Introduction hook
        - Main section headings with bullet points
        - Conclusion
        """
        return await self._generate_gemini(prompt)

    async def generate_titles(self, topic: str) -> str:
        prompt = f"""
        Generate 5 catchy, SEO-friendly blog post titles for the topic: "{topic}".
        Return as a JSON list.
        """
        return await self._generate_gemini(prompt)
