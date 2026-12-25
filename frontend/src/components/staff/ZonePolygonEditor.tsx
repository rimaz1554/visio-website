import React from 'react';
import { RotateCcw, Trash2 } from 'lucide-react';
import { Point } from '../../types';

interface ZonePolygonEditorProps {
  cameraName: string;
  points: Point[];
  onChange: (points: Point[]) => void;
}

export const ZonePolygonEditor: React.FC<ZonePolygonEditorProps> = ({
  cameraName,
  points,
  onChange,
}) => {
  const handleSvgClick = (e: React.MouseEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.round(((e.clientX - rect.left) / rect.width) * 1000) / 10;
    const y = Math.round(((e.clientY - rect.top) / rect.height) * 1000) / 10;
    const clampedX = Math.max(4, Math.min(96, x));
    const clampedY = Math.max(8, Math.min(94, y));
    onChange([...points, { x: clampedX, y: clampedY }]);
  };

  const handleRemoveLast = () => {
    if (points.length === 0) return;
    onChange(points.slice(0, -1));
  };

  const handleReset = () => {
    onChange([
      { x: 14, y: 22 },
      { x: 84, y: 22 },
      { x: 88, y: 84 },
      { x: 12, y: 84 },
    ]);
  };

  const polygonStr = points.map((p) => `${p.x},${p.y}`).join(' ');

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs text-[#52657D]">
          Click anywhere on the camera preview to add polygon vertices for{' '}
          <span className="text-[#14243B] font-medium">{cameraName}</span>.
        </p>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleRemoveLast}
            disabled={points.length === 0}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#D4E0E9] bg-[#EEF4F8] text-xs font-medium text-[#14243B] hover:border-[#087E77]/60 disabled:opacity-40 transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Undo Point</span>
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#D4E0E9] bg-[#EEF4F8] text-xs font-medium text-[#14243B] hover:border-[#087E77]/60 transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Zone</span>
          </button>
        </div>
      </div>

      <div className="relative rounded-xl overflow-hidden border border-[#D4E0E9] bg-[#08161C] aspect-[16/9]">
        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          onClick={handleSvgClick}
          className="w-full h-full cursor-crosshair block"
          role="img"
          aria-label="Interactive monitoring zone polygon drawing canvas"
        >
          <rect x="0" y="0" width="100" height="100" fill="#08161C" />
          <g stroke="#132D36" strokeWidth="0.35">
            <line x1="0" y1="20" x2="100" y2="20" />
            <line x1="0" y1="40" x2="100" y2="40" />
            <line x1="0" y1="60" x2="100" y2="60" />
            <line x1="0" y1="80" x2="100" y2="80" />
            <line x1="20" y1="0" x2="20" y2="100" />
            <line x1="40" y1="0" x2="40" y2="100" />
            <line x1="60" y1="0" x2="60" y2="100" />
            <line x1="80" y1="0" x2="80" y2="100" />
          </g>

          {/* Service Counter context */}
          <rect x="16" y="10" width="68" height="6" rx="0.8" fill="#142139" stroke="#30445E" strokeWidth="0.4" />
          <text x="50" y="13.8" textAnchor="middle" fill="#A8B8D0" fontSize="2.1" fontFamily="monospace">
            COUNTER DESK REFERENCE
          </text>

          {points.length >= 2 && (
            <polyline
              points={polygonStr}
              fill="none"
              stroke="#61E5D3"
              strokeWidth="0.6"
              strokeDasharray="1.5 1"
            />
          )}
          {points.length >= 3 && (
            <polygon
              points={polygonStr}
              fill="rgba(97, 229, 211, 0.14)"
              stroke="#61E5D3"
              strokeWidth="0.7"
            />
          )}

          {points.map((pt, idx) => (
            <g key={`pt-${idx}`}>
              <circle cx={pt.x} cy={pt.y} r="1.4" fill="#61E5D3" stroke="#0B1426" strokeWidth="0.4" />
              <text
                x={pt.x + 1.8}
                y={pt.y - 1.2}
                fill="#F4F7FF"
                fontSize="2.1"
                fontFamily="monospace"
              >
                {idx + 1}
              </text>
            </g>
          ))}
        </svg>
      </div>

      {/* Point list with individual removal */}
      <div className="flex flex-wrap items-center gap-2">
        {points.map((pt, idx) => (
          <button
            key={`chip-${idx}`}
            type="button"
            onClick={() => onChange(points.filter((_, i) => i !== idx))}
            title="Click to remove vertex"
            className="inline-flex items-center gap-1.5 px-2 py-1 rounded bg-[#EEF4F8] border border-[#D4E0E9] text-[11px] font-mono text-[#52657D] hover:border-[#C43242]/60 hover:text-[#14243B] transition-colors"
          >
            <span>
              P{idx + 1}: ({pt.x}%, {pt.y}%)
            </span>
            <span className="text-[#C43242]">×</span>
          </button>
        ))}
        {points.length < 3 && (
          <span className="text-xs text-[#A15C05]">
            Add at least 3 points to form a valid monitoring zone polygon.
          </span>
        )}
      </div>
    </div>
  );
};
