import { Link } from 'react-router-dom';
import { PenTool } from 'lucide-react';

export default function Header() {
  return (
    <header className="bg-surface border-b border-gray-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          <div className="flex items-center">
            <Link to="/" className="flex items-center gap-2">
              <PenTool className="h-8 w-8 text-accent" />
              <span className="font-serif text-2xl font-bold text-primary">
                Antigravity Blog
              </span>
            </Link>
          </div>
          
          <nav className="hidden md:flex space-x-8">
            <Link to="/" className="text-gray-600 hover:text-accent font-medium transition-colors">
              Home
            </Link>
            <Link to="/about" className="text-gray-600 hover:text-accent font-medium transition-colors">
              About
            </Link>
            <Link to="/login" className="text-gray-600 hover:text-accent font-medium transition-colors">
              Sign In
            </Link>
            <Link 
              to="/register" 
              className="bg-primary text-white px-4 py-2 rounded-md hover:bg-primary-light transition-colors font-medium"
            >
              Get Started
            </Link>
          </nav>
        </div>
      </div>
    </header>
  );
}
