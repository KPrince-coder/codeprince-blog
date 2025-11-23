import ReactMarkdown from 'react-markdown';

export default function Content({ content }) {
  return (
    <article className="prose prose-lg prose-slate max-w-none font-serif">
      <ReactMarkdown
        components={{
          h2: ({node, ...props}) => <h2 className="text-3xl font-bold mt-12 mb-6 text-primary" {...props} />,
          p: ({node, ...props}) => <p className="mb-6 leading-relaxed text-gray-800" {...props} />,
          ul: ({node, ...props}) => <ul className="list-disc pl-6 mb-6 space-y-2" {...props} />,
          li: ({node, ...props}) => <li className="text-gray-800" {...props} />,
          blockquote: ({node, ...props}) => (
            <blockquote className="border-l-4 border-accent pl-4 italic my-8 text-gray-600 bg-gray-50 p-4 rounded-r-lg" {...props} />
          ),
        }}
      >
        {content}
      </ReactMarkdown>
    </article>
  );
}
