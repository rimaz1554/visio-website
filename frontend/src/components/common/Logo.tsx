import React from 'react';

interface LogoProps {
  compact?: boolean;
  className?: string;
}

export const Logo: React.FC<LogoProps> = ({ compact = false, className = '' }) => {
  return (
    <span className={`inline-flex items-center gap-3 select-none shrink-0 ${className}`}>
      <svg
        width="36"
        height="36"
        viewBox="0 0 56 56"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <defs>
          <linearGradient id="visioLogoBg" x1="6" y1="6" x2="50" y2="50" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#DDF5F0" />
            <stop offset="100%" stopColor="#C7EAE6" />
          </linearGradient>
        </defs>
        <rect
          x="3"
          y="3"
          width="50"
          height="50"
          rx="14"
          fill="url(#visioLogoBg)"
          stroke="#A5D3CC"
          strokeWidth="1.5"
        />
        <path
          d="M15 28C18.2 21.6 23 18.4 28 18.4C33 18.4 37.8 21.6 41 28C37.8 34.4 33 37.6 28 37.6C23 37.6 18.2 34.4 15 28Z"
          stroke="#087E77"
          strokeWidth="2.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="28" cy="28" r="4.8" stroke="#087E77" strokeWidth="2.6" />
      </svg>

      {!compact && (
        <span className="inline-flex items-baseline font-extrabold tracking-tight text-xl text-[#14243B] whitespace-nowrap">
          VISIO
          <span
            className="inline-block w-1.5 h-1.5 ml-0.5 bg-[#087E77] rounded-[1px]"
            aria-hidden="true"
          />
        </span>
      )}
    </span>
  );
};
