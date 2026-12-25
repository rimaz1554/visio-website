import React from 'react';
import { Info } from 'lucide-react';

interface SimulatedBannerProps {
  message?: string;
  className?: string;
}

export const SimulatedBanner: React.FC<SimulatedBannerProps> = ({
  message = 'Simulated academic demonstration data. Figures do not reflect live public branches until connected to backend camera workers.',
  className = '',
}) => {
  return (
    <div
      role="note"
      className={`visio-simulation-note flex items-start sm:items-center gap-2.5 px-4 py-2.5 rounded-lg bg-[#EEF4F8] border border-[#D4E0E9] text-xs text-[#52657D] ${className}`}
    >
      <Info className="w-4 h-4 text-[#087E77] shrink-0 mt-0.5 sm:mt-0" />
      <span>{message}</span>
    </div>
  );
};
