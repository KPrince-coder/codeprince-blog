import RichMarkdownEditor from '../RichMarkdownEditor';
import SlugInput from '../SlugInput';

/**
 * ContentTab
 * Main content editing tab with title, slug, and markdown editor
 */
export default function ContentTab({ formData, setFormData }) {
  return (
    <div className="space-y-6">
      {/* Title Input */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Post Title *
        </label>
        <input
          type="text"
          value={formData.title}
          onChange={(e) => setFormData({ ...formData, title: e.target.value })}
          placeholder="Enter your post title..."
          className="w-full px-4 py-3 text-2xl font-bold border border-gray-300
                   rounded-lg bg-white text-gray-900
                   focus:ring-2 focus:ring-blue-500 focus:border-transparent
                   placeholder-gray-400"
          required
        />
        <p className="mt-1 text-sm text-gray-500">
          50-60 characters optimal for SEO
        </p>
      </div>

      {/* Slug Input */}
      <SlugInput
        title={formData.title}
        value={formData.slug}
        onChange={(slug) => setFormData({ ...formData, slug })}
      />

      {/* Content Editor */}
      <div>
        <label className="block text-sm font-medium text-gray-900 mb-2">
          Content *
        </label>
        <div className="prose-editor">
          <RichMarkdownEditor
            value={formData.content}
            onChange={(value) => setFormData({ ...formData, content: value || '' })}
            placeholder="Write your post content in Markdown... Use the toolbar above or type directly."
          />
        </div>
        <p className="mt-1 text-sm text-gray-500">
          Supports Markdown formatting. Aim for 1000+ words for better SEO.
        </p>
      </div>

      {/* Excerpt (Optional) */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Excerpt (Optional)
        </label>
        <textarea
          value={formData.excerpt}
          onChange={(e) => setFormData({ ...formData, excerpt: e.target.value })}
          placeholder="Brief summary of your post (auto-generated if left empty)..."
          rows={3}
          maxLength={500}
          className="w-full px-4 py-3 border border-gray-300 rounded-lg
                   bg-white text-gray-900
                   focus:ring-2 focus:ring-blue-500 focus:border-transparent
                   placeholder-gray-400 resize-none"
        />
        <p className="mt-1 text-sm text-gray-500">
          {formData.excerpt?.length || 0} / 500 characters
        </p>
      </div>
    </div>
  );
}
