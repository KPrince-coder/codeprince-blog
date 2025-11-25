import { CheckCircle, XCircle, AlertCircle, Info, X } from 'lucide-react';
import { useEffect, useState } from 'react';

/**
 * Toast Notification Component
 * Displays temporary notification messages
 * 
 * @param {Object} props
 * @param {string} props.message - Toast message
 * @param {string} [props.title] - Optional toast title
 * @param {string} [props.type='info'] - Toast type: 'success', 'error', 'warning', 'info'
 * @param {Function} props.onClose - Close handler
 * @param {number} [props.duration=5000] - Auto-dismiss duration
 */
export default function Toast({ 
  message, 
  title,
  type = 'info', 
  onClose,
  duration = 5000 
}) {
  const [isExiting, setIsExiting] = useState(false);

  useEffect(() => {
    // Trigger exit animation before actual removal
    if (duration > 0) {
      const timer = setTimeout(() => {
        setIsExiting(true);
      }, duration - 300); // Start exit animation 300ms before removal

      return () => clearTimeout(timer);
    }
  }, [duration]);

  const handleClose = () => {
    setIsExiting(true);
    setTimeout(onClose, 300); // Wait for exit animation
  };

  const config = {
    success: {
      icon: CheckCircle,
      bgColor: 'bg-white',
      borderColor: 'border-green-500',
      iconColor: 'text-green-500',
      progressColor: 'bg-green-500',
    },
    error: {
      icon: XCircle,
      bgColor: 'bg-white',
      borderColor: 'border-red-500',
      iconColor: 'text-red-500',
      progressColor: 'bg-red-500',
    },
    warning: {
      icon: AlertCircle,
      bgColor: 'bg-white',
      borderColor: 'border-yellow-500',
      iconColor: 'text-yellow-500',
      progressColor: 'bg-yellow-500',
    },
    info: {
      icon: Info,
      bgColor: 'bg-white',
      borderColor: 'border-blue-500',
      iconColor: 'text-blue-500',
      progressColor: 'bg-blue-500',
    },
  };

  const { icon: Icon, bgColor, borderColor, iconColor, progressColor } = config[type];

  return (
    <div
      className={`
        ${bgColor} ${borderColor}
        border-l-4 rounded-lg shadow-lg overflow-hidden
        pointer-events-auto max-w-md w-full
        transition-all duration-300 ease-out
        ${isExiting 
          ? 'opacity-0 translate-x-full' 
          : 'opacity-100 translate-x-0 animate-slideInRight'
        }
      `}
      role="alert"
      aria-live="polite"
    >
      <div className="p-4">
        <div className="flex items-start gap-3">
          {/* Icon */}
          <div className="flex-shrink-0">
            <Icon className={`w-5 h-5 ${iconColor}`} />
          </div>

          {/* Content */}
          <div className="flex-1 min-w-0">
            {title && (
              <h4 className="text-sm font-semibold text-gray-900 mb-1">
                {title}
              </h4>
            )}
            <p className="text-sm text-gray-700 break-words">
              {message}
            </p>
          </div>

          {/* Close Button */}
          <button
            onClick={handleClose}
            className="flex-shrink-0 p-1 rounded-md hover:bg-gray-100 transition-colors"
            aria-label="Close notification"
          >
            <X className="w-4 h-4 text-gray-500" />
          </button>
        </div>
      </div>

      {/* Progress Bar (for auto-dismiss) */}
      {duration > 0 && (
        <div className="h-1 bg-gray-200">
          <div
            className={`h-full ${progressColor} transition-all ease-linear`}
            style={{
              width: '100%',
              animation: `shrink ${duration}ms linear forwards`,
            }}
          />
        </div>
      )}

      {/* CSS Animation for progress bar */}
      <style jsx>{`
        @keyframes shrink {
          from {
            width: 100%;
          }
          to {
            width: 0%;
          }
        }

        @keyframes slideInRight {
          from {
            transform: translateX(100%);
            opacity: 0;
          }
          to {
            transform: translateX(0);
            opacity: 1;
          }
        }
      `}</style>
    </div>
  );
}
