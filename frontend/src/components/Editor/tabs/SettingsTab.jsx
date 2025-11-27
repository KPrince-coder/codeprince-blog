import CategorySelector from '../CategorySelector';
import TagSelector from '../TagSelector';
import ImageUploader from '../ImageUploader';
import PublishingControls from '../PublishingControls';

/**
 * SettingsTab
 * Post settings including categories, tags, featured image, and publishing controls
 */
export default function SettingsTab({ formData, setFormData }) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Left Column - Organization & Media */}
      <div className="lg:col-span-2 space-y-6">
        {/* Category Selection */}
        <CategorySelector
          value={formData.categoryId}
          onChange={(id, category) => setFormData({ ...formData, categoryId: id, category: category })}
        />

        {/* Tag Selection */}
        <TagSelector
          value={formData.tags}
          onChange={(tags) => setFormData({ ...formData, tags })}
          maxTags={10}
        />

        {/* Featured Image */}
        <ImageUploader
          value={formData.featuredImage}
          onChange={(image) => setFormData({ ...formData, featuredImage: image })}
          bucket="post-images"
          maxSize={5}
        />
      </div>

      {/* Right Column - Publishing Controls */}
      <div className="lg:col-span-1">
        <div className="sticky top-24">
          <PublishingControls
            value={{
              visibility: formData.visibility,
              password: formData.password,
              scheduledAt: formData.scheduledAt,
              enableComments: formData.enableComments,
              enableToc: formData.enableToc,
            }}
            onChange={(settings) => setFormData({
              ...formData,
              visibility: settings.visibility,
              password: settings.password,
              scheduledAt: settings.scheduledAt,
              enableComments: settings.enableComments,
              enableToc: settings.enableToc,
            })}
          />
        </div>
      </div>
    </div>
  );
}
