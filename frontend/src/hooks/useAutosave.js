import { useEffect, useRef, useState } from 'react';

/**
 * Enhanced autosave hook for the blog editor
 * Saves to both database (if postId exists) and localStorage as backup
 * Prevents concurrent save operations to avoid duplicate key errors
 *
 * @param {Object} formData - The form data to save
 * @param {number} delay - Delay in ms before autosave triggers (default: 5000)
 * @param {string|null} _postId - Post ID (unused, kept for API compatibility - post ID is managed by onSave callback)
 * @param {Function|null} onSave - Callback function to save to database
 */
// eslint-disable-next-line no-unused-vars
export function useAutosave(formData, delay = 5000, _postId = null, onSave = null) {
  const timeoutRef = useRef(null);
  const [lastSaved, setLastSaved] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  const lastFormDataRef = useRef(null);
  const saveInProgressRef = useRef(false); // Track if a save operation is in progress
  const pendingSaveRef = useRef(null); // Store pending save data if save is in progress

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

    // Set new timeout for auto-save
    timeoutRef.current = setTimeout(async () => {
      // If a save is already in progress, store this as pending and return
      if (saveInProgressRef.current) {
        pendingSaveRef.current = formData;
        return;
      }

      // Mark save as in progress
      saveInProgressRef.current = true;
      setIsSaving(true);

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
        saveInProgressRef.current = false;
        setIsSaving(false);

        // If there's a pending save, trigger it after a short delay
        if (pendingSaveRef.current) {
          const pendingData = pendingSaveRef.current;
          pendingSaveRef.current = null;
          
          // Schedule the pending save with a short delay
          timeoutRef.current = setTimeout(async () => {
            if (saveInProgressRef.current) return;
            
            saveInProgressRef.current = true;
            setIsSaving(true);
            
            try {
              const draft = {
                ...pendingData,
                lastSaved: new Date().toISOString(),
              };
              localStorage.setItem('blog-draft', JSON.stringify(draft));
              
              if (onSave && typeof onSave === 'function') {
                await onSave(pendingData, false);
              }
              
              lastFormDataRef.current = pendingData;
              setLastSaved(new Date());
            } catch (error) {
              console.error('Error during pending autosave:', error);
            } finally {
              saveInProgressRef.current = false;
              setIsSaving(false);
            }
          }, 1000);
        }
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
 * Clear saved draft and post ID
 */
export function clearDraft() {
  localStorage.removeItem('blog-draft');
  localStorage.removeItem('blog-draft-post-id');
}

/**
 * Get saved post ID from localStorage
 */
export function getDraftPostId() {
  try {
    return localStorage.getItem('blog-draft-post-id');
  } catch (error) {
    console.error('Error loading draft post ID:', error);
  }
  return null;
}

/**
 * Save post ID to localStorage
 */
export function saveDraftPostId(postId) {
  try {
    if (postId) {
      localStorage.setItem('blog-draft-post-id', postId);
    } else {
      localStorage.removeItem('blog-draft-post-id');
    }
  } catch (error) {
    console.error('Error saving draft post ID:', error);
  }
}
