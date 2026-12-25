import React, { useMemo, useState } from 'react';
import { Minus, Plus, SlidersHorizontal } from 'lucide-react';
import {
  calculateOccupancyPercentage,
  derivePublicCrowdStatus,
} from '../../utils/occupancy';
import { HeroBarPoint, HeroOccupancyChart } from '../charts/HeroOccupancyChart';
import { StatusBadge } from '../common/StatusBadge';
import { SimulatedCctvCanvas } from '../staff/SimulatedCctvCanvas';

const DEFAULT_POLYGON = [
  { x: 14, y: 22 },
  { x: 84, y: 22 },
  { x: 88, y: 84 },
  { x: 12, y: 84 },
];

export const HeroConceptDashboard: React.FC = () => {
  const [peopleCount, setPeopleCount] = useState<number>(28);
  const maxCapacity = 60;

  const occupancyPct = useMemo(
    () => calculateOccupancyPercentage(peopleCount, maxCapacity),
    [peopleCount, maxCapacity]
  );

  const status = useMemo(
    () => derivePublicCrowdStatus(occupancyPct, true, 70, 90),
    [occupancyPct]
  );

  const estimated15Min = useMemo(() => {
    const delta = occupancyPct >= 70 ? 8 : occupancyPct >= 45 ? 5 : 3;
    return Math.min(100, Math.round((occupancyPct + delta) * 10) / 10);
  }, [occupancyPct]);

  const chartData: HeroBarPoint[] = useMemo(
    () => [
      { time: '09:30', actual: 32 },
      { time: '10:00', actual: 46 },
      { time: '10:30', actual: 58 },
      { time: '11:00', actual: Math.min(100, Math.round(occupancyPct)) },
      { time: '+5m', predicted: Math.min(100, Math.round(occupancyPct + 3)) },
      { time: '+10m', predicted: Math.min(100, Math.round(occupancyPct + 5)) },
      { time: '+15m', predicted: Math.min(100, Math.round(estimated15Min)) },
    ],
    [occupancyPct, estimated15Min]
  );

  return (
    <div className="visio-concept rounded-xl bg-[#FFFFFF] border border-[#D4E0E9] p-4 sm:p-5 space-y-4">
      <div className="visio-console-top"><span className="visio-console-dots"><i/><i/><i/></span><span>VISIO / CONTROL PREVIEW</span><span className="visio-console-live"><i/> SIMULATED</span></div>
      {/* Header row */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-medium text-[#52657D]">
            Interactive Concept Monitor · Simulated Lobby Feed
          </p>
          <h2 className="text-sm font-semibold text-[#14243B] mt-0.5">
            Lanka National Bank — Teller Zone A
          </h2>
        </div>
        <StatusBadge status={status} />
      </div>

      {/* Simulated CCTV area with bounding boxes & monitoring zone */}
      <SimulatedCctvCanvas
        cameraName="CAM-01 · Demo View"
        zoneName="Teller Lobby"
        status="Simulation"
        peopleCount={peopleCount}
        polygonPoints={DEFAULT_POLYGON}
        compact
      />

      {/* Interactive control bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <div className="flex items-center gap-2 text-xs text-[#52657D]">
          <SlidersHorizontal className="w-3.5 h-3.5 text-[#087E77]" />
          <span>Simulate Crowd Level:</span>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setPeopleCount((c) => Math.max(0, c - 4))}
            aria-label="Decrease simulated people count"
            className="p-1.5 rounded-md bg-[#EEF4F8] border border-[#D4E0E9] text-[#14243B] hover:border-[#087E77]/60 transition-colors"
          >
            <Minus className="w-3.5 h-3.5" />
          </button>
          <input
            type="range"
            min={0}
            max={60}
            value={peopleCount}
            onChange={(e) => setPeopleCount(Number(e.target.value))}
            aria-label="Simulated people count slider"
            className="w-28 sm:w-36 accent-[#087E77] cursor-pointer"
          />
          <button
            type="button"
            onClick={() => setPeopleCount((c) => Math.min(60, c + 4))}
            aria-label="Increase simulated people count"
            className="p-1.5 rounded-md bg-[#EEF4F8] border border-[#D4E0E9] text-[#14243B] hover:border-[#087E77]/60 transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Metrics grid */}
      <div className="visio-concept-metrics grid grid-cols-2 sm:grid-cols-4 gap-2 pt-3 border-t border-[#D4E0E9]">
        <div className="pt-2">
          <p className="text-[11px] text-[#52657D]">People Count</p>
          <p className="text-lg font-bold font-mono tabular-nums text-[#14243B] mt-0.5">
            {peopleCount}
          </p>
        </div>
        <div className="pt-2">
          <p className="text-[11px] text-[#52657D]">Max Capacity</p>
          <p className="text-lg font-bold font-mono tabular-nums text-[#14243B] mt-0.5">
            {maxCapacity}
          </p>
        </div>
        <div className="pt-2">
          <p className="text-[11px] text-[#52657D]">Occupancy</p>
          <p className="text-lg font-bold font-mono tabular-nums text-[#087E77] mt-0.5">
            {occupancyPct}%
          </p>
        </div>
        <div className="pt-2">
          <p className="text-[11px] text-[#52657D]">15-Min Est.</p>
          <p className="text-lg font-bold font-mono tabular-nums text-[#14243B] mt-0.5">
            {estimated15Min}%
          </p>
        </div>
      </div>

      {/* Historical + dashed predicted occupancy bars */}
      <div className="pt-2 border-t border-[#D4E0E9]">
        <div className="flex items-center justify-between text-[11px] text-[#52657D] mb-1">
          <span>Historical &amp; 15-Min Predicted Occupancy (Simulated)</span>
          <span className="font-mono">Dashed = Forecast</span>
        </div>
        <HeroOccupancyChart data={chartData} height={138} />
      </div>
    </div>
  );
};
