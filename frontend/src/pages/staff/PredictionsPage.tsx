import React, { useMemo, useState } from 'react';
import { AlertTriangle, Minus, TrendingDown, TrendingUp } from 'lucide-react';
import { useVisio } from '../../context/VisioContext';
import {
  calculateOccupancyPercentage,
  computeSimulatedPredictions,
} from '../../utils/occupancy';
import {
  ForecastChartPoint,
  PredictionForecastChart,
} from '../../components/charts/PredictionForecastChart';
import { EmptyState } from '../../components/common/EmptyState';
import { SimulatedBanner } from '../../components/common/SimulatedBanner';
import { UnavailableState } from '../../components/common/UnavailableState';

export const PredictionsPage: React.FC = () => {
  const { cameras, zones, historyByCamera, forecastByCamera, settings, updateSettings } = useVisio();
  const [selectedCameraId, setSelectedCameraId] = useState<string>(cameras[0]?.id || '');
  const [simulateInsufficientData, setSimulateInsufficientData] = useState(false);

  const camera = useMemo(
    () => cameras.find((c) => c.id === selectedCameraId) || cameras[0],
    [cameras, selectedCameraId]
  );
  const zone = useMemo(
    () => zones.find((z) => z.cameraId === camera?.id),
    [zones, camera]
  );

  const isCameraOffline = !camera || !camera.enabled || !camera.isConnected || camera.status === 'Offline';
  const maxCapacity = zone?.maxCapacity || camera?.maxCapacity || settings.maxCapacity;
  const currentOccupancy = !isCameraOffline
    ? calculateOccupancyPercentage(camera.stabilisedCount, maxCapacity)
    : 0;

  const warningThresh = zone?.warningThreshold ?? settings.warningThreshold;
  const criticalThresh = zone?.criticalThreshold ?? settings.criticalThreshold;

  const series = historyByCamera[camera?.id || ""] || [];
  const effectiveSeries = simulateInsufficientData ? series.slice(0, 2) : series;

  const prediction = !simulateInsufficientData && forecastByCamera[camera?.id || ""]
    ? forecastByCamera[camera?.id || ""]
    : computeSimulatedPredictions([], 0, maxCapacity, false);
  const chartData: ForecastChartPoint[] = useMemo(() => {
    const recentActual = effectiveSeries.slice(-6).map((pt, idx, arr) => ({
      time: pt.time,
      actual: pt.occupancy,
      // Anchor the dashed predicted line to the final observed point
      predicted: idx === arr.length - 1 ? pt.occupancy : null,
    }));

    const future = prediction.steps.map((st) => ({
      time: st.horizonLabel,
      actual: null,
      predicted: st.estimatedOccupancy,
    }));

    return [...recentActual, ...future];
  }, [effectiveSeries, prediction.steps]);

  const crossesThresholdEarly = prediction.steps.some(
    (s) => s.estimatedOccupancy >= warningThresh
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#14243B]">Short-Term Crowd Predictions</h1>
          <p className="text-sm text-[#52657D] mt-0.5">
            Simulated 5, 10, and 15-minute occupancy projections with early overcrowding warnings
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <select
            aria-label="Select camera for prediction"
            value={camera?.id || ''}
            onChange={(e) => setSelectedCameraId(e.target.value)}
            className="px-3 py-2 rounded-lg bg-[#EEF4F8] border border-[#D4E0E9] text-sm text-[#14243B]"
          >
            {cameras.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name} ({c.status})
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => updateSettings({ forecastEnabled: !settings.forecastEnabled })}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
              settings.forecastEnabled
                ? 'bg-[#087E77] text-white border-[#087E77]'
                : 'bg-[#EEF4F8] text-[#52657D] border-[#D4E0E9]'
            }`}
          >
            {settings.forecastEnabled ? 'Forecasting Enabled' : 'Forecasting Disabled'}
          </button>

          <button
            type="button"
            onClick={() => setSimulateInsufficientData((s) => !s)}
            className="px-3 py-2 rounded-lg border border-[#D4E0E9] bg-[#EEF4F8] text-xs text-[#52657D] hover:text-[#14243B] cursor-pointer"
          >
            {simulateInsufficientData ? 'Restore Sample History' : 'Test Insufficient Data'}
          </button>
        </div>
      </div>

      <SimulatedBanner message="Forecasts use server-side experimental trend calculations for demonstration only and must not be treated as guaranteed future crowd levels." />

      {!settings.forecastEnabled ? (
        <EmptyState
          title="Short-Term Forecasting Disabled"
          description="Enable crowd forecasting above or in System Settings to compute 5, 10, and 15-minute occupancy estimates."
          actionLabel="Enable Forecasting"
          onAction={() => updateSettings({ forecastEnabled: true })}
        />
      ) : isCameraOffline ? (
        <UnavailableState
          title="Camera Offline — Forecast Paused"
          description="Short-term occupancy forecasts are intentionally paused when valid camera frames are unavailable."
        />
      ) : simulateInsufficientData || effectiveSeries.length < 3 ? (
        <EmptyState
          title="Insufficient Historical Data for Forecasting"
          description="At least 3 recent valid detection intervals are required before generating a short-term occupancy projection."
          actionLabel="Restore Sample History"
          onAction={() => setSimulateInsufficientData(false)}
        />
      ) : (
        <>
          {/* Early Warning Banner */}
          {crossesThresholdEarly && (
            <div className="p-4 rounded-xl bg-[#A15C05]/10 border border-[#A15C05]/40 flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-[#A15C05] shrink-0 mt-0.5" />
              <div className="space-y-0.5">
                <h2 className="text-sm font-semibold text-[#A15C05]">
                  Early Overcrowding Warning
                </h2>
                <p className="text-xs text-[#14243B]">
                  Projected trajectory indicates occupancy may reach or exceed the{' '}
                  {warningThresh}% threshold within the next 15 minutes. Consider preparing
                  auxiliary service counters.
                </p>
              </div>
            </div>
          )}

          {/* Metric Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            <div className="p-4 rounded-xl bg-[#FFFFFF] border border-[#D4E0E9]">
              <p className="text-xs text-[#52657D]">Current Occupancy</p>
              <p className="text-2xl font-bold font-mono tabular-nums text-[#087E77] mt-1">
                {currentOccupancy}%
              </p>
              <p className="text-[11px] text-[#52657D] mt-1">
                {camera.stabilisedCount} / {maxCapacity} people
              </p>
            </div>

            {prediction.steps.map((step) => (
              <div
                key={step.horizonLabel}
                className="p-4 rounded-xl bg-[#FFFFFF] border border-[#D4E0E9]"
              >
                <p className="text-xs text-[#52657D]">Est. in {step.minutesAhead} Min</p>
                <p
                  className={`text-2xl font-bold font-mono tabular-nums mt-1 ${
                    step.estimatedOccupancy >= criticalThresh
                      ? 'text-[#C43242]'
                      : step.estimatedOccupancy >= warningThresh
                        ? 'text-[#A15C05]'
                        : 'text-[#14243B]'
                  }`}
                >
                  {step.estimatedOccupancy}%
                </p>
                <p className="text-[11px] font-mono text-[#52657D] mt-1">
                  ~{step.estimatedCount} people
                </p>
              </div>
            ))}

            <div className="p-4 rounded-xl bg-[#FFFFFF] border border-[#D4E0E9]">
              <p className="text-xs text-[#52657D]">Crowd Trend</p>
              <div className="flex items-center gap-2 mt-1.5">
                {prediction.trend === 'Increasing' ? (
                  <TrendingUp className="w-5 h-5 text-[#C43242]" />
                ) : prediction.trend === 'Decreasing' ? (
                  <TrendingDown className="w-5 h-5 text-[#15803D]" />
                ) : (
                  <Minus className="w-5 h-5 text-[#52657D]" />
                )}
                <span className="text-lg font-bold text-[#14243B]">{prediction.trend}</span>
              </div>
              <p className="text-[11px] font-mono text-[#52657D] mt-1">
                Slope: {prediction.slopePer5Min > 0 ? `+${prediction.slopePer5Min}` : prediction.slopePer5Min}% / step
              </p>
            </div>
          </div>

          {/* Chart + Explanation */}
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
            <div className="xl:col-span-8 p-5 rounded-xl bg-[#FFFFFF] border border-[#D4E0E9] space-y-3">
              <h2 className="text-base font-semibold text-[#14243B]">
                Actual vs. Predicted Occupancy Trajectory
              </h2>
              <PredictionForecastChart
                data={chartData}
                warningThreshold={warningThresh}
                criticalThreshold={criticalThresh}
                height={310}
              />
            </div>

            <div className="xl:col-span-4 p-5 rounded-xl bg-[#FFFFFF] border border-[#D4E0E9] space-y-4">
              <h2 className="text-base font-semibold text-[#14243B]">Prediction Basis</h2>
              <p className="text-sm text-[#52657D] leading-relaxed">{prediction.reason}</p>
              <div className="p-4 rounded-lg bg-[#EEF4F8] border border-[#D4E0E9] space-y-2 text-xs text-[#52657D]">
                <p className="font-semibold text-[#14243B]">Methodology Notice</p>
                <p className="leading-relaxed">
                  Estimates extrapolate recent stabilised occupancy velocity across 5, 10, and
                  15-minute horizons. Sudden arrival batches or counter closures can change actual
                  occupancy.
                </p>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};
