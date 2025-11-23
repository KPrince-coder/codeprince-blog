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
import { postsApi, engagementApi } from '../api/client';
import { useAuth } from '../hooks/useAuth';
import { supabase } from '../lib/supabase';

export default function PostView() {
  const { id } = useParams();
  const { user } = useAuth();
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [engagement, setEngagement] = useState({ counts: { likes: 0, shares: 0, bookmarks: 0 }, userEngagement: { liked: false, bookmarked: false } });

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
          imageUrl: data.image_url || data.featured_image_path ? supabase.storage.from('post-images').getPublicUrl(data.featured_image_path).data.publicUrl : "https://images.unsplash.com/photo-1677442136019-21780ecad995?q=80&w=2832&auto=format&fit=crop",
          content: data.content,
          authorBio: data.profiles?.bio || "Content Creator",
          authorAvatar: data.profiles?.avatar_storage_path ? supabase.storage.from('avatars').getPublicUrl(data.profiles.avatar_storage_path).data.publicUrl : data.profiles?.avatar_url || `https://api.dicebear.com/7.x/avataaars/svg?seed=${data.profiles?.full_name}`,
          toc: [] // TODO: Generate TOC from content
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

  if (loading) return <div className="flex justify-center items-center min-h-screen">Loading...</div>;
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

            <Sidebar tableOfContents={post.toc} />
          </div>
        </div>
      </div>

      {/* AI Assistant */}
      <ReaderAssistant postContent={post.content} />
    </div>
  );
}
