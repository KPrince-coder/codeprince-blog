from app.agents.base import BaseAgent


class CreatorAgent(BaseAgent):
    """
    Agent specialized in content creation assistance.
    """

    async def run(self, topic: str, **kwargs) -> str:
        """
        Generate a comprehensive outline for a blog post.
        """
        prompt = f"""You are an expert content strategist and writer for a professional tech blog. Create a detailed, production-ready outline for a blog post.

**Topic:** {topic}

**Outline Requirements:**

1. **Compelling Title**: Create a title that is:
   - Attention-grabbing and benefit-driven
   - SEO-friendly (includes target keyword)
   - Clear about the value proposition
   - Under 60 characters

2. **Introduction (Hook)**:
   - Opening hook (question, stat, or bold statement)
   - Problem statement or context
   - Brief preview of what readers will learn
   - Estimated word count: 100-150 words

3. **Main Content Structure**: Provide 4-6 major sections with:
   - Section title (H2 level)
   - 3-5 key points or subsections (H3 level)
   - Brief description of content for each subsection
   - Suggested examples, data points, or visuals

4. **Conclusion**:
   - Summary of key takeaways (3-4 bullets)
   - Call-to-action or next steps
   - Estimated word count: 100-120 words

5. **Additional Elements**:
   - Suggested word count for full post
   - Target audience
   - 3-5 related topics for internal linking

**Output Format**: Plain text markdown outline, well-structured and ready for a writer to expand.

Generate the outline now:"""
        return await self._generate_gemini(prompt)

    async def generate_titles(self, topic: str) -> str:
        prompt = f"""You are an expert headline writer. Generate 5 compelling blog post titles for the given topic.

**Topic:** {topic}

**Title Requirements:**
- Each title should be unique in style and approach
- Mix of formats: how-to, listicle, question, ultimate guide, case study
- SEO-optimized (include variations of the topic)
- Compelling and click-worthy
- 50-60 characters for optimal SEO
- Benefits-focused when possible

**Title Styles to Use:**
1. How-to/Tutorial style
2. Listicle/Number-based
3. Question format
4. Ultimate Guide/Comprehensive
5. Bold/Contrarian angle

**Output Format (JSON):**
```json
[
  "Title 1: The Complete Guide to [Topic]",
  "Title 2: How to [Benefit] with [Topic]",
  "Title 3: 7 [Topic] Strategies That Actually Work",
  "Title 4: Why [Common Belief] About [Topic] Is Wrong",
  "Title 5: [Topic]: Everything You Need to Know in 2025"
]
```

Return valid JSON array only."""
        return await self._generate_gemini(prompt)
