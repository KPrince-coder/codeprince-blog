import { Mail } from 'lucide-react';

export default function Sidebar({ tableOfContents }) {
  return (
    <aside className="space-y-8 sticky top-24">
      {/* Table of Contents */}
      {tableOfContents && tableOfContents.length > 0 && (
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
          <h3 className="font-bold text-gray-900 mb-4 uppercase text-xs tracking-wider">Table of Contents</h3>
          <nav>
            <ul className="space-y-2 text-sm">
              {tableOfContents.map((item, index) => (
                <li key={index}>
                  <a 
                    href={`#${item.id}`} 
                    className="text-gray-600 hover:text-accent transition-colors block py-1 border-l-2 border-transparent hover:border-accent pl-3 -ml-3"
                  >
                    {item.title}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      )}

      {/* Newsletter Signup */}
      <div className="bg-primary text-white p-6 rounded-lg shadow-lg">
        <div className="flex items-center gap-3 mb-4">
          <Mail className="w-6 h-6 text-accent" />
          <h3 className="font-bold text-lg">Weekly Insights</h3>
        </div>
        <p className="text-gray-300 text-sm mb-4">
          Get the latest AI trends and tips delivered straight to your inbox.
        </p>
        <form className="space-y-3">
          <input 
            type="email" 
            placeholder="Your email address" 
            className="w-full px-3 py-2 rounded bg-gray-800 border border-gray-700 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-accent"
          />
          <button className="w-full bg-accent text-white font-bold py-2 rounded hover:bg-blue-600 transition-colors">
            Subscribe
          </button>
        </form>
      </div>
    </aside>
  );
}
