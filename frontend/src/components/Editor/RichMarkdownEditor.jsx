import MDEditor from '@uiw/react-md-editor';
import rehypeSanitize from 'rehype-sanitize';
import { 
  Bold, Italic, List, ListOrdered, Code, Quote, Link as LinkIcon,
  Heading1, Heading2, Image as ImageIcon, Eye, EyeOff
} from 'lucide-react';
import { useState } from 'react';

export default function RichMarkdownEditor({ value, onChange, placeholder = "Write your content in Markdown..." }) {
  const [showPreview, setShowPreview] = useState(true);

  const insertMarkdown = (before, after = '') => {
    const textarea = document.querySelector('.w-md-editor-text-input');
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const selectedText = value.substring(start, end) || 'text';
    const newText = value.substring(0, start) + before + selectedText + after + value.substring(end);
    
    onChange(newText);
    
    // Restore focus and selection
    setTimeout(() => {
      textarea.focus();
      const newCursorPos = start + before.length + selectedText.length;
      textarea.setSelectionRange(newCursorPos, newCursorPos);
    }, 0);
  };

  const toolbarActions = [
    {
      icon: <Bold className="w-4 h-4" />,
      label: 'Bold',
      action: () => insertMarkdown('**', '**')
    },
    {
      icon: <Italic className="w-4 h-4" />,
      label: 'Italic',
      action: () => insertMarkdown('*', '*')
    },
    {
      icon: <Heading1 className="w-4 h-4" />,
      label: 'Heading 1',
      action: () => insertMarkdown('\n## ', '\n')
    },
    {
      icon: <Heading2 className="w-4 h-4" />,
      label: 'Heading 2',
      action: () => insertMarkdown('\n### ', '\n')
    },
    {
      icon: <List className="w-4 h-4" />,
      label: 'Bullet List',
      action: () => insertMarkdown('\n- ', '\n')
    },
    {
      icon: <ListOrdered className="w-4 h-4" />,
      label: 'Numbered List',
      action: () => insertMarkdown('\n1. ', '\n')
    },
    {
      icon: <LinkIcon className="w-4 h-4" />,
      label: 'Link',
      action: () => insertMarkdown('[', '](https://)')
    },
    {
      icon: <ImageIcon className="w-4 h-4" />,
      label: 'Image',
      action: () => insertMarkdown('![alt text](', ')')
    },
    {
      icon: <Code className="w-4 h-4" />,
      label: 'Code',
      action: () => insertMarkdown('`', '`')
    },
    {
      icon: <Quote className="w-4 h-4" />,
      label: 'Quote',
      action: () => insertMarkdown('\n> ', '\n')
    },
  ];

  return (
    <div className="rich-markdown-editor" data-color-mode="light">
      {/* Custom Toolbar */}
      <div className="bg-gray-50 border border-gray-200 rounded-t-lg p-2 flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-1 flex-wrap">
          {toolbarActions.map((action, idx) => (
            <button
              key={idx}
              onClick={action.action}
              className="p-2 hover:bg-gray-200 rounded transition-colors group relative"
              title={action.label}
              type="button"
            >
              {action.icon}
              <span className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-2 py-1 bg-gray-900 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">
                {action.label}
              </span>
            </button>
          ))}
        </div>
        
        <button
          onClick={() => setShowPreview(!showPreview)}
          className="flex items-center gap-2 px-3 py-1.5 bg-white border border-gray-300 rounded hover:bg-gray-50 transition-colors text-sm font-medium"
          type="button"
        >
          {showPreview ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          {showPreview ? 'Edit Only' : 'Show Preview'}
        </button>
      </div>

      {/* Markdown Editor */}
      <MDEditor
        value={value}
        onChange={onChange}
        preview={showPreview ? 'live' : 'edit'}
        height={600}
        textareaProps={{
          placeholder: placeholder
        }}
        previewOptions={{
          rehypePlugins: [[rehypeSanitize]],
        }}
        hideToolbar={true} // We use custom toolbar
        className="border border-t-0 border-gray-200 rounded-b-lg overflow-hidden"
      />

      {/* Keyboard Shortcuts Help */}
      <div className="mt-2 text-xs text-gray-500 flex flex-wrap gap-4">
        <span>💡 <strong>Tip:</strong> Use Markdown for formatting</span>
        <span><strong>Ctrl+B</strong> Bold</span>
        <span><strong>Ctrl+I</strong> Italic</span>
        <span><strong>Ctrl+K</strong> Link</span>
      </div>
    </div>
  );
}
