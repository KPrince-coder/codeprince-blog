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
 * Storage API for uploading and managing files
 */
export const storageApi = {
  /**
   * Upload avatar for a user
   */
  uploadAvatar: async (file, userId) => {
    const fileExt = file.name.split('.').pop();
    const fileName = `${userId}/avatar.${fileExt}`;
    
    const { data, error } = await supabase.storage
      .from('avatars')
      .upload(fileName, file, {
        cacheControl: '3600',
        upsert: true
      });

    if (error) throw error;
    
    return {
      path: data.path,
      publicUrl: supabase.storage.from('avatars').getPublicUrl(data.path).data.publicUrl
    };
  },

  /**
   * Upload post image
   */
  uploadPostImage: async (file, postId, imageName = 'featured') => {
    const fileExt = file.name.split('.').pop();
    const fileName = `${postId}/${imageName}-${Date.now()}.${fileExt}`;
    
    const { data, error } = await supabase.storage
      .from('post-images')
      .upload(fileName, file, {
        cacheControl: '3600',
        upsert: false
      });

    if (error) throw error;
    
    return {
      path: data.path,
      publicUrl: supabase.storage.from('post-images').getPublicUrl(data.path).data.publicUrl
    };
  },

  /**
   * Delete an image from storage
   */
  deleteImage: async (bucket, path) => {
    const { error } = await supabase.storage
      .from(bucket)
      .remove([path]);

    if (error) throw error;
    return true;
  },

  /**
   * Get public URL for a storage path
   */
  getPublicUrl: (bucket, path) => {
    return supabase.storage.from(bucket).getPublicUrl(path).data.publicUrl;
  },
};

/**
 * Engagement API for likes, shares, bookmarks
 */
export const engagementApi = {
  /**
   * Toggle like on a post
   */
  toggleLike: async (postId, userId) => {
    const { data: existing } = await supabase
      .from('post_engagement')
      .select('id')
      .eq('post_id', postId)
      .eq('user_id', userId)
      .eq('engagement_type', 'like')
      .single();

    if (existing) {
      const { error } = await supabase
        .from('post_engagement')
        .delete()
        .eq('id', existing.id);
      
      if (error) throw error;
      return { liked: false };
    } else {
      const { error } = await supabase
        .from('post_engagement')
        .insert({ post_id: postId, user_id: userId, engagement_type: 'like' });
      
      if (error) throw error;
      return { liked: true };
    }
  },

  /**
   * Get engagement counts for a post
   */
  getCounts: async (postId) => {
    const { data, error } = await supabase
      .from('post_engagement')
      .select('engagement_type')
      .eq('post_id', postId);

    if (error) throw error;

    const counts = {
      likes: 0,
      shares: 0,
      bookmarks: 0
    };

    data?.forEach(e => {
      if (counts.hasOwnProperty(e.engagement_type)) {
        counts[e.engagement_type]++;
      }
    });

    return counts;
  },

  /**
   * Check if user has engaged with post
   */
  getUserEngagement: async (postId, userId) => {
    const { data, error } = await supabase
      .from('post_engagement')
      .select('engagement_type')
      .eq('post_id', postId)
      .eq('user_id', userId);

    if (error) throw error;

    return {
      liked: data?.some(e => e.engagement_type === 'like') || false,
      bookmarked: data?.some(e => e.engagement_type === 'bookmark') || false
    };
  },

  /**
   * Toggle bookmark
   */
  toggleBookmark: async (postId, userId) => {
    const { data: existing } = await supabase
      .from('post_engagement')
      .select('id')
      .eq('post_id', postId)
      .eq('user_id', userId)
      .eq('engagement_type', 'bookmark')
      .single();

    if (existing) {
      const { error } = await supabase
        .from('post_engagement')
        .delete()
        .eq('id', existing.id);
      
      if (error) throw error;
      return { bookmarked: false };
    } else {
      const { error } = await supabase
        .from('post_engagement')
        .insert({ post_id: postId, user_id: userId, engagement_type: 'bookmark' });
      
      if (error) throw error;
      return { bookmarked: true };
    }
  },

  /**
   * Record a share
   */
  recordShare: async (postId, userId) => {
    const { error } = await supabase
      .from('post_engagement')
      .insert({ post_id: postId, user_id: userId, engagement_type: 'share' });
    
    if (error) throw error;
    return true;
  }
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
