import { Link } from 'react-router-dom';
import { Calendar, User, ArrowRight } from 'lucide-react';

export default function PostCard({ post }) {
  // Create a brief excerpt from the content
  const excerpt = post.content
    ? post.content.substring(0, 150).replace(/[#*`]/g, '') + '...'
    : 'No content available.';

  return (
    <article className="bg-white rounded-xl shadow-sm hover:shadow-md transition-shadow border border-gray-100 overflow-hidden flex flex-col h-full">
      {/* Image */}
      <div className="h-48 overflow-hidden relative group">
        <img 
          src={post.image_url || "https://images.unsplash.com/photo-1499750310159-5b600aaf0321?q=80&w=2969&auto=format&fit=crop"} 
          alt={post.title}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-black/10 group-hover:bg-black/0 transition-colors" />
      </div>

      {/* Content */}
      <div className="p-6 flex-1 flex flex-col">
        <div className="flex items-center gap-4 text-xs text-gray-500 mb-3">
          <span className="flex items-center gap-1">
            <Calendar className="w-3 h-3" />
            {new Date(post.created_at).toLocaleDateString()}
          </span>
          <span className="flex items-center gap-1">
            <User className="w-3 h-3" />
            {post.profiles?.full_name || 'Unknown Author'}
          </span>
        </div>

        <Link to={`/post/${post.id}`}>
          <h2 className="text-xl font-bold text-gray-900 mb-3 hover:text-accent transition-colors line-clamp-2">
            {post.title}
          </h2>
        </Link>

        <p className="text-gray-600 text-sm mb-6 line-clamp-3 flex-1">
          {excerpt}
        </p>

        <Link 
          to={`/post/${post.id}`} 
          className="inline-flex items-center gap-2 text-accent font-semibold text-sm hover:gap-3 transition-all"
        >
          Read Article <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </article>
  );
}
