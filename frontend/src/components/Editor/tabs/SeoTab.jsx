import { useEffect } from 'react';
import SeoScoreGauge from '../SeoScoreGauge';
import MetaDescriptionInput from '../MetaDescriptionInput';
import OGImagePreview from '../OGImagePreview';


/**
 * SeoTab
 * SEO metadata and optimization tab with real-time scoring
 */
export default function SeoTab({ formData, setFormData, seoAnalysis, setSeoAnalysis, userProfile }) {
  
  // Simulate SEO analysis (real implementation would call backend)
  useEffect(() => {
    calculateSeoScore();
  }, [formData.title, formData.content, formData.metaDescription, formData.focusKeyword, formData.featuredImage, formData.categoryId, formData.tags]);

  const calculateSeoScore = () => {
    let score = 0;
    const suggestions = [];

    // Title (25 points)
    if (formData.title) {
      const titleLen = formData.title.length;
      if (titleLen >= 50 && titleLen <= 60) {
        score += 15;
      } else if (titleLen >= 40 && titleLen < 50 || titleLen > 60 && titleLen <= 70) {
        score += 10;
        suggestions.push(`Title is ${titleLen} chars. Aim for 50-60 for optimal SEO.`);
      } else {
        score += 5;
        suggestions.push(`Title length (${titleLen}) should be 50-60 characters.`);
      }

      if (formData.focusKeyword && formData.title.toLowerCase().includes(formData.focusKeyword.toLowerCase())) {
        score += 10;
      } else if (formData.focusKeyword) {
        suggestions.push(`Include focus keyword "${formData.focusKeyword}" in title.`);
      }
    } else {
      suggestions.push('Add a post title.');
    }

    // Meta Description (20 points)
    if (formData.metaDescription) {
      const metaLen = formData.metaDescription.length;
      if (metaLen >= 150 && metaLen <= 160) {
        score += 15;
      } else if (metaLen >= 120 && metaLen < 150 || metaLen > 160 && metaLen <= 200) {
        score += 10;
      } else {
        score += 5;
      }

      if (formData.focusKeyword && formData.metaDescription.toLowerCase().includes(formData.focusKeyword.toLowerCase())) {
        score += 5;
      }
    } else {
      suggestions.push('Add a meta description (150-160 chars) to improve CTR.');
    }

    // Content (30 points)
    if (formData.content) {
      const wordCount = formData.content.split(/\s+/).length;
      if (wordCount >= 1000) {
        score += 15;
      } else if (wordCount >= 500) {
        score += 10;
      } else if (wordCount >= 300) {
        score += 5;
        suggestions.push(`Content has ${wordCount} words. Aim for 1000+ for better SEO.`);
      } else {
        suggestions.push(`Content is short (${wordCount} words). Aim for at least 300 words.`);
      }

      // Check headings
      const h2Count = (formData.content.match(/^##\s/gm) || []).length;
      if (h2Count >= 2) {
        score += 5;
      } else if (h2Count === 0) {
        suggestions.push('Add H2 headings (##) to structure your content.');
      }

      // Keyword density
      if (formData.focusKeyword && wordCount > 0) {
        const keywordCount = (formData.content.toLowerCase().match(new RegExp(formData.focusKeyword.toLowerCase(), 'g')) || []).length;
        const density = (keywordCount / wordCount) * 100;
        if (density >= 0.5 && density <= 2) {
          score += 10;
        } else if (keywordCount === 0) {
          suggestions.push(`Focus keyword "${formData.focusKeyword}" doesn't appear in content.`);
        } else if (density > 2) {
          suggestions.push(`Keyword density (${density.toFixed(1)}%) is too high. Aim for 0.5-2%.`);
        }
      }
    } else {
      suggestions.push('Add content to your post.');
    }

    // Media (15 points)
    if (formData.featuredImage) {
      score += 10;
      if (formData.featuredImage.alt) {
        score += 5;
      } else {
        suggestions.push('Add alt text to featured image for SEO and accessibility.');
      }
    } else {
      suggestions.push('Add a featured image to improve engagement.');
    }

    // Organization (10 points)
    if (formData.categoryId) {
      score += 5;
    } else {
      suggestions.push('Assign a category to organize your content.');
    }

    if (formData.tags.length > 0) {
      score += 5;
      if (formData.tags.length > 10) {
        suggestions.push('You have many tags. Limit to 5-10 most relevant.');
      }
    } else {
      suggestions.push('Add 3-5 relevant tags to improve discoverability.');
    }

    setSeoAnalysis({
      seoScore: Math.min(100, score),
      readabilityScore: 65, // Simplified
      suggestions
    });
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Left Column - Form Fields */}
      <div className="lg:col-span-2 space-y-6">
        {/* Focus Keyword */}
        <div>
          <label className="block text-sm font-medium text-gray-900 mb-2">
            Focus Keyword
          </label>
          <input
            type="text"
            value={formData.focusKeyword}
            onChange={(e) => setFormData({ ...formData, focusKeyword: e.target.value })}
            placeholder="e.g., React Hooks, SEO Best Practices"
            className="w-full px-4 py-2 border border-gray-300 rounded-lg
                     bg-white text-gray-900
                     focus:ring-2 focus:ring-blue-500 focus:border-transparent
                     placeholder-gray-400"
          />
          <p className="mt-1 text-sm text-gray-500">
            Primary keyword you want to rank for
          </p>
        </div>

        {/* Meta Description */}
        <MetaDescriptionInput
          value={formData.metaDescription}
          onChange={(value) => setFormData({ ...formData, metaDescription: value })}
          focusKeyword={formData.focusKeyword}
        />

        {/* Open Graph Title */}
        <div>
          <label className="block text-sm font-medium text-gray-900 mb-2">
            Open Graph Title (Optional)
          </label>
          <input
            type="text"
            value={formData.ogTitle}
            onChange={(e) => setFormData({ ...formData, ogTitle: e.target.value })}
            placeholder={formData.title || "Defaults to post title"}
            maxLength={70}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg
                     bg-white text-gray-900
                     focus:ring-2 focus:ring-blue-500 focus:border-transparent
                     placeholder-gray-400"
          />
          <p className="mt-1 text-sm text-gray-500">
            {formData.ogTitle?.length || 0} / 70 characters - Used for social media shares
          </p>
        </div>

        {/* Open Graph Description */}
        <div>
          <label className="block text-sm font-medium text-gray-900 mb-2">
            Open Graph Description (Optional)
          </label>
          <textarea
            value={formData.ogDescription}
            onChange={(e) => setFormData({ ...formData, ogDescription: e.target.value })}
            placeholder={formData.metaDescription || "Defaults to meta description"}
            rows={2}
            maxLength={200}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg
                     bg-white text-gray-900
                     focus:ring-2 focus:ring-blue-500 focus:border-transparent
                     placeholder-gray-400 resize-none"
          />
          <p className="mt-1 text-sm text-gray-500">
            {formData.ogDescription?.length || 0} / 200 characters
          </p>
        </div>

        {/* Canonical URL */}
        <div>
          <label className="block text-sm font-medium text-gray-900 mb-2">
            Canonical URL (Optional)
          </label>
          <input
            type="url"
            value={formData.canonicalUrl}
            onChange={(e) => setFormData({ ...formData, canonicalUrl: e.target.value })}
            placeholder="https://example.com/original-post"
            className="w-full px-4 py-2 border border-gray-300 rounded-lg
                     bg-white text-gray-900
                     focus:ring-2 focus:ring-blue-500 focus:border-transparent
                     placeholder-gray-400"
          />
          <p className="mt-1 text-sm text-gray-500">
            Use if this content was published elsewhere first
          </p>
        </div>

        {/* Open Graph Image Preview */}
        <OGImagePreview
          title={formData.ogTitle || formData.title}
          description={formData.ogDescription || formData.metaDescription}
          imageUrl={formData.featuredImage?.url}
          ogImageUrl={formData.ogImageUrl}
          author={userProfile?.full_name || ""}
          category={formData.category?.name || ""}
          onImageGenerated={(ogData) => {
            // Update form data with generated OG image URL
            setFormData({ ...formData, ogImageUrl: ogData.url });
          }}
        />
      </div>

      {/* Right Column - SEO Score */}
      <div className="lg:col-span-1">
        <div className="sticky top-24">
          <SeoScoreGauge

            score={seoAnalysis.seoScore}
            suggestions={seoAnalysis.suggestions}
          />
        </div>
      </div>
    </div>
  );
}
