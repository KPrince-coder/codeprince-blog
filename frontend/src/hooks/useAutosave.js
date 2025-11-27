import { useEffect, useRef, useState } from 'react';

/**
 * Enhanced autosave hook for the blog editor
 * Saves all form data to localStorage with debouncing
 */
export function useAutosave(formData, delay = 3000) {
  const timeoutRef = useRef(null);
  const [lastSaved, setLastSaved] = useState(null);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    // Clear existing timeout
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }

    // Only save if there's meaningful content
    if (!formData.title && !formData.content) {
      return;
    }

    setIsSaving(true);

    // Set new timeout for auto-save
    timeoutRef.current = setTimeout(() => {
      const draft = {
        ...formData,
        lastSaved: new Date().toISOString(),
      };
      localStorage.setItem('blog-draft', JSON.stringify(draft));
      setLastSaved(new Date());
      setIsSaving(false);
    }, delay);

    // Cleanup on unmount
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, [formData, delay]);

  return { lastSaved, isSaving };
}

/**
 * Load saved draft from localStorage
 */
export function loadDraft() {
  try {
    const saved = localStorage.getItem('blog-draft');
    if (saved) {
      return JSON.parse(saved);
    }
  } catch (error) {
    console.error('Error loading draft:', error);
  }
  return null;
}

/**
 * Clear saved draft
 */
export function clearDraft() {
  localStorage.removeItem('blog-draft');
}
