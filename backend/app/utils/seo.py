"""
SEO Analysis Utility
Analyzes blog post content for SEO quality and provides scoring + suggestions
"""

from app.models.posts import PostCreate, SeoAnalysisResult
import re


def analyze_seo(post: PostCreate) -> SeoAnalysisResult:
    """
    Analyze post for SEO quality

    Args:
        post: PostCreate model with content to analyze

    Returns:
        SeoAnalysisResult with scores and suggestions
    """
    title_score = 0
    meta_score = 0
    content_score = 0
    media_score = 0
    organization_score = 0
    suggestions = []

    # ========================================
    # 1. TITLE OPTIMIZATION (Max 25 points)
    # ========================================
    if post.title:
        title_len = len(post.title)

        # Length check (50-60 chars is optimal)
        if 50 <= title_len <= 60:
            title_score += 15
        elif 40 <= title_len < 50 or 60 < title_len <= 70:
            title_score += 10
            suggestions.append(
                f"Title length is {title_len} chars. Optimal is 50-60 for SEO."
            )
        else:
            title_score += 5
            suggestions.append(
                f"Title is {title_len} chars. Aim for 50-60 characters for better SEO."
            )

        # Keyword in title
        if post.focus_keyword and post.focus_keyword.lower() in post.title.lower():
            title_score += 10
        elif post.focus_keyword:
            suggestions.append(
                f"Include focus keyword '{post.focus_keyword}' in the title."
            )
    else:
        suggestions.append("Title is required.")

    # ========================================
    # 2. META DESCRIPTION (Max 20 points)
    # ========================================
    if post.meta_description:
        meta_len = len(post.meta_description)

        # Length check (150-160 chars is optimal)
        if 150 <= meta_len <= 160:
            meta_score += 15
        elif 120 <= meta_len < 150 or 160 < meta_len <= 200:
            meta_score += 10
            suggestions.append(
                f"Meta description is {meta_len} chars. Optimal is 150-160."
            )
        else:
            meta_score += 5
            suggestions.append(
                f"Meta description length ({meta_len}) should be 150-160 characters."
            )

        # Keyword in meta description
        if (
            post.focus_keyword
            and post.focus_keyword.lower() in post.meta_description.lower()
        ):
            meta_score += 5
        elif post.focus_keyword:
            suggestions.append(
                f"Include focus keyword '{post.focus_keyword}' in meta description."
            )
    else:
        suggestions.append(
            "Add a meta description (150-160 chars) to improve click-through rates."
        )

    # ========================================
    # 3. CONTENT QUALITY (Max 30 points)
    # ========================================
    if post.content:
        # Word count
        words = post.content.split()
        word_count = len(words)

        if word_count >= 1000:
            content_score += 15
        elif word_count >= 500:
            content_score += 10
        elif word_count >= 300:
            content_score += 5
            suggestions.append(
                f"Content has {word_count} words. Aim for 1000+ for better SEO."
            )
        else:
            suggestions.append(
                f"Content is short ({word_count} words). Aim for at least 300 words, ideally 1000+."
            )

        # Keyword density (should appear but not be stuffed)
        if post.focus_keyword:
            keyword_count = post.content.lower().count(post.focus_keyword.lower())
            keyword_density = (
                (keyword_count / word_count * 100) if word_count > 0 else 0
            )

            if 0.5 <= keyword_density <= 2:
                content_score += 10
            elif keyword_count == 0:
                suggestions.append(
                    f"Focus keyword '{post.focus_keyword}' doesn't appear in content."
                )
            elif keyword_density > 2:
                suggestions.append(
                    f"Keyword density ({keyword_density:.1f}%) is too high. Aim for 0.5-2%."
                )

        # Headings check (H2, H3)
        h2_count = len(re.findall(r"^##\s", post.content, re.MULTILINE))
        h3_count = len(re.findall(r"^###\s", post.content, re.MULTILINE))

        if h2_count >= 2:
            content_score += 5
        elif h2_count == 0:
            suggestions.append("Add H2 headings (##) to structure your content.")
    else:
        suggestions.append("Content is required.")

    # ========================================
    # 4. MEDIA OPTIMIZATION (Max 15 points)
    # ========================================
    if post.featured_image_url or post.featured_image_path:
        media_score += 10

        if post.featured_image_alt:
            media_score += 5
        else:
            suggestions.append(
                "Add alt text to featured image for better SEO and accessibility."
            )
    else:
        suggestions.append(
            "Add a featured image to improve social sharing and engagement."
        )

    # ========================================
    # 5. ORGANIZATION (Max 10 points)
    # ========================================
    if post.category_id:
        organization_score += 5
    else:
        suggestions.append("Assign a category to help organize your content.")

    if post.tag_ids and len(post.tag_ids) > 0:
        organization_score += 5
        if len(post.tag_ids) > 10:
            suggestions.append("You have many tags. Limit to 5-10 most relevant tags.")
    else:
        suggestions.append("Add 3-5 relevant tags to improve discoverability.")

    # ========================================
    # CALCULATE TOTALS
    # ========================================
    seo_score = (
        title_score + meta_score + content_score + media_score + organization_score
    )

    # Readability score (simplified - based on avg sentence length and word length)
    readability_score = calculate_readability(post.content) if post.content else 0

    return SeoAnalysisResult(
        seo_score=seo_score,
        readability_score=readability_score,
        title_score=title_score,
        meta_score=meta_score,
        content_score=content_score,
        media_score=media_score,
        organization_score=organization_score,
        suggestions=suggestions,
    )


def calculate_readability(content: str) -> int:
    """
    Calculate readability score based on Flesch Reading Ease formula
    Simplified version

    Args:
        content: Post content

    Returns:
        Readability score (0-100, higher is easier to read)
    """
    if not content:
        return 0

    # Remove markdown syntax for accurate counting
    clean_content = re.sub(r"[#*`_\[\]()]", "", content)

    # Count sentences (approximate)
    sentences = re.split(r"[.!?]+", clean_content)
    sentence_count = len([s for s in sentences if s.strip()])

    if sentence_count == 0:
        return 50  # Default middle score

    # Count words
    words = clean_content.split()
    word_count = len(words)

    if word_count == 0:
        return 50

    # Count syllables (rough approximation: count vowel groups)
    syllable_count = 0
    for word in words:
        syllable_count += max(1, len(re.findall(r"[aeiouyAEIOUY]+", word)))

    # Average sentence length
    avg_sentence_length = word_count / sentence_count

    # Average syllables per word
    avg_syllables_per_word = syllable_count / word_count

    # Flesch Reading Ease (modified)
    # Original: 206.835 - 1.015 * (words/sentences) - 84.6 * (syllables/words)
    # Simplified and scaled to 0-100
    readability = 100 - min(
        100,
        max(
            0,
            (avg_sentence_length - 15) * 3  # Penalize long sentences
            + (avg_syllables_per_word - 1.5) * 30,  # Penalize complex words
        ),
    )

    return max(0, min(100, int(readability)))


def generate_slug(title: str) -> str:
    """
    Generate URL-friendly slug from title

    Args:
        title: Post title

    Returns:
        URL-safe slug
    """
    # Convert to lowercase
    slug = title.lower()

    # Remove special characters, keep letters, numbers, spaces, hyphens
    slug = re.sub(r"[^a-z0-9\s-]", "", slug)

    # Replace spaces with hyphens
    slug = re.sub(r"\s+", "-", slug)

    # Remove duplicate hyphens
    slug = re.sub(r"-+", "-", slug)

    # Remove leading/trailing hyphens
    slug = slug.strip("-")

    # Limit length
    if len(slug) > 100:
        slug = slug[:100].rsplit("-", 1)[0]  # Cut at last word boundary

    return slug or "post"  # Fallback if slug is empty
