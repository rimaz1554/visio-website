import React from 'react';
import { AlertOctagon, AlertTriangle, CheckCircle2, WifiOff } from 'lucide-react';
import { AlertSeverity, PublicCrowdStatus, StaffCrowdStatus } from '../../types';

type AnyStatus = PublicCrowdStatus | StaffCrowdStatus | AlertSeverity;

interface StatusBadgeProps {
  status: AnyStatus;
  className?: string;
}

const STATUS_CONFIG: Record<
  AnyStatus,
  {
    textColor: string;
    borderColor: string;
    bgColor: string;
    Icon: React.ComponentType<{ className?: string }>;
  }
> = {
  Normal: {
    textColor: 'text-[#15803D]',
    borderColor: 'border-[#15803D]/30',
    bgColor: 'bg-[#15803D]/10',
    Icon: CheckCircle2,
  },
  Busy: {
    textColor: 'text-[#A15C05]',
    borderColor: 'border-[#A15C05]/30',
    bgColor: 'bg-[#A15C05]/10',
    Icon: AlertTriangle,
  },
  Warning: {
    textColor: 'text-[#A15C05]',
    borderColor: 'border-[#A15C05]/30',
    bgColor: 'bg-[#A15C05]/10',
    Icon: AlertTriangle,
  },
  'Early Warning': {
    textColor: 'text-[#A15C05]',
    borderColor: 'border-[#A15C05]/30',
    bgColor: 'bg-[#A15C05]/10',
    Icon: AlertTriangle,
  },
  'Very Busy': {
    textColor: 'text-[#C43242]',
    borderColor: 'border-[#C43242]/30',
    bgColor: 'bg-[#C43242]/10',
    Icon: AlertOctagon,
  },
  Critical: {
    textColor: 'text-[#C43242]',
    borderColor: 'border-[#C43242]/30',
    bgColor: 'bg-[#C43242]/10',
    Icon: AlertOctagon,
  },
  Unavailable: {
    textColor: 'text-[#52657D]',
    borderColor: 'border-[#65778A]/40',
    bgColor: 'bg-[#65778A]/15',
    Icon: WifiOff,
  },
};

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, className = '' }) => {
  const cfg = STATUS_CONFIG[status];
  const Icon = cfg.Icon;

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border text-xs font-semibold whitespace-nowrap shrink-0 ${cfg.bgColor} ${cfg.borderColor} ${cfg.textColor} ${className}`}
    >
      <Icon className="w-3.5 h-3.5 shrink-0" />
      <span>{status}</span>
    </span>
  );
};
