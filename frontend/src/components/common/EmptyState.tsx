import React from 'react';
import { Inbox } from 'lucide-react';

interface EmptyStateProps {
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  icon?: React.ReactNode;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  title,
  description,
  actionLabel,
  onAction,
  icon,
}) => {
  return (
    <div className="flex flex-col items-center justify-center text-center py-12 px-6 rounded-xl bg-[#FFFFFF] border border-[#D4E0E9]">
      <div className="w-11 h-11 rounded-lg bg-[#EEF4F8] border border-[#D4E0E9] flex items-center justify-center text-[#52657D] mb-4">
        {icon || <Inbox className="w-5 h-5" />}
      </div>
      <h3 className="text-base font-semibold text-[#14243B] mb-1.5">{title}</h3>
      <p className="text-sm text-[#52657D] max-w-md mb-5 leading-relaxed">{description}</p>
      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="px-4 py-2 rounded-lg bg-[#087E77] text-white text-sm font-semibold hover:bg-[#076B65] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#087E77]"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
};
