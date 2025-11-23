from app.agents.base import BaseAgent


class ReviewerAgent(BaseAgent):
    """
    Agent specialized in reviewing content for grammar, tone, and style.
    """

    async def run(self, content: str, **kwargs) -> str:
        prompt = f"""You are a senior content editor for a professional tech publication. Conduct a thorough editorial review of this blog post.

**Review Criteria:**

1. **Grammar & Mechanics**:
   - Spelling errors
   - Punctuation issues
   - Sentence structure problems
   - Word choice and clarity

2. **Tone & Voice**:
   - Professional yet engaging tone
   - Consistent voice throughout
   - Appropriate for tech-savvy audience
   - Avoid jargon overload or oversimplification

3. **Readability & Flow**:
   - Sentence length variety
   - Paragraph structure
   - Logical flow of ideas
   - Transition quality
   - Active vs passive voice balance

4. **Content Quality**:
   - Clarity of main points
   - Supporting evidence/examples
   - Conclusion strength
   - Introduction hook effectiveness

**Output Format (JSON):**
```json
{{
  "improvements": [
    "Specific improvement 1 with location/context",
    "Specific improvement 2 with location/context"
  ],
  "tone_analysis": "1-2 sentence assessment of overall tone consistency",
  "readability_score": "Easy/Medium/Hard with brief justification",
  "strengths": ["Strength 1", "Strength 2"],
  "priority_fixes": ["Most critical fix 1", "Most critical fix 2"]
}}
```

**Content to Review:**
{content}

Provide actionable, specific feedback in valid JSON format only."""
        return await self._generate_gemini(prompt)
