import { useEffect, useRef } from 'react';

/**
 * Custom hook for auto-saving content to localStorage
 * with debouncing to avoid excessive saves
 */
export function useAutosave(title, content, delay = 2000) {
  const timeoutRef = useRef(null);

  useEffect(() => {
    // Clear existing timeout
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }

    // Set new timeout for auto-save
    timeoutRef.current = setTimeout(() => {
      if (title || content) {
        const draft = {
          title,
          content,
          lastSaved: new Date().toISOString(),
        };
        localStorage.setItem('blog-draft', JSON.stringify(draft));
      }
    }, delay);

    // Cleanup on unmount
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, [title, content, delay]);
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
