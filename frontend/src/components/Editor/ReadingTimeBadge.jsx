import React, { useMemo } from 'react';
import { Clock, AlignLeft } from 'lucide-react';

/**
 * ReadingTimeBadge
 * Displays real-time reading time and word count estimation
 * 
 * @param {Object} props
 * @param {string} props.content - The markdown content to analyze
 * @param {number} [props.wpm=200] - Words per minute (default: 200)
 * @param {string} [props.className] - Additional CSS classes
 */
export default function ReadingTimeBadge({ content = '', wpm = 200, className = '' }) {
  const stats = useMemo(() => {
    if (!content) return { words: 0, minutes: 0 };
    
    // Remove markdown syntax for more accurate word count
    const cleanContent = content
      .replace(/#+\s/g, '') // Headings
      .replace(/!\[.*?\]\(.*?\)/g, '') // Images
      .replace(/\[.*?\]\(.*?\)/g, '') // Links
      .replace(/`{1,3}.*?`{1,3}/gs, '') // Code blocks
      .replace(/\*{1,2}|_{1,2}/g, ''); // Bold/Italic
      
    const words = cleanContent.trim().split(/\s+/).filter(w => w.length > 0).length;
    const minutes = Math.ceil(words / wpm);
    
    return { words, minutes };
  }, [content, wpm]);

  if (stats.words === 0) return null;

  return (
    <div 
      className={`flex items-center gap-3 px-3 py-1.5 bg-gray-50 border border-gray-200 rounded-full text-xs font-medium text-gray-600 ${className}`}
      title={`${stats.words} words`}
    >
      <div className="flex items-center gap-1.5">
        <Clock size={14} className="text-blue-500" />
        <span>{stats.minutes} min read</span>
      </div>
      <div className="w-px h-3 bg-gray-300" />
      <div className="flex items-center gap-1.5">
        <AlignLeft size={14} className="text-gray-400" />
        <span>{stats.words} words</span>
      </div>
    </div>
  );
}
