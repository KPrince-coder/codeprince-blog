import { useEffect, useRef, useState } from 'react';

/**
 * Enhanced autosave hook for the blog editor
 * Saves to both database (if postId exists) and localStorage as backup
 */
export function useAutosave(formData, delay = 5000, postId = null, onSave = null) {
  const timeoutRef = useRef(null);
  const [lastSaved, setLastSaved] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  const lastFormDataRef = useRef(null);

  useEffect(() => {
    // Clear existing timeout
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }

    // Only save if there's meaningful content
    if (!formData.title && !formData.content) {
      return;
    }

    // Check if formData actually changed (avoid unnecessary saves)
    if (JSON.stringify(formData) === JSON.stringify(lastFormDataRef.current)) {
      return;
    }

    setIsSaving(true);

    // Set new timeout for auto-save
    timeoutRef.current = setTimeout(async () => {
      try {
        const draft = {
          ...formData,
          lastSaved: new Date().toISOString(),
        };

        // Always save to localStorage as backup
        localStorage.setItem('blog-draft', JSON.stringify(draft));

        // If we have a save callback (database save), use it
        if (onSave && typeof onSave === 'function') {
          await onSave(formData, false); // false = save as draft, not publish
        }

        lastFormDataRef.current = formData;
        setLastSaved(new Date());
      } catch (error) {
        console.error('Error during autosave:', error);
        // Even if database save fails, localStorage backup succeeded
      } finally {
        setIsSaving(false);
      }
    }, delay);

    // Cleanup on unmount
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, [formData, delay, onSave]);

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
