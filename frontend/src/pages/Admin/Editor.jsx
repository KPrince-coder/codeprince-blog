import { useState } from 'react';
import { Save, ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import AgentSelector from '../../components/Editor/AI/AgentSelector';
import SeoPanel from '../../components/Editor/AI/SeoPanel';
import ReviewPanel from '../../components/Editor/AI/ReviewPanel';
import DraftPanel from '../../components/Editor/AI/DraftPanel';

export default function Editor() {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [activeAgent, setActiveAgent] = useState('creator');

  const handleDraftApply = (text) => {
    if (text.length < 100) {
      // Likely a title
      setTitle(text);
    } else {
      // Likely content
      setContent(prev => prev + '\n\n' + text);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col">
      {/* Editor Header */}
      <header className="bg-white border-b border-gray-200 px-6 py-4 flex justify-between items-center sticky top-0 z-10">
        <div className="flex items-center gap-4">
          <Link to="/" className="text-gray-500 hover:text-gray-700">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <h1 className="font-serif font-bold text-xl text-gray-800">New Post</h1>
          <span className="bg-yellow-100 text-yellow-800 text-xs px-2 py-1 rounded-full font-medium">Draft</span>
        </div>
        <div className="flex gap-3">
          <button className="text-gray-600 hover:text-gray-900 font-medium text-sm px-3 py-2">
            Preview
          </button>
          <button className="bg-primary text-white px-4 py-2 rounded-md hover:bg-primary-light flex items-center gap-2 font-medium transition-colors">
            <Save className="w-4 h-4" />
            Publish
          </button>
        </div>
      </header>

      <div className="flex-1 flex overflow-hidden">
        {/* Main Editor Area */}
        <div className="flex-1 overflow-y-auto p-8 md:p-12">
          <div className="max-w-3xl mx-auto bg-white min-h-[800px] shadow-sm rounded-lg p-12">
            <input
              type="text"
              placeholder="Post Title"
              className="w-full text-4xl font-serif font-bold placeholder-gray-300 border-none focus:ring-0 p-0 mb-8 text-gray-900"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
            <textarea
              placeholder="Tell your story..."
              className="w-full h-[600px] resize-none border-none focus:ring-0 p-0 text-lg leading-relaxed text-gray-700 font-serif placeholder-gray-300"
              value={content}
              onChange={(e) => setContent(e.target.value)}
            />
          </div>
        </div>

        {/* AI Command Center Sidebar */}
        <div className="w-96 bg-white border-l border-gray-200 flex flex-col shadow-xl z-20">
          <div className="p-6 border-b border-gray-100">
            <h2 className="font-bold text-gray-800 mb-1">AI Command Center</h2>
            <p className="text-xs text-gray-500">Your intelligent writing assistant</p>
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
    </div>
  );
}
