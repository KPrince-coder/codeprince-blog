import { useState } from 'react';
import { Bookmark } from 'lucide-react';
import { engagementApi } from '../../api/client';
import { useAuth } from '../../hooks/useAuth';

export default function BookmarkButton({ postId, initialBookmarked = false }) {
  const { user } = useAuth();
  const [bookmarked, setBookmarked] = useState(initialBookmarked);
  const [animating, setAnimating] = useState(false);

  const handleBookmark = async () => {
    if (!user) {
      alert('Please login to bookmark posts');
      return;
    }

    // Optimistic update
    const newBookmarked = !bookmarked;
    setBookmarked(newBookmarked);
    setAnimating(true);

    try {
      await engagementApi.toggleBookmark(postId, user.id);
      setTimeout(() => setAnimating(false), 300);
    } catch (error) {
      console.error('Bookmark error:', error);
      // Revert on error
      setBookmarked(!newBookmarked);
      setAnimating(false);
    }
  };

  return (
    <button
      onClick={handleBookmark}
      className={`flex items-center gap-2 px-4 py-2 rounded-full transition-all ${
        bookmarked
          ? 'bg-blue-50 text-blue-600 hover:bg-blue-100'
          : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
      }`}
      title={bookmarked ? 'Remove bookmark' : 'Bookmark this post'}
    >
      <Bookmark
        className={`w-5 h-5 transition-transform ${animating ? 'scale-125' : 'scale-100'} ${
          bookmarked ? 'fill-current' : ''
        }`}
      />
      <span className="font-medium text-sm">{bookmarked ? 'Saved' : 'Save'}</span>
    </button>
  );
}
