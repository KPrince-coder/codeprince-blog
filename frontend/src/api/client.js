/**
 * API Client for Backend Communication
 * Centralizes all API calls and configuration
 */

import { supabase } from '../lib/supabase';
import { ogImagesApi } from './ogImages';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

/**
 * Base fetch wrapper with error handling
 */
/**
 * Base fetch wrapper with error handling
 */
export async function apiFetch(endpoint, options = {}) {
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

    if (config.body && typeof config.body === 'object') {
      config.body = JSON.stringify(config.body);
    }

    const response = await fetch(url, config);

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      console.error(`API Error Response (${endpoint}):`, JSON.stringify(errorData, null, 2));
      throw new Error(errorData.detail ? JSON.stringify(errorData.detail) : `HTTP error! status: ${response.status}`);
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
   * Includes authentication to access unpublished posts
   */
  getById: async (id) => {
    // Get session token if available (allows viewing own drafts)
    const { data: { session } } = await supabase.auth.getSession();
    
    const headers = {};
    if (session?.access_token) {
      headers['Authorization'] = `Bearer ${session.access_token}`;
    }
    
    return apiFetch(`/api/posts/${id}`, { headers });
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
   * Generic upload to any bucket
   */
  upload: async (file, bucket, path = null) => {
    const fileExt = file.name.split('.').pop();
    const fileName = path || `${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`;
    
    const { data, error } = await supabase.storage
      .from(bucket)
      .upload(fileName, file, {
        cacheControl: '3600',
        upsert: false
      });

    if (error) throw error;
    
    return {
      path: data.path,
      publicUrl: supabase.storage.from(bucket).getPublicUrl(data.path).data.publicUrl
    };
  },

  /**
   * Get public URL for a storage path
   */
  getPublicUrl: (bucket, path) => {
    return supabase.storage.from(bucket).getPublicUrl(path).data.publicUrl;
  },
};

/**
 * Auth API for authentication operations
 */
export const authApi = {
  /**
   * Request password reset email
   */
  forgotPassword: async (email) => {
    try {
      const response = await apiFetch('/auth/forgot-password', {
        method: 'POST',
        body: JSON.stringify({ email }),
      });
      return response;
    } catch (error) {
      console.error('Forgot password error:', error);
      throw error;
    }
  },
};

/**
 * Users API for user management (admin only)
 */
export const usersApi = {
  /**
   * Invite a new user via email (admin only)
   * Uses backend API with service role key
   */
  inviteUser: async (inviteData) => {
    const { email, role = 'author', fullName, username } = inviteData;

    try {
      // Get current session token
      const { data: { session } } = await supabase.auth.getSession();
      
      if (!session) {
        throw new Error('Authentication required');
      }

      // Call backend API
      const response = await apiFetch('/api/users/invite', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${session.access_token}`,
        },
        body: {
          email,
          role,
          full_name: fullName || null,
          username: username || null,
        },
      });

      return response;
    } catch (error) {
      console.error('Invite user error:', error);
      throw error;
    }
  },

  /**
   * Get all users (admin/editor only)
   */
  getAllUsers: async () => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      
      if (!session) {
        throw new Error('Authentication required');
      }

      return await apiFetch('/api/users/', {
        headers: {
          'Authorization': `Bearer ${session.access_token}`,
        },
      });
    } catch (error) {
      console.error('Get users error:', error);
      throw error;
    }
  },

  /**
   * Update user role (admin only)
   */
  updateUserRole: async (userId, role) => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      
      if (!session) {
        throw new Error('Authentication required');
      }

      return await apiFetch(`/api/users/${userId}/role`, {
        method: 'PATCH',
        headers: {
          'Authorization': `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({ role }),
      });
    } catch (error) {
      console.error('Update user role error:', error);
      throw error;
    }
  },

  /**
   * Delete user (admin only)
   */
  deleteUser: async (userId) => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      
      if (!session) {
        throw new Error('Authentication required');
      }

      return await apiFetch(`/api/users/${userId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${session.access_token}`,
        },
      });
    } catch (error) {
      console.error('Delete user error:', error);
      throw error;
    }
  },

  /**
   * Update user profile
   * @param {Object} profileData - Profile data to update
   * @param {string} profileData.full_name - User's full name
   * @param {string} [profileData.username] - Optional username
   * @returns {Promise<Object>} Updated profile data
   */
  updateProfile: async (profileData) => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      
      if (!session) {
        throw new Error('Authentication required');
      }

      return await apiFetch('/api/users/profile', {
        method: 'PATCH',
        headers: {
          'Authorization': `Bearer ${session.access_token}`,
        },
        body: JSON.stringify(profileData),
      });
    } catch (error) {
      console.error('Update profile error:', error);
      throw error;
    }
  },

  /**
   * Get all pending invitations (users who haven't verified email)
   */
  getPendingInvites: async () => {
    try {
      const { data, error} = await supabase
        .from('profiles')
        .select('id, full_name, username, role, invitation_sent_at, created_at')
        .not('invitation_sent_at', 'is', null);
        
      if (error) throw error;

      // Filter for users who haven't verified
      // This requires checking auth.users table which needs admin privileges
      return data || [];
    } catch (error) {
      console.error('Get pending invites error:', error);
      throw error;
    }
  },

  /**
   * Update user role (admin only)
   */
  updateUserRole: async (userId, role) => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      
      if (!session) {
        throw new Error('Authentication required');
      }

      return await apiFetch(`/api/users/${userId}/role`, {
        method: 'PATCH',
        headers: {
          'Authorization': `Bearer ${session.access_token}`,
        },
        body: { role },
      });
    } catch (error) {
      console.error('Update user role error:', error);
      throw error;
    }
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
 * Export OG Images API
 */
export { ogImagesApi } from './ogImages';

/**
 * Default export for convenience
 */
export default {
  posts: postsApi,
  agents: agentsApi,
  storage: storageApi,
  users: usersApi,
  engagement: engagementApi,
  ogImages: ogImagesApi,
  getApiUrl,
};

/**
 * Dashboard API
 * Endpoints for dashboard statistics and recent activity
 */
export const dashboardApi = {
  /**
   * Get dashboard statistics
   * @returns {Promise<Object>} Dashboard stats including post counts, user counts, views, and monthly metrics
   */
  getStats: async () => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      
      if (!session) {
        throw new Error('Authentication required');
      }

      return await apiFetch('/api/dashboard/stats', {
        headers: {
          'Authorization': `Bearer ${session.access_token}`,
        },
      });
    } catch (error) {
      console.error('Get dashboard stats error:', error);
      throw error;
    }
  },

  /**
   * Get recent posts for dashboard
   * @param {number} limit - Number of posts to return (default: 5, max: 20)
   * @returns {Promise<Array>} Recent posts with author information
   */
  getRecentPosts: async (limit = 5) => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      
      if (!session) {
        throw new Error('Authentication required');
      }

      const params = new URLSearchParams({  limit: limit.toString() });
      
      return await apiFetch(`/api/dashboard/recent-posts?${params}`, {
        headers: {
          'Authorization': `Bearer ${session.access_token}`,
        },
      });
    } catch (error) {
      console.error('Get recent posts error:', error);
      throw error;
    }
  },

  /**
   * Get recent activity log
   * @param {number} limit - Number of activity entries (default: 10, max: 50)
   * @returns {Promise<Array>} Recent activity log entries
   */
  getActivity: async (limit = 10) => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      
      if (!session) {
        throw new Error('Authentication required');
      }

      const params = new URLSearchParams({ limit: limit.toString() });
      
      return await apiFetch(`/api/dashboard/activity?${params}`, {
        headers: {
          'Authorization': `Bearer ${session.access_token}`,
        },
      });
    } catch (error) {
      console.error('Get activity error:', error);
      throw error;
    }
  },
};

/**
 * Analytics API
 * Endpoints for analytics data and performance metrics
 */
export const analyticsApi = {
  /**
   * Get analytics overview
   * @param {string} dateFrom - Start date (ISO format, optional)
   * @param {string} dateTo - End date (ISO format, optional)
   * @returns {Promise<Object>} Analytics overview with views, engagement, and metrics
   */
  getOverview: async (dateFrom = null, dateTo = null) => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      
      if (!session) {
        throw new Error('Authentication required');
      }

      const params = new URLSearchParams();
      if (dateFrom) params.append('date_from', dateFrom);
      if (dateTo) params.append('date_to', dateTo);
      
      const queryString = params.toString() ? `?${params}` : '';
      
      return await apiFetch(`/api/analytics/overview${queryString}`, {
        headers: {
          'Authorization': `Bearer ${session.access_token}`,
        },
      });
    } catch (error) {
      console.error('Get analytics overview error:', error);
      throw error;
    }
  },

  /**
   * Get top performing posts
   * @param {number} limit - Number of posts to return (default: 10, max: 50)
   * @param {string} sortBy - Sort by metric: views, likes, shares, comments (default: views)
   * @returns {Promise<Array>} Top performing posts with engagement metrics
   */
  getTopPosts: async (limit = 10, sortBy = 'views') => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      
      if (!session) {
        throw new Error('Authentication required');
      }

      const params = new URLSearchParams({
        limit: limit.toString(),
        sort_by: sortBy,
      });
      
      return await apiFetch(`/api/analytics/posts/performance?${params}`, {
        headers: {
          'Authorization': `Bearer ${session.access_token}`,
        },
      });
    } catch (error) {
      console.error('Get top posts error:', error);
      throw error;
    }
  },

  /**
   * Export analytics data
   * @param {string} format - Export format: csv, json, pdf
   * @param {string} dateFrom - Start date (ISO format, optional)
   * @param {string} dateTo - End date (ISO format, optional)
   * @returns {Promise<Blob>} File blob for download
   */
  exportData: async (format, dateFrom = null, dateTo = null) => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      
      if (!session) {
        throw new Error('Authentication required');
      }

      const params = new URLSearchParams();
      if (dateFrom) params.append('date_from', dateFrom);
      if (dateTo) params.append('date_to', dateTo);
      
      const queryString = params.toString() ? `?${params}` : '';
const url = `${API_URL}/api/analytics/export/${format}${queryString}`;
      
      const response = await fetch(url, {
        headers: {
          'Authorization': `Bearer ${session.access_token}`,
        },
      });
      
      if (!response.ok) {
        throw new Error(`Export failed: ${response.statusText}`);
      }
      
      return await response.blob();
    } catch (error) {
      console.error('Export analytics error:', error);
      throw error;
    }
  },
};

// Enhance existing postsApi with bulk operations
postsApi.bulkPublish = async (postIds, publish) => {
  /**
   * Bulk publish or unpublish posts
   * @param {Array<string>} postIds - Array of post IDs
   * @param {boolean} publish - True to publish, false to unpublish
   * @returns {Promise<Object>} Result with count and success message
   */
  try {
    const { data: { session } } = await supabase.auth.getSession();
    
    if (!session) {
      throw new Error('Authentication required');
    }

    return await apiFetch('/api/posts/bulk/publish', {
      method: 'PATCH',
      headers: {
 'Authorization': `Bearer ${session.access_token}`,
      },
      body: {
        post_ids: postIds,
        publish: publish,
      },
    });
  } catch (error) {
    console.error('Bulk publish error:', error);
    throw error;
  }
};

postsApi.bulkDelete = async (postIds) => {
  /**
   * Bulk delete posts
   * @param {Array<string>} postIds - Array of post IDs
   * @returns {Promise<Object>} Result with count and success message
   */
  try {
    const { data: { session } } = await supabase.auth.getSession();
    
    if (!session) {
      throw new Error('Authentication required');
    }

    return await apiFetch('/api/posts/bulk', {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${session.access_token}`,
      },
      body: {
        post_ids: postIds,
      },
    });
  } catch (error) {
    console.error('Bulk delete error:', error);
    throw error;
  }
};

