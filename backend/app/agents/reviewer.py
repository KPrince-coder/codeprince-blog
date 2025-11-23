from app.agents.base import BaseAgent


class ReviewerAgent(BaseAgent):
    """
    Agent specialized in reviewing content for grammar, tone, and style.
    """

    async def run(self, content: str, **kwargs) -> str:
        prompt = f"""
        You are a professional editor. Review the following blog post for:
        1. Grammar and spelling errors.
        2. Tone consistency (aim for professional yet engaging).
        3. Readability improvements.

        Provide a list of specific actionable improvements. Return in JSON format.

        Content:
        {content}
        """
        return await self._generate_gemini(prompt)
