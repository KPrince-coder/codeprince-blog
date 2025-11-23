from app.agents.base import BaseAgent


class SeoAgent(BaseAgent):
    """
    Agent specialized in SEO analysis and suggestions.
    """

    async def run(self, content: str, **kwargs) -> str:
        """
        Analyze the content and provide SEO suggestions.
        """
        prompt = f"""
        You are an SEO expert. Analyze the following blog post content and provide:
        1. A score from 0-100.
        2. A list of missing keywords that are relevant.
        3. Suggestions for improving the title and headings.
        4. A meta description.

        Return the response in JSON format.

        Content:
        {content}
        """
        return await self._generate_gemini(prompt)

    async def generate_meta_tags(self, content: str) -> str:
        prompt = f"""
        Generate SEO-optimized meta tags (title, description, keywords) for the following content.
        Return in JSON format.
        
        Content:
        {content[:2000]}... (truncated)
        """
        return await self._generate_gemini(prompt)
