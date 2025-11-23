import { useState } from 'react';
import { Search, CheckCircle, AlertCircle } from 'lucide-react';

export default function SeoPanel({ content }) {
  const [loading, setLoading] = useState(false);
  const [analysis, setAnalysis] = useState(null);

  const analyzeSeo = async () => {
    setLoading(true);
    try {
      const response = await fetch('http://localhost:8000/api/agents/seo/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content })
      });
      const data = await response.json();
      // Parse the JSON string from the agent
      const result = JSON.parse(data.result.replace(/```json\n|\n```/g, ''));
      setAnalysis(result);
    } catch (error) {
      console.error("SEO Analysis failed", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h3 className="font-bold text-lg flex items-center gap-2">
          <Search className="w-5 h-5 text-accent" />
          SEO Analysis
        </h3>
        <button 
          onClick={analyzeSeo}
          disabled={loading}
          className="text-sm bg-accent text-white px-3 py-1 rounded hover:bg-blue-600 disabled:opacity-50"
        >
          {loading ? 'Analyzing...' : 'Run Analysis'}
        </button>
      </div>

      {analysis && (
        <div className="space-y-4 animate-in fade-in slide-in-from-bottom-4">
          {/* Score */}
          <div className="bg-gray-50 p-4 rounded-lg border border-gray-200 text-center">
            <div className="text-3xl font-bold text-primary mb-1">{analysis.score}/100</div>
            <div className="text-xs text-gray-500 uppercase tracking-wide">SEO Score</div>
          </div>

          {/* Missing Keywords */}
          <div>
            <h4 className="font-medium text-sm text-gray-700 mb-2">Missing Keywords</h4>
            <div className="flex flex-wrap gap-2">
              {analysis.missing_keywords?.map((kw, i) => (
                <span key={i} className="bg-red-50 text-red-600 px-2 py-1 rounded text-xs border border-red-100">
                  {kw}
                </span>
              ))}
            </div>
          </div>

          {/* Suggestions */}
          <div>
            <h4 className="font-medium text-sm text-gray-700 mb-2">Suggestions</h4>
            <ul className="space-y-2 text-sm">
              {analysis.suggestions?.map((suggestion, i) => (
                <li key={i} className="flex gap-2 items-start text-gray-600">
                  <AlertCircle className="w-4 h-4 text-yellow-500 shrink-0 mt-0.5" />
                  {suggestion}
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
      
      {!analysis && !loading && (
        <div className="text-center text-gray-400 py-8 text-sm">
          Click "Run Analysis" to check your content.
        </div>
      )}
    </div>
  );
}
