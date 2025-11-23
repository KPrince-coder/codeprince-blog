import { useState } from 'react';
import { PenTool, List, Type } from 'lucide-react';

export default function DraftPanel({ onApply }) {
  const [topic, setTopic] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [mode, setMode] = useState('outline'); // 'outline' or 'titles'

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
      // Clean up the response if it's JSON string
      let parsed = data.result;
      try {
         parsed = JSON.parse(data.result.replace(/```json\n|\n```/g, ''));
      } catch (e) {
        // If not JSON, keep as string (for outline)
      }
      setResult(parsed);
    } catch (error) {
      console.error("Generation failed", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex gap-2 mb-4">
        <button 
          onClick={() => setMode('outline')}
          className={`flex-1 py-2 text-sm font-medium rounded border ${mode === 'outline' ? 'bg-primary text-white border-primary' : 'bg-white text-gray-600 border-gray-300'}`}
        >
          <List className="w-4 h-4 inline mr-1" /> Outline
        </button>
        <button 
          onClick={() => setMode('titles')}
          className={`flex-1 py-2 text-sm font-medium rounded border ${mode === 'titles' ? 'bg-primary text-white border-primary' : 'bg-white text-gray-600 border-gray-300'}`}
        >
          <Type className="w-4 h-4 inline mr-1" /> Titles
        </button>
      </div>

      <div className="flex gap-2">
        <input
          type="text"
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
          placeholder={mode === 'outline' ? "Enter blog topic..." : "Enter subject..."}
          className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary text-sm"
        />
        <button 
          onClick={generate}
          disabled={loading || !topic}
          className="bg-primary text-white px-4 py-2 rounded-md hover:bg-primary-light disabled:opacity-50"
        >
          {loading ? '...' : 'Go'}
        </button>
      </div>

      {result && (
        <div className="bg-gray-50 p-4 rounded-lg border border-gray-200 animate-in fade-in">
          {mode === 'titles' ? (
            <ul className="space-y-2">
              {Array.isArray(result) ? result.map((title, i) => (
                <li key={i} className="flex justify-between items-center bg-white p-2 rounded border border-gray-100">
                  <span className="text-sm text-gray-800">{title}</span>
                  <button 
                    onClick={() => onApply(title)}
                    className="text-xs text-accent hover:underline"
                  >
                    Use
                  </button>
                </li>
              )) : <p className="text-sm text-red-500">Error parsing titles</p>}
            </ul>
          ) : (
            <div className="prose prose-sm max-w-none">
              <pre className="whitespace-pre-wrap text-xs font-mono text-gray-700 bg-white p-2 rounded border border-gray-100">
                {typeof result === 'string' ? result : JSON.stringify(result, null, 2)}
              </pre>
              <button 
                onClick={() => onApply(typeof result === 'string' ? result : JSON.stringify(result))}
                className="mt-2 text-xs bg-gray-200 hover:bg-gray-300 px-2 py-1 rounded text-gray-700"
              >
                Copy to Editor
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
