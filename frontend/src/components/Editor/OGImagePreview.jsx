import { useState, useEffect } from 'react';
import { ExternalLink, RefreshCw, Loader2 } from 'lucide-react';
import { ogImagesApi } from '../../api/ogImages';

/**
 * OGImagePreview Component
 * Shows preview of how the post will appear when shared on social media
 * Generates OG images via backend API with proper text overlays
 */
export default function OGImagePreview({ 
  title, 
  description, 
  imageUrl,
  author = '',
  category = '',
  siteUrl = window.location.origin,
  className = '',
  onImageGenerated = null
}) {
  const [previewUrl, setPreviewUrl] = useState(imageUrl);
  const [useAutoGenerate, setUseAutoGenerate] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState(null);
  const [templates, setTemplates] = useState([]);
  const [selectedTemplate, setSelectedTemplate] = useState('modern-blue');
  const [loadingTemplates, setLoadingTemplates] = useState(false);
  const [showTemplateSelector, setShowTemplateSelector] = useState(false);
  const [selectedPlatform, setSelectedPlatform] = useState('facebook'); // facebook, twitter, linkedin

  // Load templates on mount
  useEffect(() => {
    loadTemplates();
  }, []);

  useEffect(() => {
    if (useAutoGenerate && title) {
      generateOGImage();
    } else {
      setPreviewUrl(imageUrl);
    }
  }, [title, author, category, imageUrl, useAutoGenerate, selectedTemplate]);

  const loadTemplates = async () => {
    setLoadingTemplates(true);
    try {
      const templateList = await ogImagesApi.listTemplates();
      setTemplates(templateList);
    } catch (err) {
      console.error('Failed to load templates:', err);
    } finally {
      setLoadingTemplates(false);
    }
  };

  const generateOGImage = async () => {
    if (!title) {
      setError('Title is required to generate OG image');
      return;
    }

    setIsGenerating(true);
    setError(null);

    try {
      const response = await ogImagesApi.generate({
        title: title.substring(0, 60),
        featured_image_url: imageUrl || undefined,
        author_name: author || undefined,
        category: category || undefined,
        template: selectedTemplate, // Use selected template
      });

      console.log('OG Image generated:', response);
      setPreviewUrl(response.url);
      
      // Notify parent component and save to formData
      if (onImageGenerated) {
        onImageGenerated(response);
      }
      
      // Important: Ensure the generated OG image is saved
      // The parent component should handle saving to formData.ogImageUrl
    } catch (err) {
      console.error('Failed to generate OG image:', err);
      
      // If failed with featured image, try with template as fallback
      if (imageUrl) {
        setError('Featured image failed to load. Trying with template...');
        try {
          const fallbackResponse = await ogImagesApi.generate({
            title: title.substring(0, 60),
            // Don't include featured_image_url
            author_name: author || undefined,
            category: category || undefined,
            template: selectedTemplate,
          });
          
          setPreviewUrl(fallbackResponse.url);
          setError(null); // Clear error on success
          
          if (onImageGenerated) {
            onImageGenerated(fallbackResponse);
          }
        } catch (fallbackErr) {
          console.error('Fallback also failed:', fallbackErr);
          setError('Failed to generate OG image. Please try selecting a different template.');
        }
      } else {
        setError('Failed to generate OG image. Please try again or select a different template.');
      }
    } finally {
      setIsGenerating(false);
    }
  };

  const truncateText = (text, maxLength) => {
    if (!text) return '';
    return text.length > maxLength ? text.substring(0, maxLength) + '...' : text;
  };

  return (
    <div className={`bg-white rounded-lg border border-gray-200 p-6 ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-lg font-semibold text-gray-900">
            Social Media Preview
          </h3>
          <p className="text-sm text-gray-500">
            How your post will appear when shared
          </p>
        </div>
        <ExternalLink size={20} className="text-gray-400" />
      </div>

      {/* Auto-Generate Toggle */}
      <div className="mb-4 flex items-center gap-3 p-3 bg-blue-50 rounded-lg">
        <label className="flex items-center cursor-pointer flex-1">
          <input
            type="checkbox"
            checked={useAutoGenerate}
            onChange={(e) => setUseAutoGenerate(e.target.checked)}
            disabled={isGenerating}
            className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500 disabled:opacity-50"
          />
          <span className="ml-3 text-sm text-gray-700">
            Auto-generate OG image with backend API
          </span>
        </label>
        {useAutoGenerate && (
          <button
            type="button"
            onClick={generateOGImage}
            disabled={isGenerating}
            className="p-2 hover:bg-blue-100 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            title="Regenerate"
          >
            {isGenerating ? (
              <Loader2 size={16} className="text-blue-600 animate-spin" />
            ) : (
              <RefreshCw size={16} className="text-blue-600" />
            )}
          </button>
        )}
      </div>

      {/* Error Message */}
      {error && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
          <p className="text-sm text-red-600">{error}</p>
          {imageUrl && (
            <p className="text-xs text-red-500 mt-1">
              Tip: If using a featured image, make sure it's publicly accessible. You can also try using a template instead.
            </p>
          )}
        </div>
      )}

      {/* Template Selector */}
      {useAutoGenerate && !imageUrl && (
        <div className="mb-4">
          <button
            type="button"
            onClick={() => setShowTemplateSelector(!showTemplateSelector)}
            className="w-full flex items-center justify-between p-3 bg-gray-50 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium text-gray-700">
                Template: {templates.find(t => t.name === selectedTemplate)?.display_name || 'Modern Blue'}
              </span>
            </div>
            <svg
              className={`w-5 h-5 text-gray-500 transition-transform ${showTemplateSelector ? 'rotate-180' : ''}`}
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </button>

          {showTemplateSelector && (
            <div className="mt-2 p-4 bg-gray-50 rounded-lg border border-gray-200">
              <p className="text-xs text-gray-600 mb-3">
                Choose a template for your OG image background:
              </p>
              
              {loadingTemplates ? (
                <div className="flex items-center justify-center py-8">
                  <Loader2 size={24} className="text-blue-600 animate-spin" />
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-3">
                  {templates.map((template) => (
                    <button
                      key={template.name}
                      type="button"
                      onClick={() => {
                        setSelectedTemplate(template.name);
                        setShowTemplateSelector(false);
                      }}
                      className={`relative group rounded-lg overflow-hidden border-2 transition-all ${
                        selectedTemplate === template.name
                          ? 'border-blue-600 ring-2 ring-blue-200'
                          : 'border-gray-200 hover:border-blue-400'
                      }`}
                    >
                      <div className="aspect-video bg-gray-200">
                        <img
                          src={template.thumbnail_url}
                          alt={template.display_name}
                          className="w-full h-full object-cover"
                          loading="lazy"
                        />
                      </div>
                      <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                      <div className="absolute bottom-0 left-0 right-0 p-2 bg-gradient-to-t from-black/80 to-transparent">
                        <p className="text-xs font-medium text-white truncate">
                          {template.display_name}
                        </p>
                      </div>
                      {selectedTemplate === template.name && (
                        <div className="absolute top-2 right-2 bg-blue-600 text-white rounded-full p-1">
                          <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                          </svg>
                        </div>
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Preview Card */}
      <div className="border border-gray-300 rounded-lg overflow-hidden hover:shadow-lg transition-shadow">
        {/* OG Image */}
        {previewUrl ? (
          <div className="relative aspect-[1.91/1] bg-gray-200">
            <img
              src={previewUrl}
              alt="Open Graph preview"
              className="w-full h-full object-cover"
              onError={(e) => {
                // Fallback to placeholder if image fails
                e.target.src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="1200" height="630"%3E%3Crect fill="%23ddd" width="1200" height="630"/%3E%3Ctext fill="%23666" font-family="Arial" font-size="40" x="50%25" y="50%25" text-anchor="middle" dominant-baseline="middle"%3ENo Image%3C/text%3E%3C/svg%3E';
              }}
            />
            {useAutoGenerate && (
              <div className="absolute top-2 right-2 px-2 py-1 bg-blue-600 text-white text-xs rounded">
                Auto-generated
              </div>
            )}
          </div>
        ) : (
          <div className="aspect-[1.91/1] bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
            <p className="text-white text-lg font-medium">Add a featured image or enable auto-generate</p>
          </div>
        )}

        {/* Card Content */}
        <div className="p-4 bg-white">
          <div className="text-xs text-gray-500 uppercase mb-1">
            {siteUrl.replace(/^https?:\/\//, '')}
          </div>
          <h4 className="text-base font-semibold text-gray-900 mb-1 line-clamp-2">
            {truncateText(title || 'Your Post Title', 70)}
          </h4>
          <p className="text-sm text-gray-600 line-clamp-2">
            {truncateText(description || 'Your meta description will appear here', 160)}
          </p>
        </div>
      </div>

      {/* Platform Tabs */}
      <div className="mt-4 flex gap-2">
        <button
          type="button"
          onClick={() => setSelectedPlatform('facebook')}
          className={`flex-1 px-3 py-2 text-sm rounded-lg transition-colors ${
            selectedPlatform === 'facebook'
              ? 'bg-blue-600 text-white hover:bg-blue-700'
              : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
          }`}
        >
          Facebook
        </button>
        <button
          type="button"
          onClick={() => setSelectedPlatform('twitter')}
          className={`flex-1 px-3 py-2 text-sm rounded-lg transition-colors ${
            selectedPlatform === 'twitter'
              ? 'bg-sky-500 text-white hover:bg-sky-600'
              : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
          }`}
        >
          Twitter
        </button>
        <button
          type="button"
          onClick={() => setSelectedPlatform('linkedin')}
          className={`flex-1 px-3 py-2 text-sm rounded-lg transition-colors ${
            selectedPlatform === 'linkedin'
              ? 'bg-blue-700 text-white hover:bg-blue-800'
              : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
          }`}
        >
          LinkedIn
        </button>
      </div>

      {/* Info */}
      {useAutoGenerate && (
        <div className="mt-4 p-3 bg-gray-50 rounded-lg">
          <p className="text-xs text-gray-600">
            <strong>Auto-generated OG images</strong> use your post's featured image or a template with title, category, and author overlays.
            {imageUrl ? (
              <span className="block mt-1 text-blue-600">
                Using featured image as background
              </span>
            ) : (
              <span className="block mt-1">
                Using template: <strong>{templates.find(t => t.name === selectedTemplate)?.display_name || 'Modern Blue'}</strong>
              </span>
            )}
          </p>
        </div>
      )}

      {/* Loading State */}
      {isGenerating && (
        <div className="mt-4 p-3 bg-blue-50 rounded-lg flex items-center gap-2">
          <Loader2 size={16} className="text-blue-600 animate-spin" />
          <p className="text-sm text-blue-600">Generating OG image...</p>
        </div>
      )}
    </div>
  );
}
