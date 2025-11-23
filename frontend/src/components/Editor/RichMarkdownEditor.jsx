import MDEditor from '@uiw/react-md-editor';
import Editor from '@monaco-editor/react';
import rehypeSanitize from 'rehype-sanitize';
import { 
  Bold, Italic, List, ListOrdered, Code2, Quote, Link as LinkIcon,
  Heading1, Heading2, Image as ImageIcon, Eye, EyeOff, Terminal, X
} from 'lucide-react';
import { useState } from 'react';

export default function RichMarkdownEditor({ value, onChange, placeholder = "Write your content in Markdown..." }) {
  const [showPreview, setShowPreview] = useState(true);
  const [showCodeEditor, setShowCodeEditor] = useState(false);
  const [codeEditorLanguage, setCodeEditorLanguage] = useState('javascript');
  const [codeEditorContent, setCodeEditorContent] = useState('');

  const insertMarkdown = (before, after = '') => {
    const textarea = document.querySelector('.w-md-editor-text-input');
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const selectedText = value.substring(start, end) || 'text';
    const newText = value.substring(0, start) + before + selectedText + after + value.substring(end);
    
    onChange(newText);
    
    setTimeout(() => {
      textarea.focus();
      const newCursorPos = start + before.length + selectedText.length;
      textarea.setSelectionRange(newCursorPos, newCursorPos);
    }, 0);
  };

  const insertCodeBlock = () => {
    setCodeEditorContent('');
    setShowCodeEditor(true);
  };

  const handleCodeInsert = () => {
    const codeBlock = `\n\`\`\`${codeEditorLanguage}\n${codeEditorContent}\n\`\`\`\n`;
    onChange(value + codeBlock);
    setShowCodeEditor(false);
    setCodeEditorContent('');
  };

  const toolbarActions = [
    {
      icon: <Bold className="w-4 h-4" />,
      label: 'Bold (Ctrl+B)',
      action: () => insertMarkdown('**', '**')
    },
    {
      icon: <Italic className="w-4 h-4" />,
      label: 'Italic (Ctrl+I)',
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
      label: 'Link (Ctrl+K)',
      action: () => insertMarkdown('[', '](https://)')
    },
    {
      icon: <ImageIcon className="w-4 h-4" />,
      label: 'Image',
      action: () => insertMarkdown('![alt text](', ')')
    },
    {
      icon: <Code2 className="w-4 h-4" />,
      label: 'Inline Code',
      action: () => insertMarkdown('`', '`')
    },
    {
      icon: <Terminal className="w-4 h-4" />,
      label: 'Code Block (IDE)',
      action: insertCodeBlock,
      highlight: true
    },
    {
      icon: <Quote className="w-4 h-4" />,
      label: 'Quote',
      action: () => insertMarkdown('\n> ', '\n')
    },
  ];

  const languages = [
    { value: 'javascript', label: 'JavaScript' },
    { value: 'typescript', label: 'TypeScript' },
    { value: 'python', label: 'Python' },
    { value: 'java', label: 'Java' },
    { value: 'csharp', label: 'C#' },
    { value: 'cpp', label: 'C++' },
    { value: 'go', label: 'Go' },
    { value: 'rust', label: 'Rust' },
    { value: 'ruby', label: 'Ruby' },
    { value: 'php', label: 'PHP' },
    { value: 'html', label: 'HTML' },
    { value: 'css', label: 'CSS' },
    { value: 'json', label: 'JSON' },
    { value: 'yaml', label: 'YAML' },
    { value: 'sql', label: 'SQL' },
    { value: 'bash', label: 'Bash' },
    { value: 'markdown', label: 'Markdown' },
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
              className={`p-2 ${action.highlight ? 'bg-blue-100 hover:bg-blue-200 text-blue-700' : 'hover:bg-gray-200'} rounded transition-colors group relative`}
              title={action.label}
              type="button"
            >
              {action.icon}
              <span className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-2 py-1 bg-gray-900 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none z-10">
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
        hideToolbar={true}
        className="border border-t-0 border-gray-200 rounded-b-lg overflow-hidden"
      />

      {/* Monaco Code Editor Modal */}
      {showCodeEditor && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-5xl w-full max-h-[90vh] overflow-hidden flex flex-col">
            {/* Header */}
            <div className="flex justify-between items-center p-4 border-b border-gray-200 bg-gray-50">
              <div className="flex items-center gap-4">
                <h3 className="font-bold text-gray-900 flex items-center gap-2">
                  <Terminal className="w-5 h-5 text-blue-600" />
                  VSCode-Style Code Editor
                </h3>
                <select
                  value={codeEditorLanguage}
                  onChange={(e) => setCodeEditorLanguage(e.target.value)}
                  className="px-3 py-1.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  {languages.map((lang) => (
                    <option key={lang.value} value={lang.value}>
                      {lang.label}
                    </option>
                  ))}
                </select>
              </div>
              <button
                onClick={() => setShowCodeEditor(false)}
                className="p-2 hover:bg-gray-200 rounded-lg transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Monaco Editor */}
            <div className="flex-1 overflow-hidden">
              <Editor
                height="500px"
                language={codeEditorLanguage}
                value={codeEditorContent}
                onChange={(value) => setCodeEditorContent(value || '')}
                theme="vs-dark"
                options={{
                  minimap: { enabled: true },
                  fontSize: 14,
                  lineNumbers: 'on',
                  roundedSelection: true,
                  scrollBeyondLastLine: false,
                  automaticLayout: true,
                  tabSize: 2,
                  insertSpaces: true,
                  formatOnPaste: true,
                  formatOnType: true,
                  autoIndent: 'full',
                  bracketPairColorization: { enabled: true },
                  suggest: {
                    showWords: true,
                    showSnippets: true,
                  },
                  quickSuggestions: true,
                  wordWrap: 'on',
                }}
              />
            </div>

            {/* Footer */}
            <div className="p-4 border-t border-gray-200 bg-gray-50 flex justify-between items-center">
              <p className="text-sm text-gray-600">
                💡 <strong>Tip:</strong> Use Ctrl+Space for autocomplete, Ctrl+/ for comments, Shift+Alt+F to format
              </p>
              <div className="flex gap-2">
                <button
                  onClick={() => setShowCodeEditor(false)}
                  className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-100 transition-colors font-medium text-sm"
                >
                  Cancel
                </button>
                <button
                  onClick={handleCodeInsert}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium text-sm"
                >
                  Insert Code Block
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Keyboard Shortcuts Help */}
      <div className="mt-2 text-xs text-gray-500 flex flex-wrap gap-4">
        <span>💡 <strong>Tip:</strong> Use Markdown for formatting</span>
        <span><strong>Ctrl+B</strong> Bold</span>
        <span><strong>Ctrl+I</strong> Italic</span>
        <span><strong>Ctrl+K</strong> Link</span>
        <span className="text-blue-600 font-semibold">Click <Terminal className="w-3 h-3 inline" /> for IDE-style code editor</span>
      </div>
    </div>
  );
}
