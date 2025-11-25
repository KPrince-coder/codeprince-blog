import React from 'react';

/**
 * A reusable spinner/loader component
 * @param {Object} props
 * @param {string} [props.size='md'] - Size of the spinner: 'sm', 'md', 'lg', 'xl'
 * @param {string} [props.className] - Additional CSS classes
 * @param {string} [props.color='border-primary'] - Border color class
 * @param {string} [props.text] - Optional loading text to display
 * @param {boolean} [props.fullScreen=false] - Whether to display as full screen centered
 */
const Spinner = ({ 
  size = 'md', 
  className = '', 
  color = 'border-primary',
  text,
  fullScreen = false
}) => {
  const sizeClasses = {
    sm: 'h-4 w-4 border-2',
    md: 'h-8 w-8 border-2',
    lg: 'h-12 w-12 border-b-2',
    xl: 'h-16 w-16 border-b-2'
  };

  const spinner = (
    <div 
      className={`animate-spin rounded-full ${sizeClasses[size]} ${color} ${className}`}
      role="status"
      aria-label="Loading"
    >
      <span className="sr-only">Loading...</span>
    </div>
  );

  if (fullScreen) {
    return (
      <div className="flex flex-col justify-center items-center min-h-screen">
        {spinner}
        {text && <p className="mt-4 text-gray-600">{text}</p>}
      </div>
    );
  }

  if (text) {
    return (
      <div className="flex flex-col items-center">
        {spinner}
        <p className="mt-2 text-gray-600">{text}</p>
      </div>
    );
  }

  return spinner;
};

export default Spinner;
