import { useState } from 'react';
import { Heart } from 'lucide-react';
import { engagementApi } from '../../api/client';
import { useAuth } from '../../hooks/useAuth';

export default function LikeButton({ postId, initialCount = 0, initialLiked = false }) {
  const { user } = useAuth();
  const [liked, setLiked] = useState(initialLiked);
  const [count, setCount] = useState(initialCount);
  const [animating, setAnimating] = useState(false);

  const handleLike = async () => {
    if (!user) {
      // Could show login modal here
      alert('Please login to like posts');
      return;
    }

    // Optimistic update
    const newLiked = !liked;
    setLiked(newLiked);
    setCount(prev => newLiked ? prev + 1 : prev - 1);
    setAnimating(true);

    try {
      await engagementApi.toggleLike(postId, user.id);
      setTimeout(() => setAnimating(false), 600);
    } catch (error) {
      console.error('Like error:', error);
      // Revert on error
      setLiked(!newLiked);
      setCount(prev => newLiked ? prev - 1 : prev + 1);
      setAnimating(false);
    }
  };

  return (
    <button
      onClick={handleLike}
      className={`flex items-center gap-2 px-4 py-2 rounded-full transition-all ${
        liked
          ? 'bg-red-50 text-red-600 hover:bg-red-100'
          : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
      }`}
    >
      <Heart
        className={`w-5 h-5 transition-all ${animating ? 'animate-ping' : ''} ${
          liked ? 'fill-current' : ''
        }`}
      />
      <span className="font-medium text-sm">{count}</span>
    </button>
  );
}
