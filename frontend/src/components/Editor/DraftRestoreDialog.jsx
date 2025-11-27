import { AlertCircle, CheckCircle, XCircle, Info, FileText, Clock } from 'lucide-react';

export default function DraftRestoreDialog({ 
  isOpen, 
  onRestore,
  onDiscard, 
  draft
}) {
  if (!isOpen || !draft) return null;

  const formatDate = (isoString) => {
    if (!isoString) return 'Unknown';
    const date = new Date(isoString);
    return date.toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' }) + 
           ' at ' + date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div 
      className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
      onClick={(e) => {
        // Prevent closing when clicking backdrop
        if (e.target === e.currentTarget) {
          e.stopPropagation();
        }
      }}
    >
      <div className="bg-white rounded-xl shadow-2xl max-w-lg w-full overflow-hidden">
        {/* Header */}
        <div className="p-6 border-b bg-gradient-to-r from-blue-50 to-cyan-50 border-blue-100">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-blue-100 rounded-full">
              <FileText className="w-6 h-6 text-blue-600" />
            </div>
            <div className="flex-1">
              <h2 className="text-xl font-bold text-gray-900">Draft Found</h2>
              <p className="text-sm text-gray-600 mt-1">
                We found an unsaved draft from your previous session
              </p>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 space-y-4">
          {/* Draft Info */}
          <div className="bg-gray-50 rounded-lg p-4 border border-gray-200 space-y-3">
            <div>
              <p className="text-xs font-semibold text-gray-500 uppercase mb-1">Title</p>
              <p className="text-lg font-semibold text-gray-900">
                {draft.title || <span className="text-gray-400 italic">Untitled</span>}
              </p>
            </div>
            
            {draft.lastSaved && (
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <Clock className="w-4 h-4" />
                <span>Last saved: {formatDate(draft.lastSaved)}</span>
              </div>
            )}

            {draft.content && (
              <div>
                <p className="text-xs font-semibold text-gray-500 uppercase mb-1">Preview</p>
                <p className="text-sm text-gray-700 line-clamp-3">
                  {draft.content}
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  {draft.content.split(/\s+/).length} words
                </p>
              </div>
            )}
          </div>

          {/* Warning */}
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
            <p className="text-xs text-yellow-800">
              💡 If you discard this draft, it will be permanently deleted and cannot be recovered.
            </p>
          </div>
        </div>

        {/* Actions  */}
        <div className="p-6 bg-gray-50 border-t border-gray-200 flex gap-3">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onDiscard();
            }}
            className="flex-1 px-4 py-2.5 border border-gray-300 text-gray-700 rounded-lg 
                     hover:bg-gray-100 transition-colors font-medium"
          >
            Discard Draft
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onRestore();
            }}
            className="flex-1 px-4 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 
                     transition-colors font-medium shadow-sm"
          >
            Continue Editing
          </button>
        </div>
      </div>
    </div>
  );
}
