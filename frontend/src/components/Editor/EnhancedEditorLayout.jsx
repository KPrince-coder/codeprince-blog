import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Save, Send, Eye, FileText, Settings, Sparkles, PanelRightClose, PanelRightOpen } from 'lucide-react';
import { useToast } from '../../contexts/ToastContext';
import { postsApi } from '../../api/client';

// Tab Components
import ContentTab from './tabs/ContentTab';
import SeoTab from './tabs/SeoTab';
import SettingsTab from './tabs/SettingsTab';

// AI Components
import AgentSelector from './AI/AgentSelector';
import SeoPanel from './AI/SeoPanel';
import ReviewPanel from './AI/ReviewPanel';
import DraftPanel from './AI/DraftPanel';

// Preview Modal
import PreviewModal from './PreviewModal';

/**
 * EnhancedEditorLayout
 * Main container for the enhanced blog post editor with tabbed interface and AI sidebar
 */
export default function EnhancedEditorLayout() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { showToast } = useToast();
  
  const [activeTab, setActiveTab] = useState('content');
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [showAiSidebar, setShowAiSidebar] = useState(true);
  const [activeAgent, setActiveAgent] = useState('creator');
  const [showPreview, setShowPreview] = useState(false);

  const [formData, setFormData] = useState({
    // Core content
    title: '',
    slug: '',
    content: '',
    excerpt: '',
    
    // SEO
    metaDescription: '',
    focusKeyword: '',
    
    // Media
    featuredImage: null, // {url, alt, storagePath}
    
    // Open Graph
    ogTitle: '',
    ogDescription: '',
    ogImageUrl: '',
    twitterCardType: 'summary_large_image',
    
    // Organization
    categoryId: null,
    tags: [],
    canonicalUrl: '',
    
    // Publishing
    published: false,
    scheduledAt: null,
    visibility: 'public',
    password: null,
    enableComments: true,
    enableToc: false,
  });

  // SEO analysis state
  const [seoAnalysis, setSeoAnalysis] = useState({
    seoScore: 0,
    readabilityScore: 0,
    suggestions: []
  });

  // Load existing post if editing
  useEffect(() => {
    if (id) {
      loadPost();
    }
  }, [id]);

  const loadPost = async () => {
    try {
      setLoading(true);
      const post = await postsApi.getById(id);
      
      setFormData({
        title: post.title || '',
        slug: post.slug || '',
        content: post.content || '',
        excerpt: post.excerpt || '',
        metaDescription: post.meta_description || '',
        focusKeyword: post.focus_keyword || '',
        featuredImage: post.featured_image_url ? {
          url: post.featured_image_url,
          alt: post.featured_image_alt || '',
          storagePath: post.featured_image_path || null
        } : null,
        ogTitle: post.og_title || '',
        ogDescription: post.og_description || '',
        ogImageUrl: post.og_image_url || '',
        twitterCardType: post.twitter_card_type || 'summary_large_image',
        categoryId: post.category_id || null,
        tags: post.tags || [],
        canonicalUrl: post.canonical_url || '',
        published: post.published || false,
        scheduledAt: post.scheduled_at || null,
        visibility: post.visibility || 'public',
        password: null, // Don't load password for security
        enableComments: post.enable_comments ?? true,
        enableToc: post.enable_toc ?? false,
      });
    } catch (error) {
      console.error('Failed to load post:', error);
      showToast('Failed to load post. Please try again.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async (publish = false) => {
    try {
      setSaving(true);

      // Prepare post data
      const postData = {
        title: formData.title,
        slug: formData.slug,
        content: formData.content,
        excerpt: formData.excerpt,
        meta_description: formData.metaDescription,
        focus_keyword: formData.focusKeyword,
        featured_image_url: formData.featuredImage?.url || null,
        featured_image_path: formData.featuredImage?.storagePath || null,
        featured_image_alt: formData.featuredImage?.alt || null,
        og_title: formData.ogTitle || formData.title,
        og_description: formData.ogDescription || formData.metaDescription,
        og_image_url: formData.ogImageUrl || formData.featuredImage?.url || null,
        twitter_card_type: formData.twitterCardType,
        category_id: formData.categoryId,
        tag_ids: formData.tags.map(tag => tag.id),
        canonical_url: formData.canonicalUrl,
        published: publish,
        scheduled_at: formData.scheduledAt,
        visibility: formData.visibility,
        password: formData.visibility === 'password' ? formData.password : null,
        enable_comments: formData.enableComments,
        enable_toc: formData.enableToc,
      };

      let result;
      if (id) {
        result = await postsApi.update(id, postData);
        showToast(`Post ${publish ? 'published' : 'saved'} successfully!`, 'success');
      } else {
        result = await postsApi.create(postData);
        showToast(`Post ${publish ? 'published' : 'created'} successfully!`, 'success');
        navigate(`/admin/editor/${result.id}`);
      }
    } catch (error) {
      console.error('Failed to save post:', error);
      showToast('Failed to save post. Please try again.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDraftApply = (text) => {
    if (text.length < 100) {
      setFormData(prev => ({ ...prev, title: text }));
    } else {
      setFormData(prev => ({ ...prev, content: prev.content + '\n\n' + text }));
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-100">
        <div className="animate-spin h-12 w-12 border-4 border-blue-500 border-t-transparent rounded-full" />
      </div>
    );
  }

  const tabs = [
    { id: 'content', label: 'Content', icon: FileText },
    { id: 'seo', label: 'SEO', icon: Sparkles },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 sticky top-0 z-20 shadow-sm">
        <div className="w-full px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Title */}
            <div className="flex-1 min-w-0">
              <h1 className="text-xl font-semibold text-gray-900 truncate">
                {id ? 'Edit Post' : 'New Post'}
              </h1>
            </div>

            {/* Actions */}
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setShowPreview(true)}
                className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg transition-colors flex items-center gap-2"
              >
                <Eye size={16} />
                Preview
              </button>
              
              <button
                type="button"
                onClick={() => handleSave(false)}
                disabled={saving}
                className="px-4 py-2 bg-gray-200 text-gray-900 hover:bg-gray-300 rounded-lg transition-colors
                         flex items-center gap-2 disabled:opacity-50"
              >
                <Save size={16} />
                {saving ? 'Saving...' : 'Save Draft'}
              </button>
              
              <button
                type="button"
                onClick={() => handleSave(true)}
                disabled={saving}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg
                         transition-colors flex items-center gap-2 disabled:opacity-50"
              >
                <Send size={16} />
                {saving ? 'Publishing...' : 'Publish'}
              </button>

              {/* AI Sidebar Toggle */}
              <button
                type="button"
                onClick={() => setShowAiSidebar(!showAiSidebar)}
                className={`p-2 rounded-lg transition-colors ${
                  showAiSidebar 
                    ? 'bg-blue-100 text-blue-600' 
                    : 'text-gray-500 hover:bg-gray-100'
                }`}
                title="Toggle AI Assistant"
              >
                {showAiSidebar ? <PanelRightOpen size={20} /> : <PanelRightClose size={20} />}
              </button>
            </div>
          </div>

          {/* Tabs */}
          <div className="flex gap-1 -mb-px">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 px-6 py-3 border-b-2 font-medium text-sm
                           transition-colors ${
                             activeTab === tab.id
                               ? 'border-blue-600 text-blue-600'
                               : 'border-transparent text-gray-500 hover:text-gray-700'
                           }`}
                >
                  <Icon size={16} />
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex overflow-hidden">
        {/* Editor Content */}
        <div className="flex-1 overflow-y-auto">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            {activeTab === 'content' && (
              <ContentTab formData={formData} setFormData={setFormData} />
            )}
            {activeTab === 'seo' && (
              <SeoTab 
                formData={formData} 
                setFormData={setFormData}
                seoAnalysis={seoAnalysis}
                setSeoAnalysis={setSeoAnalysis}
              />
            )}
            {activeTab === 'settings' && (
              <SettingsTab formData={formData} setFormData={setFormData} />
            )}
          </div>
        </div>

        {/* AI Sidebar */}
        {showAiSidebar && (
          <div className="w-96 bg-white border-l border-gray-200 flex flex-col shadow-xl z-10">
            <div className="p-4 border-b border-gray-200 bg-gradient-to-r from-blue-600 to-blue-500">
              <h2 className="font-bold text-white mb-1 flex items-center gap-2">
                <Sparkles size={18} />
                AI Command Center
              </h2>
              <p className="text-xs text-blue-100">Your intelligent writing assistant</p>
            </div>
            
            <div className="p-4 flex-1 overflow-y-auto">
              <AgentSelector activeAgent={activeAgent} onSelect={setActiveAgent} />
              
              <div className="mt-6">
                {activeAgent === 'seo' && <SeoPanel content={formData.content} />}
                {activeAgent === 'reviewer' && <ReviewPanel content={formData.content} />}
                {activeAgent === 'creator' && <DraftPanel onApply={handleDraftApply} />}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Preview Modal */}
      <PreviewModal
        isOpen={showPreview}
        onClose={() => setShowPreview(false)}
        title={formData.title}
        content={formData.content}
      />
    </div>
  );
}
