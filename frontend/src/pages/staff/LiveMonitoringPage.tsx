import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Minus, Plus, Power, PowerOff, SlidersHorizontal } from 'lucide-react';
import { useVisio } from '../../context/VisioContext';
import {
  calculateOccupancyPercentage,
  deriveStaffCrowdStatus,
  formatDateTimeShort,
  formatRelativeTimestamp,
} from '../../utils/occupancy';
import { OccupancyTrendChart } from '../../components/charts/OccupancyTrendChart';
import { SimulatedBanner } from '../../components/common/SimulatedBanner';
import { StatusBadge } from '../../components/common/StatusBadge';
import { SimulatedCctvCanvas } from '../../components/staff/SimulatedCctvCanvas';

export const LiveMonitoringPage: React.FC = () => {
  const {
    cameras,
    zones,
    alerts,
    historyByCamera,
    setScenario,
    saving,
    settings,
    setCameraPeopleCount,
    toggleCameraConnection,
    acknowledgeAlert,
  } = useVisio();

  const [selectedCameraId, setSelectedCameraId] = useState<string>(cameras[0]?.id || 'cam-01');
  const [webcamMode, setWebcamMode] = useState(false);

  const camera = useMemo(
    () => cameras.find((c) => c.id === selectedCameraId) || cameras[0],
    [cameras, selectedCameraId]
  );

  const zone = useMemo(
    () => zones.find((z) => z.cameraId === camera?.id),
    [zones, camera]
  );

  const isCameraValid = Boolean(
    camera && camera.enabled && camera.isConnected && camera.status !== 'Offline'
  );

  const maxCapacity = zone?.maxCapacity || camera?.maxCapacity || settings.maxCapacity;
  const rawCount = isCameraValid ? camera.rawCount : 0;
  const [draftCount,setDraftCount]=useState<number|null>(null);
  const debounce=useRef<number|null>(null);
  useEffect(()=>()=>{if(debounce.current!==null)window.clearTimeout(debounce.current);},[camera?.id]);
  useEffect(()=>{setDraftCount(null);},[camera?.id,rawCount]);
  const changeCount=(value:number)=>{
    if(!camera)return;setDraftCount(value);
    if(debounce.current!==null)window.clearTimeout(debounce.current);
    debounce.current=window.setTimeout(()=>{void setCameraPeopleCount(camera.id,value).finally(()=>setDraftCount(null));},250);
  };
  const trendSeries=historyByCamera[camera?.id||""]||[];
  const stabilisedCount = isCameraValid ? camera.stabilisedCount : 0;
  const occupancyPct = isCameraValid
    ? calculateOccupancyPercentage(stabilisedCount, maxCapacity)
    : 0;

  const warningThresh = zone?.warningThreshold ?? settings.warningThreshold;
  const criticalThresh = zone?.criticalThreshold ?? settings.criticalThreshold;

  const crowdStatus = deriveStaffCrowdStatus(
    occupancyPct,
    isCameraValid,
    warningThresh,
    criticalThresh
  );

  const cameraAlerts = useMemo(
    () => alerts.filter((a) => !a.acknowledged && (!camera || a.cameraId === camera.id)),
    [alerts, camera]
  );

  if (!camera) {
    return <div className="p-6 rounded-xl bg-white border border-[#D4E0E9]"><h1 className="text-xl font-bold">No cameras configured</h1><Link className="text-[#087E77] font-semibold" to="/control/cameras">Add a camera →</Link></div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#14243B]">Live Crowd Monitoring</h1>
          <p className="text-sm text-[#52657D] mt-0.5">
            Simulated real-time person detection, zone occupancy calculation, and threshold testing
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <label htmlFor="live-cam-select" className="text-xs font-medium text-[#52657D]">
            Camera:
          </label>
          <select
            id="live-cam-select"
            value={camera.id}
            onChange={(e) => {
              setSelectedCameraId(e.target.value);
              setWebcamMode(false);
            }}
            className="px-3 py-2 rounded-lg bg-[#EEF4F8] border border-[#D4E0E9] text-sm text-[#14243B] focus:outline-none focus:border-[#087E77]"
          >
            {cameras.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name} ({c.status})
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => toggleCameraConnection(camera.id)}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
              isCameraValid
                ? 'border-[#C43242]/40 bg-[#C43242]/10 text-[#C43242] hover:bg-[#C43242]/20'
                : 'border-[#15803D]/40 bg-[#15803D]/10 text-[#15803D] hover:bg-[#15803D]/20'
            }`}
          >
            {isCameraValid ? <PowerOff className="w-3.5 h-3.5" /> : <Power className="w-3.5 h-3.5" />}
            <span>{isCameraValid ? 'Simulate Disconnect' : 'Simulate Reconnect'}</span>
          </button>
        </div>
      </div>

      <SimulatedBanner message="Simulated video analytics view. Person detection bounding boxes are driven by the simulation controls below; optional webcam frame analysis uses the private YOLOX service and is not added to simulated or live branch records." />

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Large CCTV Preview + Simulation Panel */}
        <div className="xl:col-span-8 space-y-5">
          <SimulatedCctvCanvas
            cameraName={camera.name}
            cameraId={camera.id}
            zoneName={zone?.name || camera.location}
            status={camera.status}
            peopleCount={stabilisedCount}
            polygonPoints={
              zone?.polygonPoints || [
                { x: 14, y: 22 },
                { x: 84, y: 22 },
                { x: 88, y: 84 },
                { x: 12, y: 84 },
              ]
            }
            webcamMode={webcamMode}
            onToggleWebcamMode={() => setWebcamMode((w) => !w)}
          />

          {/* Simulation Control Panel */}
          <div className="p-5 rounded-xl bg-[#FFFFFF] border border-[#D4E0E9] space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <SlidersHorizontal className="w-4 h-4 text-[#087E77]" />
                <h2 className="text-sm font-semibold text-[#14243B]">
                  Interactive Simulation Control Panel
                </h2>
              </div>
              <span className="text-xs font-mono text-[#52657D]">
                {saving?"Saving…":"Saved"} · {camera.sourceType} · {camera.status}
              </span>
            </div>

            {!isCameraValid ? (
              <p className="text-xs text-[#A15C05] bg-[#A15C05]/10 border border-[#A15C05]/30 rounded-lg p-3">
                Camera is currently offline or disabled. Reconnect the camera to resume simulated
                people count adjustments and alert evaluation.
              </p>
            ) : (
              <div className="space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-3 flex-1">
                    <button
                      type="button"
                      onClick={() => setCameraPeopleCount(camera.id, Math.max(0, rawCount - 5))}
                      aria-label="Decrease simulated people count by 5"
                      className="p-2 rounded-lg bg-[#EEF4F8] border border-[#D4E0E9] text-[#14243B] hover:border-[#087E77]"
                    >
                      <Minus className="w-4 h-4" />
                    </button>

                    <input
                      type="range"
                      min={0}
                      max={Math.max(80, Math.round(maxCapacity * 1.25))}
                      value={draftCount??rawCount}
                      onChange={(e) => changeCount(Number(e.target.value))}
                      aria-label="Adjust simulated raw people count"
                      className="flex-1 accent-[#087E77] cursor-pointer"
                    />

                    <button
                      type="button"
                      onClick={() => setCameraPeopleCount(camera.id, rawCount + 5)}
                      aria-label="Increase simulated people count by 5"
                      className="p-2 rounded-lg bg-[#EEF4F8] border border-[#D4E0E9] text-[#14243B] hover:border-[#087E77]"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setScenario(camera.id, Math.round(maxCapacity * 0.4))
                      }
                      className="px-3 py-1.5 rounded-lg bg-[#EEF4F8] border border-[#D4E0E9] text-xs font-medium text-[#15803D] hover:border-[#15803D]"
                    >
                      Normal (40%)
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setScenario(camera.id, Math.ceil(maxCapacity * (warningThresh / 100)))
                      }
                      className="px-3 py-1.5 rounded-lg bg-[#EEF4F8] border border-[#D4E0E9] text-xs font-medium text-[#A15C05] hover:border-[#A15C05]"
                    >
                      Warning scenario
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setScenario(camera.id, Math.ceil(maxCapacity * (criticalThresh / 100)))
                      }
                      className="px-3 py-1.5 rounded-lg bg-[#EEF4F8] border border-[#D4E0E9] text-xs font-medium text-[#C43242] hover:border-[#C43242]"
                    >
                      Critical scenario
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Trend Chart */}
          <div className="p-5 rounded-xl bg-[#FFFFFF] border border-[#D4E0E9] space-y-3">
            <h2 className="text-sm font-semibold text-[#14243B]">
              Camera-specific Occupancy Trend (Stabilised %)
            </h2>
            <OccupancyTrendChart
              data={trendSeries}
              warningThreshold={warningThresh}
              criticalThreshold={criticalThresh}
              height={220}
            />
          </div>
        </div>

        {/* Right Telemetry Column */}
        <div className="xl:col-span-4 space-y-5">
          <div className="p-5 rounded-xl bg-[#FFFFFF] border border-[#D4E0E9] space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-base font-semibold text-[#14243B]">Zone Telemetry</h2>
              <StatusBadge status={crowdStatus} />
            </div>

            <div className="p-4 rounded-lg bg-[#EEF4F8] border border-[#D4E0E9]">
              <p className="text-xs text-[#52657D]">Occupancy Percentage</p>
              <p className="text-3xl font-bold font-mono tabular-nums text-[#087E77] mt-1">
                {isCameraValid ? `${occupancyPct}%` : 'Unavailable'}
              </p>
              <p className="text-[11px] font-mono text-[#52657D] mt-1">
                Formula: ({stabilisedCount} / {maxCapacity}) × 100
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="p-3.5 rounded-lg bg-[#EEF4F8] border border-[#D4E0E9]">
                <p className="text-[11px] text-[#52657D]">Stabilised Count</p>
                <p className="text-xl font-bold font-mono tabular-nums text-[#14243B] mt-0.5">
                  {isCameraValid ? stabilisedCount : '—'}
                </p>
              </div>
              <div className="p-3.5 rounded-lg bg-[#EEF4F8] border border-[#D4E0E9]">
                <p className="text-[11px] text-[#52657D]">Raw Count</p>
                <p className="text-xl font-bold font-mono tabular-nums text-[#14243B] mt-0.5">
                  {isCameraValid ? rawCount : '—'}
                </p>
              </div>
              <div className="p-3.5 rounded-lg bg-[#EEF4F8] border border-[#D4E0E9]">
                <p className="text-[11px] text-[#52657D]">Maximum Capacity</p>
                <p className="text-xl font-bold font-mono tabular-nums text-[#14243B] mt-0.5">
                  {maxCapacity}
                </p>
              </div>
              <div className="p-3.5 rounded-lg bg-[#EEF4F8] border border-[#D4E0E9]">
                <p className="text-[11px] text-[#52657D]">Thresholds</p>
                <p className="text-sm font-bold font-mono tabular-nums text-[#14243B] mt-1.5">
                  {warningThresh}% / {criticalThresh}%
                </p>
              </div>
            </div>

            <div className="pt-2 border-t border-[#D4E0E9] text-xs text-[#52657D] space-y-1">
              <p>
                Last valid detection:{' '}
                <span className="font-mono text-[#14243B]">
                  {formatRelativeTimestamp(camera.lastValidDetection)}
                </span>
              </p>
              <p className="font-mono text-[11px]">
                {formatDateTimeShort(camera.lastValidDetection)}
              </p>
            </div>
          </div>

          {/* Active Alerts for selected camera */}
          <div className="p-5 rounded-xl bg-[#FFFFFF] border border-[#D4E0E9] space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-[#14243B]">
                Active Alerts ({cameraAlerts.length})
              </h2>
              <Link to="/control/alerts" className="text-xs text-[#087E77] hover:underline">
                All Alerts
              </Link>
            </div>

            {cameraAlerts.length === 0 ? (
              <p className="text-xs text-[#52657D] py-3">
                No unacknowledged overcrowding alerts for this camera.
              </p>
            ) : (
              <div className="space-y-3">
                {cameraAlerts.map((alert) => (
                  <div
                    key={alert.id}
                    className="p-3.5 rounded-lg bg-[#EEF4F8] border border-[#D4E0E9] space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <StatusBadge status={alert.severity} />
                      <span className="text-xs font-mono tabular-nums text-[#14243B]">
                        {alert.currentOccupancy}%
                      </span>
                    </div>
                    <p className="text-xs text-[#52657D] leading-relaxed">{alert.reason}</p>
                    <button
                      type="button"
                      onClick={() => acknowledgeAlert(alert.id)}
                      className="w-full py-1.5 rounded bg-[#FFFFFF] border border-[#D4E0E9] text-xs font-semibold text-[#087E77] hover:border-[#087E77]"
                    >
                      Acknowledge Alert
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
