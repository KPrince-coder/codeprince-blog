import { useState } from 'react';
import { Check, AlertTriangle, RefreshCw } from 'lucide-react';

// Note: This component uses RefreshCw with animate-spin inline in a button
// This is a different pattern from page/section loading states and doesn't need the Spinner component
export default function ReviewPanel({ content }) {
  const [loading, setLoading] = useState(false);
  const [review, setReview] = useState(null);

  const runReview = async () => {
    setLoading(true);
    try {
      const response = await fetch('http://localhost:8000/api/agents/review', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content })
      });
      const data = await response.json();
      const result = JSON.parse(data.result.replace(/```json\n|\n```/g, ''));
      setReview(result);
    } catch (error) {
      console.error("Review failed", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h3 className="font-bold text-lg flex items-center gap-2">
          <Check className="w-5 h-5 text-green-500" />
          Content Review
        </h3>
        <button 
          onClick={runReview}
          disabled={loading}
          className="text-sm bg-green-600 text-white px-3 py-1 rounded hover:bg-green-700 disabled:opacity-50 flex items-center gap-1"
        >
          {loading ? <RefreshCw className="w-3 h-3 animate-spin" /> : null}
          {loading ? 'Reviewing...' : 'Start Review'}
        </button>
      </div>

      {review && (
        <div className="space-y-4 animate-in fade-in slide-in-from-bottom-4">
          {/* Grammar */}
          <div className="bg-white border border-gray-200 rounded-lg p-4">
            <h4 className="font-bold text-sm text-gray-800 mb-3 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-orange-500" />
              Improvements
            </h4>
            <ul className="space-y-3">
              {review.improvements?.map((item, i) => (
                <li key={i} className="text-sm text-gray-600 border-b border-gray-100 last:border-0 pb-2 last:pb-0">
                  {item}
                </li>
              ))}
            </ul>
          </div>

          {/* Tone Check */}
          <div className="bg-blue-50 border border-blue-100 rounded-lg p-4">
            <h4 className="font-bold text-sm text-blue-800 mb-2">Tone Analysis</h4>
            <p className="text-sm text-blue-700">{review.tone_analysis || "Tone looks consistent."}</p>
          </div>
        </div>
      )}
    </div>
  );
}
