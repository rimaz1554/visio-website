import {
  OccupancyTrendPoint,
  PredictionStep,
  PublicCrowdStatus,
  StaffCrowdStatus,
} from '../types';

/**
 * Computes occupancy percentage using the canonical VISIO formula:
 * Occupancy percentage = (Stabilised people count / Maximum capacity) × 100
 */
export function calculateOccupancyPercentage(
  stabilisedCount: number,
  maxCapacity: number
): number {
  if (!Number.isFinite(stabilisedCount) || !Number.isFinite(maxCapacity) || maxCapacity <= 0) {
    return 0;
  }
  const safeCount = Math.max(0, stabilisedCount);
  const rawPct = (safeCount / maxCapacity) * 100;
  return Math.round(rawPct * 10) / 10;
}

export function derivePublicCrowdStatus(
  occupancyPct: number,
  isDataAvailable: boolean,
  warningThreshold = 70,
  criticalThreshold = 90
): PublicCrowdStatus {
  if (!isDataAvailable) {
    return 'Unavailable';
  }
  if (occupancyPct >= criticalThreshold) {
    return 'Very Busy';
  }
  if (occupancyPct >= warningThreshold) {
    return 'Busy';
  }
  return 'Normal';
}

export function deriveStaffCrowdStatus(
  occupancyPct: number,
  isCameraValid: boolean,
  warningThreshold = 70,
  criticalThreshold = 90
): StaffCrowdStatus {
  if (!isCameraValid) {
    return 'Unavailable';
  }
  if (occupancyPct >= criticalThreshold) {
    return 'Critical';
  }
  if (occupancyPct >= warningThreshold) {
    return 'Warning';
  }
  return 'Normal';
}

export function computeStabilisedCount(rawCount: number, previousStabilised: number): number {
  const safeRaw = Math.max(0, Math.round(rawCount));
  if (Math.abs(safeRaw - previousStabilised) <= 1) {
    return safeRaw;
  }
  return Math.round(previousStabilised * 0.35 + safeRaw * 0.65);
}

export type CrowdTrendDirection = 'Increasing' | 'Decreasing' | 'Stable';

export function computeSimulatedPredictions(
  trendSeries: OccupancyTrendPoint[],
  currentOccupancy: number,
  maxCapacity: number,
  isDataValid: boolean
): {
  trend: CrowdTrendDirection;
  slopePer5Min: number;
  steps: PredictionStep[];
  reason: string;
} {
  if (!isDataValid || trendSeries.length < 3) {
    return {
      trend: 'Stable',
      slopePer5Min: 0,
      steps: [],
      reason: 'Prediction disabled or insufficient recent valid detection frames.',
    };
  }

  const recent = trendSeries.slice(-4);
  const first = recent[0].occupancy;
  const last = currentOccupancy;
  const delta = last - first;
  const stepSlope = Math.round((delta / Math.max(1, recent.length - 1)) * 10) / 10;

  let trend: CrowdTrendDirection = 'Stable';
  if (stepSlope >= 2.2) {
    trend = 'Increasing';
  } else if (stepSlope <= -2.2) {
    trend = 'Decreasing';
  }

  const horizons = [
    { label: '+5 min', minutes: 5, factor: 0.9 },
    { label: '+10 min', minutes: 10, factor: 1.65 },
    { label: '+15 min', minutes: 15, factor: 2.25 },
  ];

  const steps: PredictionStep[] = horizons.map((h) => {
    const projected = Math.min(125, Math.max(4, Math.round((currentOccupancy + stepSlope * h.factor) * 10) / 10));
    const estCount = Math.max(0, Math.round((projected / 100) * maxCapacity));
    return {
      horizonLabel: h.label,
      minutesAhead: h.minutes,
      estimatedOccupancy: projected,
      estimatedCount: estCount,
    };
  });

  let reason = 'Recent stabilised inflow and outflow rates remain balanced across the active zone.';
  if (trend === 'Increasing') {
    reason = `Stabilised occupancy rose by +${Math.abs(Math.round(delta))}% across the last three intervals, indicating sustained queue build-up.`;
  } else if (trend === 'Decreasing') {
    reason = `Stabilised occupancy declined by ${Math.abs(Math.round(delta))}% across recent intervals as counter throughput clears waiting visitors.`;
  }

  return { trend, slopePer5Min: stepSlope, steps, reason };
}

export function formatRelativeTimestamp(isoString: string): string {
  const parsed = new Date(isoString);
  if (Number.isNaN(parsed.getTime())) {
    return 'Unknown';
  }
  const diffSec = Math.max(0, Math.floor((Date.now() - parsed.getTime()) / 1000));
  if (diffSec < 10) return 'Just now';
  if (diffSec < 60) return `${diffSec}s ago`;
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  return parsed.toLocaleDateString('en-LK', { month: 'short', day: 'numeric' });
}

export function formatDateTimeShort(isoString: string): string {
  const parsed = new Date(isoString);
  if (Number.isNaN(parsed.getTime())) return 'N/A';
  return parsed.toLocaleString('en-LK', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}
