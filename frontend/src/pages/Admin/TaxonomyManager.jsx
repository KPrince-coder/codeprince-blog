import { useState, useEffect } from 'react';
import { 
  Tag, FolderTree, Plus, Edit2, Trash2, Save, X, 
  MoreVertical, GripVertical, Search, AlertCircle 
} from 'lucide-react';
import { 
  DndContext, 
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
  useSortable
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

import AdminLayout from '../../layouts/AdminLayout';
import { useAuth, usePermissions } from '../../hooks/useAuth';
import { categoriesApi, tagsApi } from '../../api/categories-tags';
import { useToast } from '../../contexts/ToastContext';
import Spinner from '../../components/UI/Spinner';
import ConfirmDialog from '../../components/UI/ConfirmDialog';

/**
 * Sortable Category Item Component
 */
function SortableCategoryItem({ category, level = 0, onEdit, onAddSubcategory, onDelete, canManage }) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
  } = useSortable({ id: category.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    marginLeft: `${level * 24}px`
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`
        group flex items-center justify-between p-3 mb-2 bg-white 
        border border-gray-200 rounded-lg shadow-sm hover:shadow-md transition-all
        ${level > 0 ? 'border-l-4 border-l-blue-500' : ''}
      `}
    >
      <div className="flex items-center gap-3">
        {canManage && (
          <div {...attributes} {...listeners} className="cursor-grab text-gray-400 hover:text-gray-600">
            <GripVertical size={16} />
          </div>
        )}
        <div className="flex items-center gap-2">
          <FolderTree size={18} className={level === 0 ? "text-blue-600" : "text-blue-400"} />
          <div>
            <div className="flex items-center gap-2">
              <h4 className="font-medium text-gray-900">{category.name}</h4>
              {level === 0 && category.children && category.children.length > 0 && (
                <span className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full">
                  {category.children.length} sub
                </span>
              )}
            </div>
            <p className="text-xs text-gray-500">/{category.slug}</p>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
        {canManage && (
          <>
            {/* Show "Add Subcategory" button only for root categories */}
            {level === 0 && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onAddSubcategory(category.id);
                }}
                className="p-1.5 text-gray-500 hover:text-green-600 hover:bg-green-50 rounded-md"
                title="Add Subcategory"
              >
                <Plus size={16} />
              </button>
            )}
            <button
              onClick={() => onEdit(category)}
              className="p-1.5 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded-md"
              title="Edit"
            >
              <Edit2 size={16} />
            </button>
            <button
              onClick={() => onDelete(category)}
              className="p-1.5 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-md"
              title="Delete"
            >
              <Trash2 size={16} />
            </button>
          </>
        )}
      </div>
    </div>
  );
}

/**
 * TaxonomyManager Component
 */
export default function TaxonomyManager() {
  const { user } = useAuth();
  const { role } = usePermissions();
  const toast = useToast();
  
  const [activeTab, setActiveTab] = useState('categories'); // 'categories' | 'tags'
  const [loading, setLoading] = useState(true);
  const [categories, setCategories] = useState([]);
  const [tags, setTags] = useState([]);
  const [allTags, setAllTags] = useState([]); // Store all tags for client-side filtering
  
  // Edit/Create State
  const [editingItem, setEditingItem] = useState(null); // { type: 'category'|'tag', data: ... }
  const [isCreating, setIsCreating] = useState(false);
  const [isCreatingSubcategory, setIsCreatingSubcategory] = useState(false);
  const [formData, setFormData] = useState({ name: '', slug: '', description: '', parent_id: null });
  const [isSlugManuallyEdited, setIsSlugManuallyEdited] = useState(false);
  
  // Search State
  const [tagSearch, setTagSearch] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  
  // Confirmation State
  const [confirm, setConfirm] = useState({ show: false, title: '', message: '', onConfirm: null });

  // Permissions
  const canManageCategories = ['admin', 'editor'].includes(role);
  const canManageTags = ['admin', 'editor', 'author'].includes(role);

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  useEffect(() => {
    fetchData();
  }, [activeTab]);

  // Debounced search effect for tags
  useEffect(() => {
    if (activeTab !== 'tags') return;
    
    const timer = setTimeout(() => {
      filterTags(tagSearch);
    }, 300); // 300ms debounce
    
    return () => clearTimeout(timer);
  }, [tagSearch, activeTab]);

  const fetchData = async () => {
    setLoading(true);
    try {
      if (activeTab === 'categories') {
        const data = await categoriesApi.getAll(true);
        setCategories(data);
      } else {
        // Fetch all tags for client-side filtering
        const data = await tagsApi.getAll('', 100); // Get up to 100 tags
        setAllTags(data);
        setTags(data);
      }
    } catch (error) {
      console.error('Error fetching data:', error);
      toast.error('Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  // Client-side tag filtering for instant search
  const filterTags = (searchTerm) => {
    setIsSearching(true);
    
    if (!searchTerm.trim()) {
      setTags(allTags);
    } else {
      const filtered = allTags.filter(tag => 
        tag.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        tag.slug.toLowerCase().includes(searchTerm.toLowerCase())
      );
      setTags(filtered);
    }
    
    setIsSearching(false);
  };

  // Clear search
  const clearSearch = () => {
    setTagSearch('');
    setTags(allTags);
  };

  // --- Category Handlers ---

  const handleDragEnd = async (event) => {
    if (!canManageCategories) return;
    
    const { active, over } = event;
    if (active.id !== over.id) {
      // Note: This is a simplified reorder. 
      // Real implementation needs to handle hierarchy updates in backend.
      // For now, we just update local state to demonstrate UI.
      setCategories((items) => {
        const oldIndex = items.findIndex((i) => i.id === active.id);
        const newIndex = items.findIndex((i) => i.id === over.id);
        return arrayMove(items, oldIndex, newIndex);
      });
      
      // TODO: Call backend to update order
      toast.info('Reordering saved (simulated)');
    }
  };

  // --- CRUD Handlers ---

  const handleSave = async (e) => {
    e.preventDefault();
    
    try {
      // Prepare data - slug is optional (database will auto-generate if empty)
      const dataToSend = {
        name: formData.name.trim(),
        // Only include slug if user provided one, otherwise let database generate it
        ...(formData.slug && formData.slug.trim() && { slug: formData.slug.trim() }),
        ...(formData.description && { description: formData.description.trim() }),
        ...(activeTab === 'categories' && formData.parent_id && { parent_id: formData.parent_id })
      };
      
      if (activeTab === 'categories') {
        if (editingItem) {
          await categoriesApi.update(editingItem.id, dataToSend);
          toast.success('Category updated');
        } else {
          await categoriesApi.create(dataToSend);
          toast.success('Category created');
        }
      } else {
        if (editingItem) {
          await tagsApi.update(editingItem.id, dataToSend);
          toast.success('Tag updated');
        } else {
          await tagsApi.create(dataToSend);
          toast.success('Tag created');
        }
      }
      
      closeModal();
      fetchData();
    } catch (error) {
      console.error('Error saving:', error);
      toast.error('Failed to save changes');
    }
  };

  const handleDelete = (item, type) => {
    setConfirm({
      show: true,
      title: `Delete ${type === 'category' ? 'Category' : 'Tag'}`,
      message: `Are you sure you want to delete "${item.name}"?`,
      onConfirm: async () => {
        try {
          if (type === 'category') {
            await categoriesApi.delete(item.id);
          } else {
            await tagsApi.delete(item.id);
          }
          toast.success(`${type === 'category' ? 'Category' : 'Tag'} deleted`);
          fetchData();
        } catch (error) {
          console.error('Error deleting:', error);
          toast.error('Failed to delete item');
        }
      }
    });
  };

  // Slug generation utility
  const generateSlug = (text) => {
    return text
      .toLowerCase()
      .trim()
      .replace(/[^\w\s-]/g, '') // Remove special characters
      .replace(/\s+/g, '-') // Replace spaces with hyphens
      .replace(/-+/g, '-') // Replace multiple hyphens with single hyphen
      .replace(/^-+|-+$/g, ''); // Remove leading/trailing hyphens
  };

  // Handle name change with auto-slug generation
  const handleNameChange = (newName) => {
    setFormData(prev => ({
      ...prev,
      name: newName,
      // Auto-generate slug only if user hasn't manually edited it
      slug: isSlugManuallyEdited ? prev.slug : generateSlug(newName)
    }));
  };

  // Handle manual slug edit
  const handleSlugChange = (newSlug) => {
    setIsSlugManuallyEdited(true);
    setFormData(prev => ({
      ...prev,
      slug: generateSlug(newSlug)
    }));
  };

  // Open modal for creating new item
  const openCreateModal = () => {
    setEditingItem(null);
    setIsCreatingSubcategory(false);
    setFormData({
      name: '',
      slug: '',
      description: '',
      parent_id: null
    });
    setIsSlugManuallyEdited(false);
    setIsCreating(true);
  };

  // Open modal for editing existing item
  const openEditModal = (item) => {
    setEditingItem(item);
    setIsCreatingSubcategory(false);
    setFormData({
      name: item.name || '',
      slug: item.slug || '',
      description: item.description || '',
      parent_id: item.parent_id || null
    });
    setIsSlugManuallyEdited(true);
    setIsCreating(true);
  };

  // Open modal for creating subcategory
  const openSubcategoryModal = (parentId) => {
    setEditingItem(null);
    setIsCreatingSubcategory(true);
    setFormData({
      name: '',
      slug: '',
      description: '',
      parent_id: parentId
    });
    setIsSlugManuallyEdited(false);
    setIsCreating(true);
  };

  const closeModal = () => {
    setIsCreating(false);
    setIsCreatingSubcategory(false);
    setEditingItem(null);
    setFormData({ name: '', slug: '', description: '', parent_id: null });
    setIsSlugManuallyEdited(false);
  };

  // --- Renderers ---

  const renderCategories = () => {
    // Flatten for sortable list (simplified for demo, real tree dnd is complex)
    // We'll just show root categories as sortable for now
    return (
      <DndContext 
        sensors={sensors} 
        collisionDetection={closestCenter}
        onDragEnd={handleDragEnd}
      >
        <SortableContext 
          items={categories.map(c => c.id)}
          strategy={verticalListSortingStrategy}
        >
          <div className="space-y-2">
            {categories.map(cat => (
              <div key={cat.id}>
                <SortableCategoryItem 
                  category={cat} 
                  onEdit={() => openEditModal(cat)}
                  onAddSubcategory={openSubcategoryModal}
                  onDelete={() => handleDelete(cat, 'category')}
                  canManage={canManageCategories}
                />
                {/* Render children recursively (non-sortable for now) */}
                {cat.children?.map(child => (
                  <SortableCategoryItem 
                    key={child.id} 
                    category={child} 
                    level={1}
                    onEdit={() => openEditModal(child)}
                    onAddSubcategory={openSubcategoryModal}
                    onDelete={() => handleDelete(child, 'category')}
                    canManage={canManageCategories}
                  />
                ))}
              </div>
            ))}
          </div>
        </SortableContext>
      </DndContext>
    );
  };

  const renderTags = () => (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {tags.map(tag => (
        <div 
          key={tag.id}
          className="bg-white p-4 rounded-lg border border-gray-200 shadow-sm hover:shadow-md transition-all flex justify-between items-start"
        >
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Tag size={16} className="text-blue-500" />
              <h4 className="font-medium text-gray-900">{tag.name}</h4>
            </div>
            <p className="text-xs text-gray-500 font-mono bg-gray-100 px-2 py-0.5 rounded inline-block">
              {tag.slug}
            </p>
          </div>
          
          {canManageTags && (
            <div className="flex gap-1">
              <button 
                onClick={() => openEditModal(tag)}
                className="p-1.5 text-gray-400 hover:text-blue-600 rounded-md hover:bg-blue-50"
              >
                <Edit2 size={14} />
              </button>
              <button 
                onClick={() => handleDelete(tag, 'tag')}
                className="p-1.5 text-gray-400 hover:text-red-600 rounded-md hover:bg-red-50"
              >
                <Trash2 size={14} />
              </button>
            </div>
          )}
        </div>
      ))}
    </div>
  );

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Taxonomy Manager</h2>
            <p className="text-gray-600 text-sm mt-1">
              Manage your content structure and organization
            </p>
          </div>
          
          <div className="flex items-center gap-3">
            <div className="bg-white p-1 rounded-lg border border-gray-200 flex">
              <button
                onClick={() => setActiveTab('categories')}
                className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                  activeTab === 'categories' 
                    ? 'bg-blue-50 text-blue-700' 
                    : 'text-gray-600 hover:bg-gray-50'
                }`}
              >
                Categories
              </button>
              <button
                onClick={() => setActiveTab('tags')}
                className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                  activeTab === 'tags' 
                    ? 'bg-blue-50 text-blue-700' 
                    : 'text-gray-600 hover:bg-gray-50'
                }`}
              >
                Tags
              </button>
            </div>
            
            {((activeTab === 'categories' && canManageCategories) || 
              (activeTab === 'tags' && canManageTags)) && (
              <button
                onClick={openCreateModal}
                className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors shadow-sm"
              >
                <Plus size={18} />
                <span className="hidden sm:inline">Add New</span>
              </button>
            )}
          </div>
        </div>

        {/* Search (Tags only) */}
        {activeTab === 'tags' && (
          <div className="flex items-center gap-3">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
              <input
                type="text"
                placeholder="Search tags by name or slug..."
                value={tagSearch}
                onChange={(e) => setTagSearch(e.target.value)}
                className="w-full pl-10 pr-10 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
              />
              {tagSearch && (
                <button
                  onClick={clearSearch}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                  title="Clear search"
                >
                  <X size={18} />
                </button>
              )}
            </div>
            {tagSearch && (
              <div className="text-sm text-gray-600">
                {isSearching ? (
                  <span className="flex items-center gap-2">
                    <Spinner size="sm" />
                    Searching...
                  </span>
                ) : (
                  <span>
                    {tags.length} {tags.length === 1 ? 'result' : 'results'}
                  </span>
                )}
              </div>
            )}
          </div>
        )}

        {/* Content Area */}
        {loading ? (
          <div className="flex justify-center py-12">
            <Spinner size="lg" />
          </div>
        ) : (
          <div className="bg-gray-50 rounded-xl p-6 min-h-[400px]">
            {activeTab === 'categories' ? renderCategories() : renderTags()}
            
            {/* Empty States */}
            {activeTab === 'categories' && categories.length === 0 && (
              <div className="text-center py-12 text-gray-500">
                <FolderTree size={48} className="mx-auto mb-4 opacity-20" />
                <p>No categories found. Create one to get started.</p>
              </div>
            )}
            {activeTab === 'tags' && tags.length === 0 && (
              <div className="text-center py-12 text-gray-500">
                <Tag size={48} className="mx-auto mb-4 opacity-20" />
                {tagSearch ? (
                  <>
                    <p className="font-medium text-gray-700">No tags match "{tagSearch}"</p>
                    <button
                      onClick={clearSearch}
                      className="mt-3 text-sm text-blue-600 hover:text-blue-700 font-medium"
                    >
                      Clear search
                    </button>
                  </>
                ) : (
                  <p>No tags found. Create one to get started.</p>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Create/Edit Modal */}
      {isCreating && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in duration-200">
            <div className="flex items-center justify-between p-4 border-b border-gray-100">
              <h3 className="text-lg font-semibold text-gray-900">
                {editingItem 
                  ? 'Edit' 
                  : isCreatingSubcategory 
                    ? 'Create Subcategory' 
                    : 'Create'
                } {activeTab === 'categories' ? 'Category' : 'Tag'}
              </h3>
              <button onClick={closeModal} className="text-gray-400 hover:text-gray-600">
                <X size={20} />
              </button>
            </div>
            
            <form onSubmit={handleSave} className="p-4 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => handleNameChange(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                  required
                  autoFocus
                  placeholder={activeTab === 'categories' ? 'e.g., Technology' : 'e.g., javascript'}
                />
              </div>
              
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-sm font-medium text-gray-700">
                    Slug
                    <span className="text-xs text-gray-500 ml-2">(optional - auto-generated from name)</span>
                  </label>
                  {isSlugManuallyEdited && (
                    <button
                      type="button"
                      onClick={() => {
                        setIsSlugManuallyEdited(false);
                        setFormData(prev => ({
                          ...prev,
                          slug: generateSlug(prev.name)
                        }));
                      }}
                      className="text-xs text-blue-600 hover:text-blue-700 font-medium"
                    >
                      Reset to auto
                    </button>
                  )}
                </div>
                <div className="relative">
                  <input
                    type="text"
                    value={formData.slug}
                    onChange={(e) => handleSlugChange(e.target.value)}
                    className={`w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none font-mono text-sm ${
                      isSlugManuallyEdited ? 'bg-white' : 'bg-gray-50'
                    }`}
                    placeholder="leave empty for auto-generation"
                  />
                  {formData.slug && (
                    <div className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-gray-400">
                      /{formData.slug}
                    </div>
                  )}
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  {isSlugManuallyEdited 
                    ? '🔒 Manual mode - slug won\'t auto-update. Click "Reset to auto" to re-enable.'
                    : '🔄 Auto mode - slug updates as you type the name.'
                  }
                </p>
              </div>

              {activeTab === 'categories' && (
                <>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Parent Category
                      <span className="text-xs text-gray-500 ml-2">(optional - for subcategories)</span>
                    </label>
                    <select
                      value={formData.parent_id || ''}
                      onChange={(e) => setFormData({ ...formData, parent_id: e.target.value || null })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none bg-white"
                      disabled={isCreatingSubcategory}
                    >
                      <option value="">None (Top-level category)</option>
                      {categories
                        .filter(cat => !cat.parent_id && cat.id !== editingItem?.id)
                        .map(cat => (
                          <option key={cat.id} value={cat.id}>
                            {cat.name}
                          </option>
                        ))}
                    </select>
                    {isCreatingSubcategory && (
                      <p className="text-xs text-blue-600 mt-1 flex items-center gap-1">
                        <FolderTree size={12} />
                        Creating subcategory under: {categories.find(c => c.id === formData.parent_id)?.name}
                      </p>
                    )}
                    {!isCreatingSubcategory && (
                      <p className="text-xs text-gray-500 mt-1">
                        Select a parent to create a subcategory. Max 2 levels deep.
                      </p>
                    )}
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                    <textarea
                      value={formData.description}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none resize-none"
                      rows={3}
                      placeholder="Optional description for this category"
                    />
                  </div>
                </>
              )}

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={closeModal}
                  className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium flex items-center gap-2"
                >
                  <Save size={18} />
                  Save
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        isOpen={confirm.show}
        onClose={() => setConfirm({ ...confirm, show: false })}
        onConfirm={confirm.onConfirm}
        title={confirm.title}
        message={confirm.message}
        type="warning"
      />
    </AdminLayout>
  );
}
