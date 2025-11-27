import { useState, useEffect } from 'react';
import { ExternalLink, RefreshCw, Loader2, Share2, Globe } from 'lucide-react';
import { ogImagesApi } from '../../api/ogImages';

/**
 * OGImagePreview Component
 * Shows realistic platform-specific previews of how the post will appear when shared
 */
export default function OGImagePreview({ 
  title, 
  description, 
  imageUrl,
  ogImageUrl,
  author = '',
  category = '',
  siteUrl = window.location.origin,
  className = '',
  onImageGenerated = null
}) {
  // Initialize with saved OG image URL if available, otherwise use featured image
  const [previewUrl, setPreviewUrl] = useState(ogImageUrl || imageUrl);
  // Enable auto-generate if there's a saved OG image URL
  const [useAutoGenerate, setUseAutoGenerate] = useState(!!ogImageUrl);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState(null);
  const [templates, setTemplates] = useState([]);
  const [selectedTemplate, setSelectedTemplate] = useState('modern-blue');
  const [loadingTemplates, setLoadingTemplates] = useState(false);
  const [showTemplateSelector, setShowTemplateSelector] = useState(false);
  const [selectedPlatform, setSelectedPlatform] = useState('facebook');
  const [imageSource, setImageSource] = useState('auto'); // 'auto', 'featured', 'template'

  // Load templates on mount
  useEffect(() => {
    loadTemplates();
  }, []);

  // Update preview when relevant props change
  useEffect(() => {
    if (useAutoGenerate && title) {
      // Auto-generate is on and we have a title - regenerate
      // This will update the preview with the current template/image source selection
      generateOGImage();
    } else if (ogImageUrl) {
      // If auto-generate is off but there's a saved OG image URL, show it
      setPreviewUrl(ogImageUrl);
    } else if (!useAutoGenerate) {
      // If auto-generate is off and no saved OG image, show featured image
      setPreviewUrl(imageUrl);
    }
  }, [title, author, category, imageUrl, useAutoGenerate, selectedTemplate, imageSource]);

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
      // Determine which image to use based on user selection
      let backgroundImage = undefined;
      if (imageSource === 'featured' && imageUrl) {
        backgroundImage = imageUrl;
      } else if (imageSource === 'auto') {
        // Auto mode: use featured if available, else template
        backgroundImage = imageUrl || undefined;
      }
      // If imageSource === 'template', leave backgroundImage as undefined to use template

      const response = await ogImagesApi.generate({
        title: title.substring(0, 60),
        featured_image_url: backgroundImage,
        author_name: author || undefined,
        category: category || undefined,
        template: selectedTemplate,
      });

      console.log('OG Image generated:', response);
      setPreviewUrl(response.url);
      
      if (onImageGenerated) {
        onImageGenerated(response);
      }
    } catch (err) {
      console.error('Failed to generate OG image:', err);
      
      if (imageUrl) {
        setError('Featured image failed to load. Trying with template...');
        try {
          const fallbackResponse = await ogImagesApi.generate({
            title: title.substring(0, 60),
            author_name: author || undefined,
            category: category || undefined,
            template: selectedTemplate,
          });
          
          setPreviewUrl(fallbackResponse.url);
          setError(null);
          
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

  const siteDomain = siteUrl.replace(/^https?:\/\//, '').replace(/\/$/, '');

  // Platform-specific preview components
  const FacebookPreview = () => (
    <div className="border border-gray-300 rounded-lg overflow-hidden bg-white shadow-sm hover:shadow-md transition-shadow">
      {/* User Info Bar (simulated) */}
      <div className="p-3 border-b border-gray-200">
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center">
            <span className="text-white font-semibold text-sm">
              {author ? author.charAt(0).toUpperCase() : 'A'}
            </span>
          </div>
          <div className="flex-1">
            <p className="text-sm font-semibold text-gray-900">{author || 'Author Name'}</p>
            <div className="flex items-center gap-1 text-xs text-gray-500">
              <span>Just now</span>
              <span>·</span>
              <Globe size={12} />
            </div>
          </div>
        </div>
        <p className="mt-2 text-sm text-gray-800">Check out this article!</p>
      </div>

      {/* Link Preview Card */}
      <div className="border-t border-gray-200">
        {previewUrl && (
          <div className="relative aspect-[1.91/1] bg-gray-100">
            <img
              src={previewUrl}
              alt="Post preview"
              className="w-full h-full object-cover"
              onError={(e) => {
                e.target.src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="1200" height="630"%3E%3Crect fill="%23e5e7eb" width="1200" height="630"/%3E%3C/svg%3E';
              }}
            />
          </div>
        )}
        <div className="p-3 bg-gray-50 border-t border-gray-200">
          <p className="text-xs text-gray-500 uppercase mb-1">{siteDomain}</p>
          <h4 className="text-base font-semibold text-gray-900 mb-1 line-clamp-2">
            {title || 'Your Post Title'}
          </h4>
          <p className="text-sm text-gray-600 line-clamp-2">
            {truncateText(description || 'Your meta description will appear here', 130)}
          </p>
        </div>
      </div>

      {/* Interaction Bar (simulated) */}
      <div className="px-3 py-2 border-t border-gray-200 flex items-center justify-between text-xs text-gray-500">
        <div className="flex items-center gap-4">
          <button className="hover:underline">Like</button>
          <button className="hover:underline">Comment</button>
          <button className="hover:underline">Share</button>
        </div>
      </div>
    </div>
  );

  const TwitterPreview = () => (
    <div className="border border-gray-200 rounded-2xl overflow-hidden bg-white shadow-sm hover:shadow-md transition-shadow">
      {/* Tweet Header */}
      <div className="p-4">
        <div className="flex gap-3">
          <div className="w-12 h-12 rounded-full bg-gradient-to-br from-sky-400 to-sky-500 flex items-center justify-center flex-shrink-0">
            <span className="text-white font-bold">
              {author ? author.charAt(0).toUpperCase() : 'A'}
            </span>
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-1">
              <p className="font-bold text-gray-900">{author || 'Author Name'}</p>
              <svg className="w-4 h-4 text-sky-500" viewBox="0 0 24 24" fill="currentColor">
                <path d="M22.5 12.5c0-1.58-.875-2.95-2.148-3.6.154-.435.238-.905.238-1.4 0-2.21-1.71-3.998-3.818-3.998-.47 0-.92.084-1.336.25C14.818 2.415 13.51 1.5 12 1.5s-2.816.917-3.437 2.25c-.415-.165-.866-.25-1.336-.25-2.11 0-3.818 1.79-3.818 4 0 .494.083.964.237 1.4-1.272.65-2.147 2.018-2.147 3.6 0 1.495.782 2.798 1.942 3.486-.02.17-.032.34-.032.514 0 2.21 1.708 4 3.818 4 .47 0 .92-.086 1.335-.25.62 1.334 1.926 2.25 3.437 2.25 1.512 0 2.818-.916 3.437-2.25.415.163.865.248 1.336.248 2.11 0 3.818-1.79 3.818-4 0-.174-.012-.344-.033-.513 1.158-.687 1.943-1.99 1.943-3.484z"/>
              </svg>
              <span className="text-gray-500">@{(author || 'author').toLowerCase().replace(/\s+/g, '')}</span>
              <span className="text-gray-500">· 1m</span>
            </div>
            <p className="text-[15px] text-gray-900 mt-1 mb-3">
              Just published: {truncateText(title || 'Your Post Title', 80)} 
            </p>
          </div>
        </div>
      </div>

      {/* Card Preview */}
      {previewUrl && (
        <div className="border border-gray-200 rounded-2xl overflow-hidden mx-4 mb-4">
          <div className="relative aspect-[1.91/1] bg-gray-100">
            <img
              src={previewUrl}
              alt="Post preview"
              className="w-full h-full object-cover"
              onError={(e) => {
                e.target.src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="1200" height="630"%3E%3Crect fill="%23e5e7eb" width="1200" height="630"/%3E%3C/svg%3E';
              }}
            />
          </div>
          <div className="p-3 border-t border-gray-200">
            <p className="text-xs text-gray-500 mb-1">{siteDomain}</p>
            <h4 className="text-[15px] font-semibold text-gray-900 line-clamp-2">
              {title || 'Your Post Title'}
            </h4>
          </div>
        </div>
      )}

      {/* Interaction Bar */}
      <div className="px-4 py-2 flex items-center justify-between text-gray-500">
        <div className="flex items-center gap-8">
          <button className="flex items-center gap-2 hover:text-sky-500 transition-colors">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
            </svg>
          </button>
          <button className="flex items-center gap-2 hover:text-green-500 transition-colors">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
          </button>
          <button className="flex items-center gap-2 hover:text-red-500 transition-colors">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
            </svg>
          </button>
          <button className="flex items-center gap-2 hover:text-sky-500 transition-colors">
            <Share2 size={18} />
          </button>
        </div>
      </div>
    </div>
  );

  const LinkedInPreview = () => (
    <div className="border border-gray-300 rounded-lg overflow-hidden bg-white shadow-sm hover:shadow-md transition-shadow">
      {/* User Info */}
      <div className="p-4 border-b border-gray-200">
        <div className="flex items-start gap-3">
          <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-700 to-blue-800 flex items-center justify-center flex-shrink-0">
            <span className="text-white font-semibold">
              {author ? author.charAt(0).toUpperCase() : 'A'}
            </span>
          </div>
          <div className="flex-1">
            <p className="font-semibold text-sm text-gray-900">{author || 'Author Name'}</p>
            <p className="text-xs text-gray-600">Content Writer | Digital Marketing</p>
            <p className="text-xs text-gray-500 mt-0.5">1m · 🌐</p>
          </div>
        </div>
        <p className="mt-3 text-sm text-gray-800 leading-relaxed">
          Excited to share my latest article on {category || 'this topic'}! 
          {description && <span className="block mt-1 text-gray-600">{truncateText(description, 100)}</span>}
        </p>
      </div>

      {/* Article Card */}
      <div className="border-t border-gray-200">
        {previewUrl && (
          <div className="relative aspect-[1.91/1] bg-gray-100">
            <img
              src={previewUrl}
              alt="Post preview"
              className="w-full h-full object-cover"
              onError={(e) => {
                e.target.src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="1200" height="630"%3E%3Crect fill="%23e5e7eb" width="1200" height="630"/%3E%3C/svg%3E';
              }}
            />
          </div>
        )}
        <div className="p-3 bg-gray-50">
          <h4 className="text-base font-semibold text-gray-900 mb-1 line-clamp-2">
            {title || 'Your Post Title'}
          </h4>
          <p className="text-xs text-gray-500">{siteDomain}</p>
        </div>
      </div>

      {/* Interaction Bar */}
      <div className="px-4 py-2 border-t border-gray-200 flex items-center justify-between">
        <div className="flex items-center gap-1 text-xs text-gray-600">
          <div className="flex -space-x-2">
            <div className="w-6 h-6 rounded-full bg-blue-500 border-2 border-white"></div>
            <div className="w-6 h-6 rounded-full bg-green-500 border-2 border-white"></div>
            <div className="w-6 h-6 rounded-full bg-orange-500 border-2 border-white"></div>
          </div>
          <span className="ml-1">42</span>
        </div>
        <div className="text-xs text-gray-500">3 comments</div>
      </div>
      <div className="px-2 pb-2 flex items-center justify-around border-t border-gray-200 pt-1">
        <button className="flex items-center gap-1 px-3 py-2 hover:bg-gray-100 rounded text-gray-600 text-sm font-medium">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 10h4.764a2 2 0 011.789 2.894l-3.5 7A2 2 0 0115.263 21h-4.017c-.163 0-.326-.02-.485-.06L7 20m7-10V5a2 2 0 00-2-2h-.095c-.5 0-.905.405-.905.905 0 .714-.211 1.412-.608 2.006L7 11v9m7-10h-2M7 20H5a2 2 0 01-2-2v-6a2 2 0 012-2h2.5" />
          </svg>
          <span>Like</span>
        </button>
        <button className="flex items-center gap-1 px-3 py-2 hover:bg-gray-100 rounded text-gray-600 text-sm font-medium">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
          </svg>
          <span>Comment</span>
        </button>
        <button className="flex items-center gap-1 px-3 py-2 hover:bg-gray-100 rounded text-gray-600 text-sm font-medium">
          <Share2 size={18} />
          <span>Share</span>
        </button>
      </div>
    </div>
  );

  const WhatsAppPreview = () => (
    <div className="bg-[#e5ddd5] p-4 rounded-lg">
      <div className="bg-white rounded-lg shadow-sm max-w-md">
        <div className="p-3 border-b border-gray-200">
          <p className="text-xs text-gray-500">{siteDomain}</p>
        </div>
        {previewUrl && (
          <div className="relative aspect-[1.91/1] bg-gray-100">
            <img
              src={previewUrl}
              alt="Post preview"
              className="w-full h-full object-cover"
              onError={(e) => {
                e.target.src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="1200" height="630"%3E%3Crect fill="%23e5e7eb" width="1200" height="630"/%3E%3C/svg%3E';
              }}
            />
          </div>
        )}
        <div className="p-3">
          <h4 className="text-sm font-semibold text-gray-900 mb-1 line-clamp-2">
            {title || 'Your Post Title'}
          </h4>
          <p className="text-xs text-gray-600 line-clamp-2">
            {truncateText(description || 'Your meta description', 100)}
          </p>
        </div>
        <div className="px-3 pb-3">
          <a href="#" className="text-xs text-[#25D366] hover:underline flex items-center gap-1">
            <ExternalLink size={12} />
            {siteDomain}
          </a>
        </div>
      </div>
      <p className="text-xs text-gray-600 mt-2 text-center">Preview in WhatsApp/Telegram</p>
    </div>
  );

  const SlackPreview = () => (
    <div className="border border-gray-300 rounded-lg overflow-hidden bg-white shadow-sm">
      <div className="p-3 bg-gray-50 border-b border-gray-200">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded bg-gradient-to-br from-purple-500 to-purple-600 flex items-center justify-center">
            <span className="text-white font-bold text-xs">
              {author ? author.charAt(0).toUpperCase() : 'A'}
            </span>
          </div>
          <div>
            <p className="text-sm font-semibold text-gray-900">{author || 'Author Name'}</p>
            <p className="text-xs text-gray-500">1:23 PM</p>
          </div>
        </div>
        <p className="mt-2 text-sm text-gray-800">Check this out!</p>
      </div>
      
      <div className="p-3 border-l-4 border-blue-500 bg-gray-50">
        <div className="flex gap-3">
          {previewUrl && (
            <div className="w-20 h-20 flex-shrink-0 rounded overflow-hidden bg-gray-200">
              <img
                src={previewUrl}
                alt="Post preview"
                className="w-full h-full object-cover"
                onError={(e) => {
                  e.target.src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="80" height="80"%3E%3Crect fill="%23e5e7eb" width="80" height="80"/%3E%3C/svg%3E';
                }}
              />
            </div>
          )}
          <div className="flex-1 min-w-0">
            <h4 className="text-sm font-semibold text-blue-600 hover:underline mb-1 line-clamp-2">
              {title || 'Your Post Title'}
            </h4>
            <p className="text-xs text-gray-600 line-clamp-2">
              {truncateText(description || 'Your meta description', 100)}
            </p>
            <p className="text-xs text-gray-500 mt-1">{siteDomain}</p>
          </div>
        </div>
      </div>
    </div>
  );

  const renderPlatformPreview = () => {
    switch (selectedPlatform) {
      case 'facebook':
        return <FacebookPreview />;
      case 'twitter':
        return <TwitterPreview />;
      case 'linkedin':
        return <LinkedInPreview />;
      case 'whatsapp':
        return <WhatsAppPreview />;
      case 'slack':
        return <SlackPreview />;
      default:
        return <FacebookPreview />;
    }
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
        </div>
      )}

      {/* Image Source Selector - Only show when auto-generate is enabled */}
      {useAutoGenerate && (
        <div className="mb-4 p-4 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg border border-blue-200">
          <div className="flex items-center justify-between mb-3">
            <label className="text-sm font-semibold text-gray-900">
              OG Image Background
            </label>
            <span className="text-xs text-gray-500">
              {imageSource === 'auto' && 'Auto-select'}
              {imageSource === 'featured' && imageUrl && 'Using featured image'}
              {imageSource === 'template' && 'Using template'}
            </span>
          </div>
          
          {/* Segmented Control */}
          <div className="grid grid-cols-3 gap-2 p-1 bg-white rounded-lg border border-gray-200">
            <button
              type="button"
              onClick={() => setImageSource('auto')}
              className={`px-3 py-2 text-sm font-medium rounded-md transition-all ${
                imageSource === 'auto'
                  ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md'
                  : 'text-gray-700 hover:bg-gray-50'
              }`}
            >
              <div className="flex flex-col items-center gap-1">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
                <span className="text-xs">Auto</span>
              </div>
            </button>
            
            <button
              type="button"
              onClick={() => setImageSource('featured')}
              disabled={!imageUrl}
              className={`px-3 py-2 text-sm font-medium rounded-md transition-all ${
                imageSource === 'featured'
                  ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md'
                  : imageUrl 
                    ? 'text-gray-700 hover:bg-gray-50' 
                    : 'text-gray-400 cursor-not-allowed opacity-50'
              }`}
              title={!imageUrl ? 'No featured image available' : 'Use featured image'}
            >
              <div className="flex flex-col items-center gap-1">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
                <span className="text-xs">Featured</span>
              </div>
            </button>
            
            <button
              type="button"
              onClick={() => setImageSource('template')}
              className={`px-3 py-2 text-sm font-medium rounded-md transition-all ${
                imageSource === 'template'
                  ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md'
                  : 'text-gray-700 hover:bg-gray-50'
              }`}
            >
              <div className="flex flex-col items-center gap-1">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 5a1 1 0 011-1h14a1 1 0 011 1v2a1 1 0 01-1 1H5a1 1 0 01-1-1V5zM4 13a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H5a1 1 0 01-1-1v-6zM16 13a1 1 0 011-1h2a1 1 0 011 1v6a1 1 0 01-1 1h-2a1 1 0 01-1-1v-6z" />
                </svg>
                <span className="text-xs">Template</span>
              </div>
            </button>
          </div>

          {/* Helper Text */}
          <p className="mt-2 text-xs text-gray-600">
            {imageSource === 'auto' && '💡 Automatically uses featured image if available, otherwise template'}
            {imageSource === 'featured' && imageUrl && '🖼️ Your featured image will be used as the background'}
            {imageSource === 'featured' && !imageUrl && '⚠️ Please upload a featured image first'}
            {imageSource === 'template' && '🎨 A Cloudinary template will be used as the background'}
          </p>
        </div>
      )}

      {/* Template Selector - Show when template mode is selected */}
      {useAutoGenerate && (imageSource === 'template' || imageSource === 'auto') && (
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

      {/* Platform Tabs */}
      <div className="mb-4 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setSelectedPlatform('facebook')}
          className={`px-4 py-2 text-sm font-medium rounded-lg transition-all ${
            selectedPlatform === 'facebook'
              ? 'bg-blue-600 text-white shadow-md'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
        >
          Facebook
        </button>
        <button
          type="button"
          onClick={() => setSelectedPlatform('twitter')}
          className={`px-4 py-2 text-sm font-medium rounded-lg transition-all ${
            selectedPlatform === 'twitter'
              ? 'bg-sky-500 text-white shadow-md'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
        >
          𝕏 (Twitter)
        </button>
        <button
          type="button"
          onClick={() => setSelectedPlatform('linkedin')}
          className={`px-4 py-2 text-sm font-medium rounded-lg transition-all ${
            selectedPlatform === 'linkedin'
              ? 'bg-blue-700 text-white shadow-md'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
        >
          LinkedIn
        </button>
        <button
          type="button"
          onClick={() => setSelectedPlatform('whatsapp')}
          className={`px-4 py-2 text-sm font-medium rounded-lg transition-all ${
            selectedPlatform === 'whatsapp'
              ? 'bg-[#25D366] text-white shadow-md'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
        >
          WhatsApp
        </button>
        <button
          type="button"
          onClick={() => setSelectedPlatform('slack')}
          className={`px-4 py-2 text-sm font-medium rounded-lg transition-all ${
            selectedPlatform === 'slack'
              ? 'bg-purple-600 text-white shadow-md'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
        >
          Slack
        </button>
      </div>

      {/* Platform Preview */}
      <div className="mb-4">
        {renderPlatformPreview()}
      </div>

      {/* Info */}
      {useAutoGenerate && (
        <div className="p-3 bg-gray-50 rounded-lg">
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
