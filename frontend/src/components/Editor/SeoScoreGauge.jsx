import { TrendingUp, AlertCircle, CheckCircle } from 'lucide-react';

/**
 * SeoScoreGauge Component
 * Visual gauge displaying SEO score with color-coded feedback
 * 
 * Score ranges:
 * - 0-39:  Poor (Red)
 * - 40-69: Fair (Yellow)
 * - 70-89: Good (Green)
 * - 90-100: Excellent (Blue)
 */
export default function SeoScoreGauge({ score, suggestions = [], className = '' }) {
  const getScoreColor = (score) => {
    if (score >= 90) return { color: 'blue', label: 'Excellent', bg: 'bg-blue-500', text: 'text-blue-600' };
    if (score >= 70) return { color: 'green', label: 'Good', bg: 'bg-green-500', text: 'text-green-600' };
    if (score >= 40) return { color: 'yellow', label: 'Fair', bg: 'bg-yellow-500', text: 'text-yellow-600' };
    return { color: 'red', label: 'Poor', bg: 'bg-red-500', text: 'text-red-600' };
  };

  const scoreData = getScoreColor(score);
  const percentage = Math.min(100, Math.max(0, score));

  return (
    <div className={`bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6 ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
          SEO Score
        </h3>
        <div className={`flex items-center gap-2 ${scoreData.text} dark:${scoreData.text}`}>
          {score >= 70 ? <CheckCircle size={20} /> : <AlertCircle size={20} />}
          <span className="font-medium">{scoreData.label}</span>
        </div>
      </div>

      {/* Circular Gauge */}
      <div className="flex justify-center mb-6">
        <div className="relative w-40 h-40">
          {/* Background Circle */}
          <svg className="w-full h-full transform -rotate-90">
            <circle
              cx="80"
              cy="80"
              r="70"
              stroke="currentColor"
              strokeWidth="12"
              fill="none"
              className="text-gray-200 dark:text-gray-700"
            />
            {/* Progress Circle */}
            <circle
              cx="80"
              cy="80"
              r="70"
              stroke="currentColor"
              strokeWidth="12"
              fill="none"
              strokeDasharray={`${2 * Math.PI * 70}`}
              strokeDashoffset={`${2 * Math.PI * 70 * (1 - percentage / 100)}`}
              className={`${scoreData.bg.replace('bg-', 'text-')} transition-all duration-500 ease-out`}
              strokeLinecap="round"
            />
          </svg>

          {/* Score Text */}
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-4xl font-bold text-gray-900 dark:text-gray-100">
              {score}
            </span>
            <span className="text-sm text-gray-500 dark:text-gray-400">/ 100</span>
          </div>
        </div>
      </div>

      {/* Progress Bar (Alternative View) */}
      <div className="mb-4">
        <div className="w-full h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
          <div
            className={`h-full ${scoreData.bg} transition-all duration-500 ease-out`}
            style={{ width: `${percentage}%` }}
          />
        </div>
      </div>

      {/* Suggestions List */}
      {suggestions.length > 0 && (
        <div className="mt-6">
          <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3 flex items-center gap-2">
            <TrendingUp size={16} />
            Suggestions to Improve ({suggestions.length})
          </h4>
          <ul className="space-y-2">
            {suggestions.slice(0, 5).map((suggestion, index) => (
              <li
                key={index}
                className="text-sm text-gray-600 dark:text-gray-400 flex items-start gap-2"
              >
                <span className="text-gray-400 dark:text-gray-500 mt-0.5">•</span>
                <span>{suggestion}</span>
              </li>
            ))}
          </ul>
          {suggestions.length > 5 && (
            <button
              type="button"
              className="mt-3 text-sm text-blue-600 dark:text-blue-400 hover:underline"
            >
              Show {suggestions.length - 5} more suggestions →
            </button>
          )}
        </div>
      )}

      {/* No Suggestions */}
      {suggestions.length === 0 && score < 100 && (
        <div className="mt-4 text-center text-sm text-gray-500 dark:text-gray-400">
          Start writing to get SEO suggestions
        </div>
      )}

      {/* Perfect Score */}
      {score === 100 && (
        <div className="mt-4 text-center">
          <CheckCircle className="mx-auto text-green-500 mb-2" size={32} />
          <p className="text-sm font-medium text-green-600 dark:text-green-400">
            Perfect SEO score! 🎉
          </p>
        </div>
      )}
    </div>
  );
}
