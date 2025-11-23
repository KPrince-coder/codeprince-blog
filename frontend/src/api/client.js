/**
 * API Client for Backend Communication
 * Centralizes all API calls and configuration
 */

import { supabase } from '../lib/supabase';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

/**
 * Base fetch wrapper with error handling
 */
async function apiFetch(endpoint, options = {}) {
  const url = `${API_URL}${endpoint}`;
  
  try {
    const response = await fetch(url, {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error(`API Error (${endpoint}):`, error);
    throw error;
  }
}

/**
 * Posts API
 */
export const postsApi = {
  /**
   * Get all posts
   */
  getAll: async () => {
    return apiFetch('/api/posts/');
  },

  /**
   * Get a single post by ID
   */
  getById: async (id) => {
    return apiFetch(`/api/posts/${id}`);
  },

  /**
   * Create a new post
   */
  create: async (postData, token) => {
    return apiFetch('/api/posts/', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify(postData),
    });
  },

  /**
   * Update a post
   */
  update: async (id, postData, token) => {
    return apiFetch(`/api/posts/${id}`, {
      method: 'PUT',
      headers: {
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify(postData),
    });
  },

  /**
   * Delete a post
   */
  delete: async (id, token) => {
    return apiFetch(`/api/posts/${id}`, {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    });
  },
};

/**
 * AI Agents API
 */
export const agentsApi = {
  /**
   * SEO Analysis
   */
  analyzeSeo: async (content) => {
    return apiFetch('/api/agents/seo/analyze', {
      method: 'POST',
      body: JSON.stringify({ content }),
    });
  },

  /**
   * Content Review
   */
  reviewContent: async (content) => {
    return apiFetch('/api/agents/review', {
      method: 'POST',
      body: JSON.stringify({ content }),
    });
  },

  /**
   * Generate Outline
   */
  createOutline: async (topic) => {
    return apiFetch('/api/agents/create/outline', {
      method: 'POST',
      body: JSON.stringify({ topic }),
    });
  },

  /**
   * Generate Titles
   */
  createTitles: async (topic) => {
    return apiFetch('/api/agents/create/titles', {
      method: 'POST',
      body: JSON.stringify({ topic }),
    });
  },

  /**
   * Reader Chat
   */
  readerChat: async (query, context) => {
    return apiFetch('/api/agents/reader/chat', {
      method: 'POST',
      body: JSON.stringify({ query, context }),
    });
  },
};

/**
 * Get the base API URL (useful for debugging or display)
 */
export const getApiUrl = () => API_URL;

/**
 * Default export for convenience
 */
export default {
  posts: postsApi,
  agents: agentsApi,
  storage: storageApi,
  engagement: engagementApi,
  getApiUrl,
};

