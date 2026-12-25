import React from 'react';
import { WifiOff } from 'lucide-react';

interface UnavailableStateProps {
  title?: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}

export const UnavailableState: React.FC<UnavailableStateProps> = ({
  title = 'Live Occupancy Data Unavailable',
  description,
  actionLabel,
  onAction,
}) => {
  return (
    <div className="flex flex-col items-center justify-center text-center py-10 px-6 rounded-xl bg-[#EEF4F8] border border-[#D4E0E9]">
      <div className="w-11 h-11 rounded-lg bg-[#65778A]/20 border border-[#65778A]/40 flex items-center justify-center text-[#52657D] mb-4">
        <WifiOff className="w-5 h-5" />
      </div>
      <h3 className="text-base font-semibold text-[#14243B] mb-1.5">{title}</h3>
      <p className="text-sm text-[#52657D] max-w-lg leading-relaxed">{description}</p>
      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="mt-5 px-4 py-2 rounded-lg border border-[#D4E0E9] bg-[#FFFFFF] text-[#14243B] text-sm font-medium hover:border-[#087E77]/60 transition-colors"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
};
