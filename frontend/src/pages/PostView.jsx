import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import Hero from '../components/Blog/Hero';
import Content from '../components/Blog/Content';
import AuthorCard from '../components/Blog/AuthorCard';
import Sidebar from '../components/Blog/Sidebar';
import ReaderAssistant from '../components/Blog/ReaderAssistant';
import LikeButton from '../components/Engagement/LikeButton';
import BookmarkButton from '../components/Engagement/BookmarkButton';
import ShareButton from '../components/Engagement/ShareButton';
import Spinner from '../components/UI/Spinner';
import { postsApi, engagementApi } from '../api/client';
import { useAuth } from '../hooks/useAuth';
import { supabase } from '../lib/supabase';

export default function PostView() {
  const { id } = useParams();
  const { user } = useAuth();
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [engagement, setEngagement] = useState({ 
    counts: { likes: 0, shares: 0, bookmarks: 0 }, 
    userEngagement: { liked: false, bookmarked: false } 
  });

  useEffect(() => {
    const fetchPost = async () => {
      try {
        const data = await postsApi.getById(id);
        
        // Transform backend data to frontend format
        setPost({
          id: data.id,
          title: data.title,
          author: data.profiles?.full_name || 'Unknown Author',
          date: new Date(data.created_at).toLocaleDateString(),
          readTime: data.reading_time || Math.ceil(data.content.split(' ').length / 200),
          imageUrl: data.featured_image_path 
            ? supabase.storage.from('post-images').getPublicUrl(data.featured_image_path).data.publicUrl 
            : data.image_url || "https://images.unsplash.com/photo-1677442136019-21780ecad995?q=80&w=2832&auto=format&fit=crop",
          content: data.content,
          authorBio: data.profiles?.bio || "Content Creator",
          authorAvatar: data.profiles?.avatar_storage_path 
            ? supabase.storage.from('avatars').getPublicUrl(data.profiles.avatar_storage_path).data.publicUrl 
            : data.profiles?.avatar_url || `https://api.dicebear.com/7.x/avataaars/svg?seed=${data.profiles?.full_name}`,
          toc: []
        });

        // Fetch engagement data
        const counts = await engagementApi.getCounts(id);
        setEngagement(prev => ({ ...prev, counts }));

        // Fetch user engagement if logged in
        if (user) {
          const userEngagement = await engagementApi.getUserEngagement(id, user.id);
          setEngagement(prev => ({ ...prev, userEngagement }));
        }

        // Track view
        await supabase.from('post_views').insert({
          post_id: id,
          user_id: user?.id || null,
          device_type: /Mobile|Android|iPhone/i.test(navigator.userAgent) ? 'mobile' : 'desktop'
        });
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchPost();
  }, [id, user]);

  if (loading) return <Spinner fullScreen size="lg" />;
  if (error) return <div className="flex justify-center items-center min-h-screen text-red-600">{error}</div>;
  if (!post) return null;

  return (
    <div className="bg-background min-h-screen pb-20">
      <Hero 
        title={post.title}
        author={post.author}
        date={post.date}
        readTime={post.readTime}
        imageUrl={post.imageUrl}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          {/* Main Content */}
          <div className="lg:col-span-8">
            <Content content={post.content} />
            
            {/* Engagement Section */}
            <div className="mt-12 pt-8 border-t border-gray-200">
              <div className="flex items-center justify-between flex-wrap gap-4">
                <div className="flex items-center gap-3">
                  <LikeButton 
                    postId={post.id} 
                    initialCount={engagement.counts.likes}
                    initialLiked={engagement.userEngagement.liked}
                  />
                  <BookmarkButton 
                    postId={post.id}
                    initialBookmarked={engagement.userEngagement.bookmarked}
                  />
                  <ShareButton 
                    postId={post.id}
                    postTitle={post.title}
                    postUrl={window.location.href}
                  />
                </div>
                <div className="text-sm text-gray-500">
                  {engagement.counts.shares > 0 && (
                    <span>{engagement.counts.shares} {engagement.counts.shares === 1 ? 'share' : 'shares'}</span>
                  )}
                </div>
              </div>
            </div>
            
            {/* Author Card */}
            <div className="mt-12">
              <AuthorCard 
                name={post.author}
                bio={post.authorBio}
                avatar={post.authorAvatar}
              />
            </div>
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-4 hidden lg:block">
            <Sidebar tableOfContents={post.toc} />
          </div>
        </div>
      </div>

      {/* AI Assistant */}
      <ReaderAssistant postContent={post.content} />
    </div>
  );
}
