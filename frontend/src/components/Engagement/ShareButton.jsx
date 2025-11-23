import { useState } from 'react';
import { Share2, Twitter, Linkedin, Facebook, Link as LinkIcon, Check } from 'lucide-react';
import { engagementApi } from '../../api/client';
import { useAuth } from '../../hooks/useAuth';

export default function ShareButton({ postId, postTitle, postUrl }) {
  const { user } = useAuth();
  const [showMenu, setShowMenu] = useState(false);
  const [copied, setCopied] = useState(false);
  const [shareCount, setShareCount] = useState(0);

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(postUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
      
      // Record share
      if (user) {
        await engagementApi.recordShare(postId, user.id);
        setShareCount(prev => prev + 1);
      }
    } catch (error) {
      console.error('Copy error:', error);
    }
  };

  const handleShare = async (platform) => {
    const encodedTitle = encodeURIComponent(postTitle);
    const encodedUrl = encodeURIComponent(postUrl);
    
    const urls = {
      twitter: `https://twitter.com/intent/tweet?text=${encodedTitle}&url=${encodedUrl}`,
      linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`,
      facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`
    };

    window.open(urls[platform], '_blank', 'width=600,height=400');
    setShowMenu(false);

    // Record share
    if (user) {
      try {
        await engagementApi.recordShare(postId, user.id);
        setShareCount(prev => prev + 1);
      } catch (error) {
        console.error('Share tracking error:', error);
      }
    }
  };

  return (
    <div className="relative">
      <button
        onClick={() => setShowMenu(!showMenu)}
        className="flex items-center gap-2 px-4 py-2 rounded-full bg-gray-100 text-gray-600 hover:bg-gray-200 transition-all"
      >
        <Share2 className="w-5 h-5" />
        <span className="font-medium text-sm">Share</span>
        {shareCount > 0 && (
          <span className="text-xs bg-gray-200 px-2 py-0.5 rounded-full">{shareCount}</span>
        )}
      </button>

      {showMenu && (
        <>
          <div
            className="fixed inset-0 z-10"
            onClick={() => setShowMenu(false)}
          />
          <div className="absolute top-full mt-2 right-0 bg-white rounded-lg shadow-xl border border-gray-200 py-2 z-20 min-w-[200px]">
            <button
              onClick={() => handleShare('twitter')}
              className="w-full flex items-center gap-3 px-4 py-2 hover:bg-gray-50 transition-colors text-left"
            >
              <Twitter className="w-5 h-5 text-blue-400" />
              <span className="text-sm font-medium text-gray-700">Twitter</span>
            </button>
            
            <button
              onClick={() => handleShare('linkedin')}
              className="w-full flex items-center gap-3 px-4 py-2 hover:bg-gray-50 transition-colors text-left"
            >
              <Linkedin className="w-5 h-5 text-blue-600" />
              <span className="text-sm font-medium text-gray-700">LinkedIn</span>
            </button>
            
            <button
              onClick={() => handleShare('facebook')}
              className="w-full flex items-center gap-3 px-4 py-2 hover:bg-gray-50 transition-colors text-left"
            >
              <Facebook className="w-5 h-5 text-blue-500" />
              <span className="text-sm font-medium text-gray-700">Facebook</span>
            </button>

            <div className="border-t border-gray-200 my-1"></div>

            <button
              onClick={handleCopyLink}
              className="w-full flex items-center gap-3 px-4 py-2 hover:bg-gray-50 transition-colors text-left"
            >
              {copied ? (
                <>
                  <Check className="w-5 h-5 text-green-500" />
                  <span className="text-sm font-medium text-green-600">Copied!</span>
                </>
              ) : (
                <>
                  <LinkIcon className="w-5 h-5 text-gray-600" />
                  <span className="text-sm font-medium text-gray-700">Copy Link</span>
                </>
              )}
            </button>
          </div>
        </>
      )}
    </div>
  );
}
