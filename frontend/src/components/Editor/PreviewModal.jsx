import { X } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';

export default function PreviewModal({ isOpen, onClose, title, content }) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden flex flex-col">
        {/* Modal Header */}
        <div className="flex justify-between items-center p-6 border-b border-gray-200 bg-gray-50">
          <div>
            <h2 className="text-xl font-bold text-gray-900">Preview</h2>
            <p className="text-sm text-gray-600 mt-1">How your post will look to readers</p>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-200 rounded-lg transition-colors"
            aria-label="Close preview"
          >
            <X className="w-5 h-5 text-gray-600" />
          </button>
        </div>

        {/* Preview Content */}
        <div className="flex-1 overflow-y-auto p-8">
          <article className="prose prose-lg max-w-none">
            {/* Title */}
            {title && (
              <h1 className="font-serif text-5xl font-bold text-gray-900 mb-8 leading-tight">
                {title}
              </h1>
            )}

            {/* Content */}
            {content ? (
              <ReactMarkdown
                components={{
                  // Custom code block rendering with syntax highlighting
                  code({ node, inline, className, children, ...props }) {
                    const match = /language-(\w+)/.exec(className || '');
                    const language = match ? match[1] : 'text';
                    
                    return !inline ? (
                      <div className="my-6 rounded-lg overflow-hidden shadow-md">
                        <SyntaxHighlighter
                          style={vscDarkPlus}
                          language={language}
                          PreTag="div"
                          customStyle={{
                            margin: 0,
                            borderRadius: '0.5rem',
                            fontSize: '0.9rem',
                            padding: '1.5rem',
                          }}
                          {...props}
                        >
                          {String(children).replace(/\n$/, '')}
                        </SyntaxHighlighter>
                      </div>
                    ) : (
                      <code
                        className="bg-gray-100 text-red-600 px-2 py-0.5 rounded text-sm font-mono"
                        {...props}
                      >
                        {children}
                      </code>
                    );
                  },
                  // Style headings
                  h1: ({ children }) => (
                    <h1 className="text-4xl font-serif font-bold mt-8 mb-4 text-gray-900">
                      {children}
                    </h1>
                  ),
                  h2: ({ children }) => (
                    <h2 className="text-3xl font-serif font-bold mt-8 mb-4 text-gray-900">
                      {children}
                    </h2>
                  ),
                  h3: ({ children }) => (
                    <h3 className="text-2xl font-serif font-bold mt-6 mb-3 text-gray-900">
                      {children}
                    </h3>
                  ),
                  // Style links
                  a: ({ children, href }) => (
                    <a
                      href={href}
                      className="text-accent hover:text-blue-700 underline font-medium"
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {children}
                    </a>
                  ),
                  // Style blockquotes
                  blockquote: ({ children }) => (
                    <blockquote className="border-l-4 border-accent pl-4 italic text-gray-700 my-4">
                      {children}
                    </blockquote>
                  ),
                  // Style images
                  img: ({ src, alt }) => (
                    <img
                      src={src}
                      alt={alt}
                      className="rounded-lg shadow-md my-6 w-full"
                    />
                  ),
                  // Style lists
                  ul: ({ children }) => (
                    <ul className="list-disc list-inside space-y-2 my-4 text-gray-700">
                      {children}
                    </ul>
                  ),
                  ol: ({ children }) => (
                    <ol className="list-decimal list-inside space-y-2 my-4 text-gray-700">
                      {children}
                    </ol>
                  ),
                }}
              >
                {content}
              </ReactMarkdown>
            ) : (
              <p className="text-gray-400 italic">No content to preview yet. Start writing!</p>
            )}
          </article>
        </div>

        {/* Modal Footer */}
        <div className="p-6 border-t border-gray-200 bg-gray-50 flex justify-end">
          <button
            onClick={onClose}
            className="px-6 py-2 bg-primary text-white rounded-lg hover:bg-primary-light transition-colors font-medium"
          >
            Close Preview
          </button>
        </div>
      </div>
    </div>
  );
}
