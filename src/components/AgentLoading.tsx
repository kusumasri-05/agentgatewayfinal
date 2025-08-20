import React from "react";
import { RefreshCw } from "lucide-react";

interface AgentLoadingProps {
  message?: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
}

const AgentLoading: React.FC<AgentLoadingProps> = ({
  message = "Loading agents...",
  description = "Please wait while we fetch the latest agent data.",
  actionLabel,
  onAction,
}) => {
  return (
    <div className="w-full min-h-[60vh] flex items-center justify-center bg-gradient-to-br from-gray-50 to-indigo-50 dark:from-gray-900 dark:to-indigo-950 animate-fade-in">
      <div className="bg-white dark:bg-gray-950 shadow-xl rounded-2xl px-8 py-10 flex flex-col items-center max-w-md w-full border border-gray-100 dark:border-gray-800">
        {/* Spinner */}
        <div className="mb-6">
          <span className="relative flex h-16 w-16 items-center justify-center">
            <span className="absolute inline-flex h-full w-full rounded-full bg-gradient-to-tr from-indigo-400/30 to-indigo-600/10 blur-lg opacity-70 animate-pulse"></span>
            <span className="animate-spin rounded-full border-4 border-indigo-500 border-t-transparent h-12 w-12 flex items-center justify-center">
              <RefreshCw size={32} className="text-indigo-500" />
            </span>
          </span>
        </div>
        {/* Text */}
        <div className="text-center mb-2">
          <span className="block text-xl font-bold text-indigo-700 dark:text-indigo-300 mb-1">
            {message}
          </span>
          <span className="block text-gray-500 dark:text-gray-400 text-base tracking-wide max-w-xs mx-auto">
            {description}
          </span>
        </div>
        {/* Optional action button */}
        {actionLabel && onAction && (
          <button
            className="mt-4 px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg shadow transition-colors text-sm font-medium"
            onClick={onAction}
          >
            {actionLabel}
          </button>
        )}
      </div>
    </div>
  );
};

export default AgentLoading;
