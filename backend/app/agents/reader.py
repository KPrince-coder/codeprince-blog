from app.agents.base import BaseAgent


class ReaderAgent(BaseAgent):
    """
    Agent specialized in answering questions based on the article content.
    """

    async def run(self, query: str, context: str, **kwargs) -> str:
        """
        Answer a user question based on the provided article context.
        """
        prompt = f"""
        You are a helpful assistant. Answer the user's question using ONLY the provided article content.
        If the answer is not in the content, say "I cannot answer that based on this article."

        Article Content:
        {context}

        User Question:
        {query}
        """
        return await self._generate_gemini(prompt)
