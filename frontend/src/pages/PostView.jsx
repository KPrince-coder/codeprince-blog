import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import Hero from '../components/Blog/Hero';
import Content from '../components/Blog/Content';
import AuthorCard from '../components/Blog/AuthorCard';
import Sidebar from '../components/Blog/Sidebar';
import ReaderAssistant from '../components/Blog/ReaderAssistant';

export default function PostView() {
  const { id } = useParams();
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchPost = async () => {
      try {
        const response = await fetch(`http://localhost:8000/api/posts/${id}`);
        if (!response.ok) throw new Error('Post not found');
        const data = await response.json();
        
        // Transform backend data to frontend format
        setPost({
          id: data.id,
          title: data.title,
          author: data.profiles?.full_name || 'Unknown Author',
          date: new Date(data.created_at).toLocaleDateString(),
          readTime: Math.ceil(data.content.split(' ').length / 200),
          imageUrl: data.image_url || "https://images.unsplash.com/photo-1677442136019-21780ecad995?q=80&w=2832&auto=format&fit=crop",
          content: data.content,
          authorBio: "Content Creator", // Placeholder as we don't have bio in profiles yet
          authorAvatar: data.profiles?.avatar_url || `https://api.dicebear.com/7.x/avataaars/svg?seed=${data.profiles?.full_name}`,
          toc: [] // TODO: Generate TOC from content
        });
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchPost();
  }, [id]);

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

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          {/* Main Content */}
          <div className="lg:col-span-8">
            <Content content={post.content} />
            
            <div className="mt-12 pt-12 border-t border-gray-200">
              <AuthorCard 
                name={post.author}
                bio={post.authorBio}
                avatarUrl={post.authorAvatar}
                socialLinks={{ twitter: "#", github: "#" }}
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
