import React, { createContext, useContext, useState, useCallback } from 'react';
import Toast from '../components/UI/Toast';

const ToastContext = createContext(null);

/**
 * Toast Provider Component
 * Wraps the application and provides toast notification functionality
 */
export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  /**
   * Add a new toast notification
   * @param {Object} options - Toast configuration
   * @param {string} options.message - Toast message
   * @param {string} [options.type='info'] - Toast type: 'success', 'error', 'warning', 'info'
   * @param {number} [options.duration=5000] - Duration in ms (0 for persistent)
   * @param {string} [options.title] - Optional toast title
   */
  const showToast = useCallback((options) => {
    const id = Date.now() + Math.random();
    const toast = {
      id,
      message: options.message || '',
      type: options.type || 'info',
      duration: options.duration ?? 5000,
      title: options.title,
    };

    setToasts((prev) => [...prev, toast]);

    // Auto-remove after duration (if not persistent)
    if (toast.duration > 0) {
      setTimeout(() => {
        removeToast(id);
      }, toast.duration);
    }

    return id;
  }, []);

  /**
   * Remove a specific toast
   */
  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id));
  }, []);

  /**
   * Shorthand methods for different toast types
   */
  const toast = {
    success: (message, options = {}) => 
      showToast({ ...options, message, type: 'success' }),
    
    error: (message, options = {}) => 
      showToast({ ...options, message, type: 'error' }),
    
    warning: (message, options = {}) => 
      showToast({ ...options, message, type: 'warning' }),
    
    info: (message, options = {}) => 
      showToast({ ...options, message, type: 'info' }),
    
    // Custom toast with full options
    show: showToast,
    
    // Remove toast manually
    dismiss: removeToast,
  };

  return (
    <ToastContext.Provider value={toast}>
      {children}
      
      {/* Toast Container */}
      <div className="fixed top-4 right-4 z-50 space-y-3 pointer-events-none">
        {toasts.map((toastItem) => (
          <Toast
            key={toastItem.id}
            {...toastItem}
            onClose={() => removeToast(toastItem.id)}
          />
        ))}
      </div>
    </ToastContext.Provider>
  );
}

/**
 * Hook to use toast notifications
 * @returns {Object} Toast methods
 * 
 * @example
 * const toast = useToast();
 * toast.success('User created successfully!');
 * toast.error('Failed to save changes');
 * toast.info('Processing...', { duration: 3000 });
 */
export function useToast() {
  const context = useContext(ToastContext);
  
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  
  return context;
}

export default ToastProvider;
