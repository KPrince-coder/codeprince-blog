import { useParams } from 'react-router-dom';
import Hero from '../components/Blog/Hero';
import Content from '../components/Blog/Content';
import AuthorCard from '../components/Blog/AuthorCard';
import Sidebar from '../components/Blog/Sidebar';
import ReaderAssistant from '../components/Blog/ReaderAssistant';

// Mock Data (Replace with Supabase fetch later)
const MOCK_POST = {
  id: 1,
  title: "The Future of AI in Web Development",
  author: "Prince",
  date: "Nov 23, 2025",
  readTime: 5,
  imageUrl: "https://images.unsplash.com/photo-1677442136019-21780ecad995?q=80&w=2832&auto=format&fit=crop",
  content: `
## Introduction

Artificial Intelligence is rapidly transforming how we build and interact with the web. From code generation to personalized user experiences, the possibilities are endless.

## The Rise of AI Agents

AI agents are autonomous programs that can perceive their environment and take actions to achieve goals. In web development, this means:

- **Automated Testing**: Agents that can explore your site and find bugs.
- **Content Creation**: Assistants that help draft and refine blog posts.
- **Personalization**: Dynamic interfaces that adapt to user behavior in real-time.

> "The best way to predict the future is to invent it." - Alan Kay

## Why React + Vite?

For this project, we chose **React** and **Vite** for their performance and developer experience. Coupled with **FastAPI** for the backend, we have a robust full-stack architecture capable of handling complex AI workloads.

## Conclusion

We are just scratching the surface of what's possible. Stay tuned for more updates!
  `,
  authorBio: "Full-stack developer and AI enthusiast building the next generation of web apps.",
  authorAvatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Prince",
  toc: [
    { id: "introduction", title: "Introduction" },
    { id: "the-rise-of-ai-agents", title: "The Rise of AI Agents" },
    { id: "why-react-vite", title: "Why React + Vite?" },
    { id: "conclusion", title: "Conclusion" }
  ]
};

export default function PostView() {
  const { id } = useParams();
  // In a real app, fetch post by ID here. Using mock data for now.
  const post = MOCK_POST;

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
