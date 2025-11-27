/**
 * OG Images API Client
 * Handles all OG image generation and template management
 */

import { supabase } from '../lib/supabase';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

/**
 * Base fetch wrapper with error handling
 */
async function apiFetch(endpoint, options = {}) {
  const url = `${API_URL}${endpoint}`;
  
  try {
    const headers = {
      'Content-Type': 'application/json',
      ...options.headers,
    };

    const config = {
      ...options,
      headers,
    };

    if (config.body && typeof config.body === 'object' && !(config.body instanceof FormData)) {
      config.body = JSON.stringify(config.body);
    }

    const response = await fetch(url, config);

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      console.error(`OG Images API Error (${endpoint}):`, errorData);
      throw new Error(errorData.detail || `HTTP error! status: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error(`OG Images API Error (${endpoint}):`, error);
    throw error;
  }
}

/**
 * OG Images API
 */
export const ogImagesApi = {
  /**
   * Generate OG image with text overlays
   * @param {Object} data - Generation parameters
   * @param {string} data.title - Post title (max 60 chars)
   * @param {string} [data.featured_image_url] - Post's featured image URL (used as background)
   * @param {string} [data.author_name] - Author name
   * @param {string} [data.author_avatar] - Author avatar URL
   * @param {string} [data.category] - Post category
   * @param {string} [data.template] - Template name (fallback if no featured image)
   * @returns {Promise<Object>} Generated image URLs and metadata
   * 
   * @example
   * // With featured image
   * const result = await ogImagesApi.generate({
   *   title: "Complete Guide to React Hooks",
   *   featured_image_url: "https://example.com/image.jpg",
   *   author_name: "John Doe",
   *   category: "React"
   * });
   * 
   * // With template
   * const result = await ogImagesApi.generate({
   *   title: "10 Python Tips",
   *   template: "modern-blue",
   *   author_name: "Jane Smith",
   *   category: "Python"
   * });
   */
  generate: async (data) => {
    try {
      return await apiFetch('/api/og-images/generate', {
        method: 'POST',
        body: data,
      });
    } catch (error) {
      console.error('Generate OG image error:', error);
      throw error;
    }
  },

  /**
   * List available OG image templates
   * @returns {Promise<Array>} List of templates with thumbnails
   * 
   * @example
   * const templates = await ogImagesApi.listTemplates();
   * // Returns: [{ name: "modern-blue", display_name: "Modern Blue", thumbnail_url: "...", description: "..." }]
   */
  listTemplates: async () => {
    try {
      return await apiFetch('/api/og-images/templates');
    } catch (error) {
      console.error('List templates error:', error);
      throw error;
    }
  },

  /**
   * Upload a custom OG template (admin only)
   * @param {File} file - Image file (JPG, PNG, WebP)
   * @param {string} templateName - Name for the template
   * @returns {Promise<Object>} Upload result with template info
   * 
   * @example
   * const file = document.querySelector('input[type="file"]').files[0];
   * const result = await ogImagesApi.uploadTemplate(file, "custom-template");
   */
  uploadTemplate: async (file, templateName) => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      
      if (!session) {
        throw new Error('Authentication required');
      }

      const formData = new FormData();
      formData.append('file', file);
      formData.append('template_name', templateName);

      const response = await fetch(`${API_URL}/api/og-images/upload-template`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${session.access_token}`,
        },
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.detail || 'Upload failed');
      }

      return await response.json();
    } catch (error) {
      console.error('Upload template error:', error);
      throw error;
    }
  },

  /**
   * Delete an OG template (admin only)
   * @param {string} templateName - Name of template to delete
   * @returns {Promise<Object>} Deletion result
   * 
   * @example
   * await ogImagesApi.deleteTemplate("old-template");
   */
  deleteTemplate: async (templateName) => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      
      if (!session) {
        throw new Error('Authentication required');
      }

      return await apiFetch(`/api/og-images/templates/${templateName}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${session.access_token}`,
        },
      });
    } catch (error) {
      console.error('Delete template error:', error);
      throw error;
    }
  },
};

/**
 * Default export
 */
export default ogImagesApi;
