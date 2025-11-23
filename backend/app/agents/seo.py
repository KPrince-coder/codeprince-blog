from app.agents.base import BaseAgent


class SeoAgent(BaseAgent):
    """
    Agent specialized in SEO analysis and suggestions.
    """

    async def run(self, content: str, **kwargs) -> str:
        """
        Analyze the content and provide comprehensive SEO analysis.
        """
        prompt = f"""You are an expert SEO consultant specializing in blog content optimization. Analyze the following blog post and provide a comprehensive SEO audit.

**Analysis Requirements:**
1. **SEO Score** (0-100): Evaluate based on keyword usage, readability, structure, and meta-potential
2. **Missing Keywords**: Identify 5-10 high-value keywords/phrases relevant to the topic that are currently missing
3. **Title Optimization**: Suggest 3 improved title variations that are:
   - Under 60 characters
   - Include primary keyword
   - Compelling and click-worthy
4. **Heading Structure**: Evaluate H1-H3 usage and suggest improvements
5. **Meta Description**: Generate a compelling 150-160 character meta description
6. **Content Gaps**: Identify topics/subtopics that should be covered for better search ranking

**Output Format (JSON):**
```json
{{
  "score": 75,
  "missing_keywords": ["keyword1", "keyword2", "keyword3"],
  "title_suggestions": ["Title 1", "Title 2", "Title 3"],
  "heading_analysis": "Brief analysis of current heading structure",
  "meta_description": "Compelling meta description here",
  "suggestions": ["Suggestion 1", "Suggestion 2", "Suggestion 3"],
  "content_gaps": ["Gap 1", "Gap 2"]
}}
```

**Content to Analyze:**
{content}

Provide your analysis in valid JSON format only, no additional commentary."""
        return await self._generate_gemini(prompt)

    async def generate_meta_tags(self, content: str) -> str:
        prompt = f"""Generate comprehensive SEO-optimized meta tags for this blog post.

**Requirements:**
- **Title Tag**: 50-60 characters, includes primary keyword, compelling
- **Meta Description**: 150-160 characters, includes call-to-action
- **Keywords**: 5-7 relevant keywords/phrases
- **OG Tags**: Social media optimized title and description
- **Focus Keyword**: Single primary keyword phrase

**Output Format (JSON):**
```json
{{
  "title": "SEO-optimized title",
  "description": "Meta description with CTA",
  "keywords": ["keyword1", "keyword2"],
  "og_title": "Social media title",
  "og_description": "Social description",
  "focus_keyword": "primary keyword"
}}
```

**Content (First 2000 chars):**
{content[:2000]}

Return valid JSON only."""
        return await self._generate_gemini(prompt)
