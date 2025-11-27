import { apiFetch } from './client';
import { supabase } from '../lib/supabase';

/**
 * Categories API - Enhanced Editor Support
 * Endpoints for managing hierarchical blog post categories
 */
export const categoriesApi = {
  getAll: async (includeSubcategories = true) => {
    const params = new URLSearchParams({ include_subcategories: includeSubcategories.toString() });
    return await apiFetch(`/api/categories?${params}`);
  },

  get: async (categoryId) => {
    return await apiFetch(`/api/categories/${categoryId}`);
  },

  create: async (category) => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) throw new Error('Authentication required');

    return await apiFetch('/api/categories', {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${session.access_token}` },
      body: JSON.stringify(category),
    });
  },

  update: async (categoryId, category) => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) throw new Error('Authentication required');

    return await apiFetch(`/api/categories/${categoryId}`, {
      method: 'PUT',
      headers: { 'Authorization': `Bearer ${session.access_token}` },
      body: JSON.stringify(category),
    });
  },

  delete: async (categoryId) => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) throw new Error('Authentication required');

    return await apiFetch(`/api/categories/${categoryId}`, {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${session.access_token}` },
    });
  },
};

/**
 * Tags API - Enhanced Editor Support
 * Endpoints for managing blog post tags with autocomplete
 */
export const tagsApi = {
  getAll: async (search = null, limit = 50) => {
    const params = new URLSearchParams({ limit: limit.toString() });
    if (search) params.append('search', search);
    return await apiFetch(`/api/tags?${params}`);
  },

  getPopular: async (limit = 20) => {
    const params = new URLSearchParams({ limit: limit.toString() });
    return await apiFetch(`/api/tags/popular?${params}`);
  },

  get: async (tagId) => {
    return await apiFetch(`/api/tags/${tagId}`);
  },

  create: async (tag) => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) throw new Error('Authentication required');

    return await apiFetch('/api/tags', {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${session.access_token}` },
      body: JSON.stringify(tag),
    });
  },

  update: async (tagId, tag) => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) throw new Error('Authentication required');

    return await apiFetch(`/api/tags/${tagId}`, {
      method: 'PUT',
      headers: { 'Authorization': `Bearer ${session.access_token}` },
      body: JSON.stringify(tag),
    });
  },

  delete: async (tagId) => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) throw new Error('Authentication required');

    return await apiFetch(`/api/tags/${tagId}`, {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${session.access_token}` },
    });
  },
};
