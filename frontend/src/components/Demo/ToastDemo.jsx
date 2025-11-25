import { useToast } from '../../contexts/ToastContext';
import { Zap } from 'lucide-react';

/**
 * Toast Demo Component
 * Demonstrates toast notification usage
 * Can be added to any page for testing
 */
export default function ToastDemo() {
  const toast = useToast();

  const demos = [
    {
      label: 'Success Toast',
      action: () => toast.success('Operation completed successfully!'),
      color: 'bg-green-600 hover:bg-green-700',
    },
    {
      label: 'Error Toast',
      action: () => toast.error('Something went wrong'),
      color: 'bg-red-600 hover:bg-red-700',
    },
    {
      label: 'Warning Toast',
      action: () => toast.warning('This action cannot be undone'),
      color: 'bg-yellow-600 hover:bg-yellow-700',
    },
    {
      label: 'Info Toast',
      action: () => toast.info('New features are available'),
      color: 'bg-blue-600 hover:bg-blue-700',
    },
    {
      label: 'Toast with Title',
      action: () => toast.success('User created successfully!', {
        title: 'Success',
        duration: 6000,
      }),
      color: 'bg-green-600 hover:bg-green-700',
    },
    {
      label: 'Persistent Toast',
      action: () => toast.error('This stays until you close it', {
        title: 'Persistent Error',
        duration: 0,
      }),
      color: 'bg-red-600 hover:bg-red-700',
    },
    {
      label: 'Quick Toast (2s)',
      action: () => toast.info('This disappears quickly', { duration: 2000 }),
      color: 'bg-blue-600 hover:bg-blue-700',
    },
    {
      label: 'Multiple Toasts',
      action: () => {
        toast.success('First toast');
        setTimeout(() => toast.info('Second toast'), 200);
        setTimeout(() => toast.warning('Third toast'), 400);
      },
      color: 'bg-purple-600 hover:bg-purple-700',
    },
  ];

  return (
    <div className="max-w-4xl mx-auto p-8">
      <div className="bg-white rounded-xl shadow-lg p-8 border border-gray-200">
        <div className="flex items-center gap-3 mb-6">
          <Zap className="w-8 h-8 text-primary" />
          <div>
            <h2 className="text-2xl font-bold text-gray-900">
              Toast Notification Demo
            </h2>
            <p className="text-gray-600 text-sm mt-1">
              Click buttons below to see different toast notifications
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {demos.map((demo, index) => (
            <button
              key={index}
              onClick={demo.action}
              className={`
                ${demo.color} text-white px-6 py-3 rounded-lg
                transition-all duration-200 font-medium
                hover:shadow-lg hover:scale-105 active:scale-95
              `}
            >
              {demo.label}
            </button>
          ))}
        </div>

        <div className="mt-8 p-4 bg-gray-50 rounded-lg border border-gray-200">
          <h3 className="font-semibold text-gray-900 mb-2">Usage Example:</h3>
          <pre className="text-sm text-gray-700 overflow-x-auto">
            <code>{`import { useToast } from '../contexts/ToastContext';

function MyComponent() {
  const toast = useToast();

  const handleSubmit = async () => {
    try {
      await saveData();
      toast.success('Changes saved successfully!');
    } catch (error) {
      toast.error('Failed to save changes');
    }
  };

  return <button onClick={handleSubmit}>Save</button>;
}`}</code>
          </pre>
        </div>
      </div>
    </div>
  );
}
