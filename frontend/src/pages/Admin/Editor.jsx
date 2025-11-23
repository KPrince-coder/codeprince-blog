import { useState, useEffect } from 'react';
import { Save, ArrowLeft, Eye, Clock } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { supabase } from '../../lib/supabase';
import AgentSelector from '../../components/Editor/AI/AgentSelector';
import SeoPanel from '../../components/Editor/AI/SeoPanel';
import ReviewPanel from '../../components/Editor/AI/ReviewPanel';
import DraftPanel from '../../components/Editor/AI/DraftPanel';
import RichMarkdownEditor from '../../components/Editor/RichMarkdownEditor';
import PreviewModal from '../../components/Editor/PreviewModal';
import AlertDialog from '../../components/UI/AlertDialog';
import ConfirmDialog from '../../components/UI/ConfirmDialog';
import { useAutosave, loadDraft, clearDraft } from '../../hooks/useAutosave';

export default function Editor() {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [activeAgent, setActiveAgent] = useState('creator');
  const [publishing, setPublishing] = useState(false);
  const [showPreviewModal, setShowPreviewModal] = useState(false);
  const [lastSaved, setLastSaved] = useState(null);
  const [alert, setAlert] = useState({ show: false, title: '', message: '', type: 'info' });
  const [confirm, setConfirm] = useState({ show: false, title: '', message: '', onConfirm: null });
  const navigate = useNavigate();

  // Auto-save to localStorage
  useAutosave(title, content);

  // Load draft on mount
  useEffect(() => {
    const draft = loadDraft();
    if (draft) {
      setConfirm({
        show: true,
        title: 'Restore Draft?',
        message: `Found a saved draft from ${new Date(draft.lastSaved).toLocaleString()}. Would you like to restore it?`,
        onConfirm: () => {
          setTitle(draft.title || '');
          setContent(draft.content || '');
          setLastSaved(draft.lastSaved);
        }
      });
    }
  }, []);

  const handleDraftApply = (text) => {
    if (text.length < 100) {
      setTitle(text);
    } else {
      setContent(prev => prev + '\n\n' + text);
    }
  };

  const handlePublish = async () => {
    if (!title || !content) {
      setAlert({
        show: true,
        title: 'Missing Information',
        message: 'Please add both a title and content before publishing.',
        type: 'warning'
      });
      return;
    }
    setPublishing(true);

    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        setPublishing(false);
        setAlert({
          show: true,
          title: 'Authentication Required',
          message: 'You must be logged in to publish. Please log in and try again.',
          type: 'warning'
        });
        return;
      }

      const response = await fetch('http://localhost:8000/api/posts/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${session.access_token}`
        },
        body: JSON.stringify({
          title,
          content,
          published: true
        })
      });

      if (!response.ok) throw new Error('Failed to publish');
      
      const data = await response.json();
      clearDraft(); // Clear the saved draft after publishing
      navigate(`/post/${data.id}`);
    } catch (error) {
      console.error('Publish error:', error);
      setAlert({
        show: true,
        title: 'Publish Failed',
        message: 'Failed to publish post. Please try again.',
        type: 'error'
      });
    } finally {
      setPublishing(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col">
      {/* Editor Header */}
      <header className="bg-white border-b border-gray-200 px-6 py-4 flex justify-between items-center sticky top-0 z-10 shadow-sm">
        <div className="flex items-center gap-4">
          <Link to="/" className="text-gray-500 hover:text-gray-700 transition-colors">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <h1 className="font-serif font-bold text-xl text-gray-800">New Post</h1>
          <span className="bg-yellow-100 text-yellow-800 text-xs px-2 py-1 rounded-full font-medium">Draft</span>
          {(title || content) && (
            <span className="flex items-center gap-1 text-xs text-gray-500">
              <Clock className="w-3 h-3" />
              Auto-saved
            </span>
          )}
        </div>
        <div className="flex gap-3">
          <button
            onClick={() => setShowPreviewModal(true)}
            className="text-gray-600 hover:text-gray-900 font-medium text-sm px-3 py-2 flex items-center gap-2 hover:bg-gray-100 rounded transition-colors"
          >
            <Eye className="w-4 h-4" />
            Preview
          </button>
          <button 
            onClick={handlePublish}
            disabled={publishing}
            className="bg-primary text-white px-4 py-2 rounded-md hover:bg-primary-light flex items-center gap-2 font-medium transition-colors disabled:opacity-50 shadow-sm"
          >
            <Save className="w-4 h-4" />
            {publishing ? 'Publishing...' : 'Publish'}
          </button>
        </div>
      </header>

      <div className="flex-1 flex overflow-hidden">
        {/* Main Editor Area */}
        <div className="flex-1 overflow-y-auto">
          <div className="max-w-4xl mx-auto p-8">
            <div className="bg-white shadow-lg rounded-xl overflow-hidden">
              <div className="p-8 border-b border-gray-100">
                <input
                  type="text"
                  placeholder="Post Title"
                  className="w-full text-4xl font-serif font-bold placeholder-gray-300 border-none focus:ring-0 p-0 text-gray-900 focus:outline-none"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                />
                <div className="mt-2 flex items-center gap-4 text-sm text-gray-500">
                  <span>{content.split(' ').filter(w => w).length} words</span>
                  <span>•</span>
                  <span>{Math.ceil(content.split(' ').filter(w => w).length / 200)} min read</span>
                </div>
              </div>
              
              <div className="p-8">
                <RichMarkdownEditor
                  value={content}
                  onChange={setContent}
                  placeholder="Write your story in Markdown... Use the toolbar above or type directly. AI suggestions will appear in markdown format."
                />
              </div>
            </div>

            {/* Writing Tips */}
            <div className="mt-6 bg-blue-50 border border-blue-100 rounded-lg p-4">
              <h3 className="font-bold text-blue-900 text-sm mb-2">✨ Writing Tips</h3>
              <ul className="text-sm text-blue-800 space-y-1">
                <li>• Use <strong>headings (##)</strong> to structure your content</li>
                <li>• Add <strong>code blocks (```)</strong> for technical content</li>
                <li>• Insert <strong>images</strong> with ![alt](url) syntax</li>
                <li>• Use the <strong>AI Assistant</strong> on the right for suggestions</li>
              </ul>
            </div>
          </div>
        </div>

        {/* AI Command Center Sidebar */}
        <div className="w-96 bg-white border-l border-gray-200 flex flex-col shadow-xl z-20">
          <div className="p-6 border-b border-gray-100 bg-gradient-to-r from-primary to-accent">
            <h2 className="font-bold text-white mb-1">AI Command Center</h2>
            <p className="text-xs text-gray-200">Your intelligent writing assistant</p>
          </div>
          
          <div className="p-6 flex-1 overflow-y-auto">
            <AgentSelector activeAgent={activeAgent} onSelect={setActiveAgent} />
            
            <div className="mt-6">
              {activeAgent === 'seo' && <SeoPanel content={content} />}
              {activeAgent === 'reviewer' && <ReviewPanel content={content} />}
              {activeAgent === 'creator' && <DraftPanel onApply={handleDraftApply} />}
            </div>
          </div>
        </div>
      </div>

      {/* Preview Modal */}
      <PreviewModal
        isOpen={showPreviewModal}
        onClose={() => setShowPreviewModal(false)}
        title={title}
        content={content}
      />

      {/* Alert Dialog */}
      <AlertDialog
        isOpen={alert.show}
        onClose={() => setAlert({ ...alert, show: false })}
        title={alert.title}
        message={alert.message}
        type={alert.type}
      />

      {/* Confirm Dialog */}
      <ConfirmDialog
        isOpen={confirm.show}
        onClose={() => setConfirm({ ...confirm, show: false })}
        onConfirm={confirm.onConfirm}
        title={confirm.title}
        message={confirm.message}
        type="info"
      />
    </div>
  );
}
