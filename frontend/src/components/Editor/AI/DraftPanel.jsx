import { useState } from 'react';
import { PenTool, List, Type, Sparkles, Copy, Check } from 'lucide-react';

/**
 * DraftPanel Component
 * AI-powered content generation with clean, professional design
 */
export default function DraftPanel({ onApply }) {
  const [topic, setTopic] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [mode, setMode] = useState('outline');
  const [copiedIndex, setCopiedIndex] = useState(null);

  const generate = async () => {
    if (!topic) return;
    setLoading(true);
    setResult(null);
    
    const endpoint = mode === 'outline' ? 'create/outline' : 'create/titles';
    
    try {
      const response = await fetch(`http://localhost:8000/api/agents/${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic })
      });
      const data = await response.json();
      
      let parsed = data.result;
      try {
         parsed = JSON.parse(data.result.replace(/```json\n|\n```/g, ''));
      } catch (e) {
        // If not JSON, keep as string (for outline)
      }
      setResult(parsed);
    } catch (error) {
      console.error("Generation failed", error);
      setResult({ error: 'Failed to generate content. Please try again.' });
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = (text, index) => {
    onApply(text);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  const modes = [
    { id: 'outline', label: 'Outline', icon: List },
    { id: 'titles', label: 'Titles', icon: Type }
  ];

  return (
    <div className="space-y-4">
      {/* Mode Toggle - Clean Segmented Control */}
      <div className="flex gap-1 p-1 bg-gray-100 rounded-lg border border-gray-200">
        {modes.map((m) => {
          const Icon = m.icon;
          const isActive = mode === m.id;
          return (
            <button 
              key={m.id}
              type="button"
              onClick={() => setMode(m.id)}
              className={`flex-1 py-2.5 px-4 text-sm font-semibold rounded-md transition-all duration-200 
                       flex items-center justify-center gap-2 ${
                isActive 
                  ? 'bg-white text-blue-600 shadow-sm' 
                  : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
              }`}
            >
              <Icon className="w-4 h-4" />
              {m.label}
            </button>
          );
        })}
      </div>

      {/* Input Area - Clean Design */}
      <div className="flex gap-2">
        <input
          type="text"
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && !loading && topic && generate()}
          placeholder={mode === 'outline' ? "e.g., React Server Components" : "e.g., Next.js vs Remix"}
          className="flex-1 px-4 py-2.5 bg-white border border-gray-300 rounded-lg text-sm
                   focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500
                   placeholder-gray-400 transition-all"
        />
        <button 
          type="button"
          onClick={generate}
          disabled={loading || !topic}
          className="px-5 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 
                   disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-blue-600
                   font-semibold text-sm shadow-sm hover:shadow-md transition-all duration-200
                   flex items-center gap-2"
        >
          {loading ? (
            <>
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              <span>Generating...</span>
            </>
          ) : (
            <>
              <Sparkles className="w-4 h-4" />
              <span>Generate</span>
            </>
          )}
        </button>
      </div>

      {/* Results Area */}
      {result && (
        <div className="space-y-3 animate-in fade-in slide-in-from-bottom-4 duration-500">
          {result.error ? (
            <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-sm text-red-600">{result.error}</p>
            </div>
          ) : mode === 'titles' ? (
            <div className="space-y-2">
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
                Generated Titles
              </p>
              {Array.isArray(result) ? result.map((title, i) => (
                <div 
                  key={i} 
                  className="group relative overflow-hidden bg-white border border-gray-200 rounded-lg 
                           hover:border-blue-300 hover:shadow-md transition-all duration-200"
                >
                  <div className="flex items-start gap-3 p-3">
                    <div className="flex-shrink-0 w-6 h-6 rounded-full bg-blue-600 
                                  flex items-center justify-center text-white text-xs font-bold">
                      {i + 1}
                    </div>
                    <p className="flex-1 text-sm text-gray-800 leading-relaxed pt-0.5">{title}</p>
                    <button 
                      type="button"
                      onClick={() => handleCopy(title, i)}
                      className="flex-shrink-0 p-2 rounded-lg bg-gray-50 hover:bg-blue-50 
                               text-gray-600 hover:text-blue-600 transition-all"
                      title="Copy to editor"
                    >
                      {copiedIndex === i ? (
                        <Check className="w-4 h-4 text-green-500" />
                      ) : (
                        <Copy className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                  <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600 
                                transform scale-x-0 group-hover:scale-x-100 transition-transform duration-300" />
                </div>
              )) : (
                <p className="text-sm text-red-500 p-4 bg-red-50 rounded-lg">Error parsing titles</p>
              )}
            </div>
          ) : (
            <div className="space-y-2">
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
                Generated Outline
              </p>
              <div className="relative group">
                <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
                  <pre className="p-4 text-xs font-mono text-gray-700 leading-relaxed overflow-x-auto 
                                bg-gray-50 max-h-96 overflow-y-auto">
                    {typeof result === 'string' ? result : JSON.stringify(result, null, 2)}
                  </pre>
                  <button 
                    type="button"
                    onClick={() => handleCopy(typeof result === 'string' ? result : JSON.stringify(result), 0)}
                    className="absolute top-3 right-3 px-3 py-1.5 bg-white border border-gray-300 
                             hover:border-blue-400 hover:bg-blue-50 rounded-lg text-xs font-medium 
                             text-gray-700 hover:text-blue-600 shadow-sm hover:shadow-md 
                             transition-all flex items-center gap-1.5"
                  >
                    {copiedIndex === 0 ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-green-500" />
                        <span>Copied!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copy to Editor</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Empty State */}
      {!result && !loading && (
        <div className="text-center py-8 px-4">
          <div className="w-16 h-16 mx-auto mb-3 rounded-full bg-blue-50 
                        flex items-center justify-center">
            <Sparkles className="w-8 h-8 text-blue-600" />
          </div>
          <p className="text-sm text-gray-600 mb-1">Ready to create amazing content?</p>
          <p className="text-xs text-gray-400">Enter a topic and click Generate</p>
        </div>
      )}
    </div>
  );
}
