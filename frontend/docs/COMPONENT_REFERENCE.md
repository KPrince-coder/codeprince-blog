# Component Quick Reference

Quick lookup for Enhanced Editor components.

---

## CategorySelector

```jsx
import CategorySelector from './components/Editor/CategorySelector';

<CategorySelector
  value={categoryId}           // UUID or null
  onChange={(id) => {...}}
  className="mb-4"
/>
```

**Features**: Hierarchical dropdown, auto-fetch, loading states

---

## TagSelector

```jsx
import TagSelector from './components/Editor/TagSelector';

<TagSelector
  value={selectedTags}         // [{id, name}, ...]
  onChange={(tags) => {...}}
  maxTags={10}
  className="mb-4"
/>
```

**Keyboard**:

- `Enter` → Add tag
- `Backspace` → Remove last tag
- `Esc` → Close dropdown

**Features**: Autocomplete (2+ chars), create on-the-fly, visual chips

---

## SlugInput

```jsx
import SlugInput from './components/Editor/SlugInput';

<SlugInput
  title={postTitle}
  value={slug}
  onChange={(slug) => {...}}
  postId={null}
  className="mb-4"
/>
```

**Features**: Auto-generate, manual override, regenerate button, URL preview, uniqueness validation

---

## API Modules

### Categories

```javascript
import { categoriesApi } from "../api/categories-tags";

await categoriesApi.getAll(includeSubcategories);
await categoriesApi.create({ name, slug, parent_id, description });
await categoriesApi.update(id, data);
await categoriesApi.delete(id);
```

### Tags

```javascript
import { tagsApi } from "../api/categories-tags";

await tagsApi.getAll(search, limit);
await tagsApi.getPopular(limit);
await tagsApi.create({ name, slug });
await tagsApi.update(id, data);
await tagsApi.delete(id);
```

---

## Common Patterns

### Initialize Empty State

```javascript
const [formData, setFormData] = useState({
  title: "",
  slug: "",
  categoryId: null,
  tags: [],
  metaDescription: "",
  focusKeyword: "",
});
```

### Handle Tag Selection

```javascript
const handleTagsChange = (newTags) => {
  if (newTags.length > 10) {
    alert("Maximum 10 tags allowed");
    return;
  }
  setFormData({ ...formData, tags: newTags });
};
```

### Auto-Generate Slug

```javascript
// SlugInput handles this automatically when title changes
// Just pass the title prop
<SlugInput title={formData.title} ... />
```

---

## Styling

All components support dark mode via Tailwind classes:

- `bg-white dark:bg-gray-800`
- `text-gray-900 dark:text-gray-100`
- `border-gray-300 dark:border-gray-600`

Custom styling via `className` prop.
