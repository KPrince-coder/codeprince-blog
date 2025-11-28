import { ArrowLeft, Check, Clock, Eye, FileText, Save, Send, Settings, Sparkles } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { postsApi } from '../../api/client';
import { useToast } from '../../contexts/ToastContext';
import { useAuth } from '../../hooks/useAuth';
import { clearDraft, getDraftPostId, loadDraft, saveDraftPostId, useAutosave } from '../../hooks/useAutosave';
import { supabase } from '../../lib/supabase';

// Tab Components
import ContentTab from './tabs/ContentTab';
import SeoTab from './tabs/SeoTab';
import SettingsTab from './tabs/SettingsTab';

// AI Components
import AgentSelector from './AI/AgentSelector';
import DraftPanel from './AI/DraftPanel';
import ReviewPanel from './AI/ReviewPanel';
import SeoPanel from './AI/SeoPanel';

// UI Components
import DraftRestoreDialog from './DraftRestoreDialog';
import PreviewModal from './PreviewModal';
import ReadingTimeBadge from './ReadingTimeBadge';

/**
 * EnhancedEditorLayout
 * Main container for the enhanced blog post editor with tabbed interface and AI sidebar
 */
export default function EnhancedEditorLayout() {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const { profile } = useAuth(); // Get current user profile for author info
  
  const [activeTab, setActiveTab] = useState('content');
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [showAiSidebar, setShowAiSidebar] = useState(true);
  const [activeAgent, setActiveAgent] = useState('creator');
  const [showPreview, setShowPreview] = useState(false);
  const [showDraftDialog, setShowDraftDialog] = useState(false);
  const [savedDraft, setSavedDraft] = useState(null);
  
  // Track the current post ID - initialize from URL param OR localStorage
  // This ensures we maintain the ID even if the URL doesn't have it yet
  const [currentPostId, setCurrentPostId] = useState(() => {
    // Priority: URL param > localStorage > null
    if (id) return id;
    const savedId = getDraftPostId();
    return savedId || null;
  });
  
  // Use a ref to always access the latest post ID (avoids stale closures)
  const currentPostIdRef = useRef(currentPostId);

  // Keep ref in sync with state
  useEffect(() => {
    currentPostIdRef.current = currentPostId;
    // Also sync to localStorage
    saveDraftPostId(currentPostId);
  }, [currentPostId]);

  // Update post ID when URL param changes (e.g., when editing existing post)
  useEffect(() => {
    if (id && id !== currentPostId) {
      setCurrentPostId(id);
    } else if (!id && !currentPostId) {
      // If URL has no ID and we have no current post ID, we're creating a brand new post
      // Clear any stale localStorage post ID from a previous session
      saveDraftPostId(null);
    }
  }, [id, currentPostId]);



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
    category: null,
    tags: [],
    canonicalUrl: '',
    
    // Publishing
    published: false,
    enableComments: true,
    enableToc: false,
  });

  // Silent save function for autosave (no navigate, no toast)
  const handleAutoSave = async (data, shouldPublish) => {
    try {
      // Get authentication token
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        console.warn('No active session for autosave - skipping database save');
        throw new Error('No authentication session');
      }

      // Prepare post data
      const postData = {
        title: data.title,
        slug: data.slug,
        content: data.content,
        excerpt: data.excerpt,
        meta_description: data.metaDescription,
        focus_keyword: data.focusKeyword,
        featured_image_url: data.featuredImage?.url || null,
        featured_image_path: data.featuredImage?.storagePath || null,
        featured_image_alt: data.featuredImage?.alt || null,
        og_title: data.ogTitle || data.title,
        og_description: data.ogDescription || data.metaDescription,
        og_image_url: data.ogImageUrl || data.featuredImage?.url || null,
        twitter_card_type: data.twitterCardType,
        category_id: data.categoryId,
        tag_ids: data.tags.map(tag => tag.id),
        canonical_url: data.canonicalUrl,
        published: shouldPublish,
        scheduled_at: data.scheduledAt,
        visibility: data.visibility,
        password: data.visibility === 'password' ? data.password : null,
        enable_comments: data.enableComments,
        enable_toc: data.enableToc,
      };

      // Use ref to get the latest post ID (avoids stale closure)
      const targetId = currentPostIdRef.current;

      console.log('[Autosave] Current post ID:', targetId); // Debug log

      if (targetId) {
        // Update existing post
        console.log('[Autosave] Updating existing post:', targetId);
        await postsApi.update(targetId, postData, session.access_token);
      } else {
        // Create new post
        console.log('[Autosave] Creating new post');
        const result = await postsApi.create(postData, session.access_token);
        
        // Update post ID in state (which will also update ref and localStorage)
        if (result.id) {
          console.log('[Autosave] Post created with ID:', result.id);
          setCurrentPostId(result.id);
          
          // Update URL without navigation to avoid component remount
          window.history.replaceState({}, '', `/admin/editor/${result.id}`);
        }
      }
    } catch (error) {
      console.error('Autosave failed:', error);
      // Silently fail - user will still have localStorage backup
      throw error; // Let useAutosave know it failed
    }
  };

  // Autosave hook - saves formData to both database and localStorage
  const { lastSaved, isSaving } = useAutosave(formData, 5000, currentPostId, handleAutoSave);

  // SEO analysis state
  const [seoAnalysis, setSeoAnalysis] = useState({
    seoScore: 0,
    readabilityScore: 0,
    suggestions: []
  });

  // Check for saved draft on mount (only for new posts)
  useEffect(() => {
    if (!id) {
      const draft = loadDraft();
      if (draft && (draft.title || draft.content)) {
        setSavedDraft(draft);
        setShowDraftDialog(true);
      }
    }
  }, [id]);

  // Warn before leaving if there are unsaved changes
  useEffect(() => {
    const handleBeforeUnload = (e) => {
      if (formData.title || formData.content) {
        e.preventDefault();
        e.returnValue = '';
      }
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [formData.title, formData.content]);

  // Load existing post if editing
  useEffect(() => {
    if (!id) return;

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
          category: post.categories || null,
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
        toast.error('Failed to load post. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    loadPost();
  }, [id]);

  const handleSave = async (publish = false) => {
    try {
      setSaving(true);

      // Get authentication token
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        toast.error('Please log in to save your post');
        return;
      }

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

      // Use ref to get the latest post ID (avoids stale closure)
      const targetId = currentPostIdRef.current;

      let result;
      if (targetId) {
        // Update existing post
        result = await postsApi.update(targetId, postData, session.access_token);
        toast.success(publish ? 'Post published!' : 'Draft saved!');
      } else {
        // Create new post
        result = await postsApi.create(postData, session.access_token);
        
        // Update post ID in state
        if (result.id) {
          setCurrentPostId(result.id);
          // Update the URL to reflect the new post ID
          navigate(`/admin/editor/${result.id}`, { replace: true });
        }
        toast.success(publish ? 'Post published!' : 'Draft created!');
      }

      // Clear local draft after successful save
      clearDraft();

    } catch (error) {
      console.error('Save failed:', error);
      toast.error('Failed to save post. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const handleRestoreDraft = () => {
    if (savedDraft) {
      setFormData(prev => ({
        ...prev,
        title: savedDraft.title || '',
        slug: savedDraft.slug || '',
        content: savedDraft.content || '',
        excerpt: savedDraft.excerpt || '',
        metaDescription: savedDraft.metaDescription || '',
        focusKeyword: savedDraft.focusKeyword || '',
        featuredImage: savedDraft.featuredImage || null,
        ogTitle: savedDraft.ogTitle || '',
        ogDescription: savedDraft.ogDescription || '',
        categoryId: savedDraft.categoryId || null,
        tags: savedDraft.tags || [],
      }));
      toast.success('Draft restored successfully!');
    }
    
    setShowDraftDialog(false);
  };

  const handleDiscardDraft = () => {
    clearDraft();
    setCurrentPostId(null); // Clear post ID when discarding draft
    setShowDraftDialog(false);
    toast.info('Draft discarded');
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
            {/* Title with Back Button */}
            <div className="flex-1 min-w-0 flex items-center gap-3">
              <button
                type="button"
                onClick={() => navigate(-1)}
                className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
                title="Go back"
              >
                <ArrowLeft size={20} />
              </button>
              <h1 className="text-xl font-semibold text-gray-900 truncate">
                {id ? 'Edit Post' : 'New Post'}
              </h1>
              
              {/* Auto-save Indicator */}
              {(formData.title || formData.content) && (
                <div className="flex items-center gap-4">
                  {/* Reading Time Badge */}
                  <ReadingTimeBadge content={formData.content} />
                  
                  {/* Autosave Status */}
                  <div className="flex items-center gap-2 text-xs text-gray-500">
                    {isSaving ? (
                      <>
                        <Clock className="w-3.5 h-3.5 animate-pulse text-blue-500" />
                        <span>Saving...</span>
                      </>
                    ) : lastSaved ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-green-500" />
                        <span>
                          Saved {new Date(lastSaved).toLocaleTimeString([], { 
                            hour: '2-digit', 
                            minute: '2-digit' 
                          })}
                        </span>
                      </>
                    ) : null}
                  </div>
                </div>
              )}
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

              {/* AI Sidebar Toggle with Tooltip */}
              <div className="relative group">
                <button
                  type="button"
                  onClick={() => setShowAiSidebar(!showAiSidebar)}
                  className={`p-2.5 rounded-lg transition-all duration-200 relative overflow-hidden ${
                    showAiSidebar 
                      ? 'bg-gradient-to-br from-blue-600 via-blue-500 to-cyan-500 text-white shadow-lg shadow-blue-300/50' 
                      : 'text-gray-500 hover:bg-gray-100 hover:text-gray-700'
                  }`}
                  aria-label="Toggle AI Assistant"
                >
                  {/* Animated gradient overlay when active */}
                  {showAiSidebar && (
                    <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/10 to-transparent animate-pulse" />
                  )}
                  <Sparkles size={20} strokeWidth={2.5} className="relative z-10" />
                </button>
                
                {/* Tooltip */}
                <div className="absolute right-0 top-full mt-2 px-3 py-2 bg-gray-900 text-white text-xs font-medium 
                              rounded-lg shadow-lg opacity-0 group-hover:opacity-100 transition-opacity duration-200 
                              pointer-events-none whitespace-nowrap z-50">
                  {showAiSidebar ? 'Hide' : 'Show'} AI Assistant
                  <div className="absolute -top-1 right-4 w-2 h-2 bg-gray-900 transform rotate-45" />
                </div>
              </div>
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
                userProfile={profile}
              />
            )}
            {activeTab === 'settings' && (
              <SettingsTab formData={formData} setFormData={setFormData} />
            )}
          </div>
        </div>

        {/* AI Sidebar - Modern Glassmorphism Design */}
        {showAiSidebar && (
          <div className="w-80 lg:w-96 bg-white border-l border-gray-200 flex flex-col shadow-2xl z-10 
                        animate-in slide-in-from-right duration-300">
            {/* Header with Gradient */}
            <div className="relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-br from-blue-600 via-cyan-500 to-blue-700" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
              <div className="relative p-5 border-b border-white/20">
                <div className="flex items-center gap-3 mb-2">
                  <div className="p-2 bg-white/20 backdrop-blur-sm rounded-lg">
                    <Sparkles size={20} className="text-white" strokeWidth={2.5} />
                  </div>
                  <h2 className="font-bold text-white text-lg">
                    AI Command Center
                  </h2>
                </div>
                <p className="text-xs text-white/80 pl-11">
                  Your intelligent writing assistant
                </p>
              </div>
            </div>
            
            {/* Content Area */}
            <div className="p-5 flex-1 overflow-y-auto bg-gradient-to-b from-gray-50/50 to-white">
              <AgentSelector activeAgent={activeAgent} onSelect={setActiveAgent} />
              
              <div className="mt-5">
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

      {/* Draft Restoration Dialog */}
      <DraftRestoreDialog
        isOpen={showDraftDialog}
        onRestore={handleRestoreDraft}
        onDiscard={handleDiscardDraft}
        draft={savedDraft}
      />
    </div>
  );
}
