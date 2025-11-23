import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { PenTool } from 'lucide-react';
import PostCard from '../components/Blog/PostCard';

export default function Home() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchPosts = async () => {
      try {
        const response = await fetch('http://localhost:8000/api/posts/');
        if (!response.ok) throw new Error('Failed to fetch posts');
        const data = await response.json();
        setPosts(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchPosts();
  }, []);

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <section className="bg-primary text-white py-20 px-4 relative overflow-hidden">
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10" />
        <div className="max-w-7xl mx-auto text-center relative z-10">
          <h1 className="text-4xl md:text-6xl font-serif font-bold mb-6 tracking-tight">
            Insights for the <span className="text-accent-gold">Modern Developer</span>
          </h1>
          <p className="text-lg md:text-xl text-gray-300 max-w-2xl mx-auto mb-10 leading-relaxed">
            Explore the latest trends in AI, Web Development, and Software Engineering. 
            Curated by experts, powered by intelligence.
          </p>
          <div className="flex justify-center gap-4">
            <a href="#latest" className="bg-accent hover:bg-blue-600 text-white px-8 py-3 rounded-full font-bold transition-transform hover:scale-105 shadow-lg">
              Start Reading
            </a>
            <Link to="/editor" className="bg-white/10 hover:bg-white/20 text-white px-8 py-3 rounded-full font-bold backdrop-blur-sm transition-all flex items-center gap-2">
              <PenTool className="w-4 h-4" /> Write a Post
            </Link>
          </div>
        </div>
      </section>

      {/* Latest Posts Grid */}
      <section id="latest" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="flex justify-between items-end mb-12">
          <div>
            <h2 className="text-3xl font-bold text-gray-900 mb-2">Latest Articles</h2>
            <div className="h-1 w-20 bg-accent rounded-full" />
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[1, 2, 3].map((n) => (
              <div key={n} className="bg-white h-96 rounded-xl shadow-sm animate-pulse">
                <div className="h-48 bg-gray-200 rounded-t-xl" />
                <div className="p-6 space-y-4">
                  <div className="h-4 bg-gray-200 rounded w-1/4" />
                  <div className="h-8 bg-gray-200 rounded w-3/4" />
                  <div className="h-20 bg-gray-200 rounded" />
                </div>
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="text-center py-20 bg-red-50 rounded-xl border border-red-100">
            <p className="text-red-600 font-medium">Failed to load posts. Is the backend running?</p>
            <p className="text-sm text-red-500 mt-2">{error}</p>
          </div>
        ) : posts.length === 0 ? (
          <div className="text-center py-20 bg-gray-50 rounded-xl border border-gray-100">
            <p className="text-gray-500 text-lg">No posts yet. Be the first to write one!</p>
            <Link to="/editor" className="text-accent font-bold mt-4 inline-block hover:underline">
              Go to Editor
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {posts.map((post) => (
              <PostCard key={post.id} post={post} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
