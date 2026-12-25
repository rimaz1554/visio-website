import React, { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, Edit2, Plus, Save, Trash2 } from 'lucide-react';
import { useVisio } from '../../context/VisioContext';
import { MonitoringZone, Point } from '../../types';
import { EmptyState } from '../../components/common/EmptyState';
import { ZonePolygonEditor } from '../../components/staff/ZonePolygonEditor';

const DEFAULT_POLYGON: Point[] = [
  { x: 14, y: 22 },
  { x: 84, y: 22 },
  { x: 88, y: 84 },
  { x: 12, y: 84 },
];

export const MonitoringZonesPage: React.FC = () => {
  const { cameras, zones, saveZone, deleteZone } = useVisio();

  const [selectedCameraId, setSelectedCameraId] = useState<string>(cameras[0]?.id || '');
  const [editingZoneId, setEditingZoneId] = useState<string | null>(null);

  const [zoneName, setZoneName] = useState('');
  const [maxCapacity, setMaxCapacity] = useState<number>(60);
  const [warningThreshold, setWarningThreshold] = useState<number>(70);
  const [criticalThreshold, setCriticalThreshold] = useState<number>(90);
  const [polygonPoints, setPolygonPoints] = useState<Point[]>(DEFAULT_POLYGON);
  const [error, setError] = useState<string | null>(null);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  const selectedCamera = useMemo(
    () => cameras.find((c) => c.id === selectedCameraId) || cameras[0],
    [cameras, selectedCameraId]
  );

  const cameraZones = useMemo(
    () => zones.filter((z) => z.cameraId === selectedCamera?.id),
    [zones, selectedCamera]
  );

  const loadZoneIntoEditor = (zone: MonitoringZone) => {
    setEditingZoneId(zone.id);
    setSelectedCameraId(zone.cameraId);
    setZoneName(zone.name);
    setMaxCapacity(zone.maxCapacity);
    setWarningThreshold(zone.warningThreshold);
    setCriticalThreshold(zone.criticalThreshold);
    setPolygonPoints(zone.polygonPoints);
    setError(null);
    setSavedNotice(null);
  };

  const startNewZone = () => {
    setEditingZoneId(null);
    setZoneName('');
    setMaxCapacity(selectedCamera?.maxCapacity || 60);
    setWarningThreshold(70);
    setCriticalThreshold(90);
    setPolygonPoints(DEFAULT_POLYGON);
    setError(null);
    setSavedNotice(null);
  };

  useEffect(() => {
    if (cameraZones.length > 0 && !editingZoneId) {
      loadZoneIntoEditor(cameraZones[0]);
    } else if (cameraZones.length === 0) {
      setEditingZoneId(null);
      setZoneName('');
      setPolygonPoints(DEFAULT_POLYGON);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedCameraId]);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSavedNotice(null);

    if (!selectedCamera) {
      setError('Select a camera before saving a monitoring zone.');
      return;
    }
    if (zoneName.trim().length < 2) {
      setError('Please enter a valid zone name.');
      return;
    }
    if (!Number.isFinite(maxCapacity) || maxCapacity <= 0) {
      setError('Maximum capacity must be greater than zero.');
      return;
    }
    if (warningThreshold <= 0 || criticalThreshold <= 0 || criticalThreshold > 100) {
      setError('Thresholds must be between 1% and 100%.');
      return;
    }
    if (warningThreshold >= criticalThreshold) {
      setError('Warning threshold must be strictly lower than critical threshold.');
      return;
    }
    if (polygonPoints.length < 3) {
      setError('A monitoring zone polygon requires at least 3 points.');
      return;
    }

    const id = editingZoneId || `zone-${Date.now()}`;
    const existing = zones.find((z) => z.id === id);

    saveZone({
      id,
      cameraId: selectedCamera.id,
      branchId: selectedCamera.branchId,
      name: zoneName.trim(),
      polygonPoints,
      maxCapacity: Math.round(maxCapacity),
      warningThreshold: Math.round(warningThreshold),
      criticalThreshold: Math.round(criticalThreshold),
      currentCount: existing?.currentCount ?? selectedCamera.stabilisedCount,
    });

    setEditingZoneId(id);
    setSavedNotice(`Saved monitoring zone "${zoneName.trim()}".`);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#14243B]">Monitoring Zones</h1>
          <p className="text-sm text-[#52657D] mt-0.5">
            Define polygon regions of interest (ROI), zone capacities, and threshold limits per
            camera
          </p>
        </div>

        <button
          type="button"
          onClick={startNewZone}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#087E77] text-white text-xs font-semibold hover:bg-[#076B65] self-start sm:self-auto cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>New Zone</span>
        </button>
      </div>

      {/* Camera Selection */}
      <div className="p-4 rounded-xl bg-[#FFFFFF] border border-[#D4E0E9] flex flex-wrap items-center gap-4">
        <label htmlFor="zone-camera" className="text-xs font-medium text-[#52657D]">
          Select Camera:
        </label>
        <select
          id="zone-camera"
          value={selectedCamera?.id || ''}
          onChange={(e) => {
            setEditingZoneId(null);
            setSelectedCameraId(e.target.value);
          }}
          className="px-3.5 py-2 rounded-lg bg-[#F4F8FC] border border-[#D4E0E9] text-sm text-[#14243B] focus:outline-none focus:border-[#087E77]"
        >
          {cameras.map((cam) => (
            <option key={cam.id} value={cam.id}>
              {cam.name} ({cam.location})
            </option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Polygon Editor */}
        <div className="xl:col-span-7 p-5 rounded-xl bg-[#FFFFFF] border border-[#D4E0E9]">
          <ZonePolygonEditor
            cameraName={selectedCamera?.name || 'Camera Preview'}
            points={polygonPoints}
            onChange={setPolygonPoints}
          />
        </div>

        {/* Zone Form */}
        <div className="xl:col-span-5 space-y-6">
          <form
            onSubmit={handleSave}
            className="p-5 rounded-xl bg-[#FFFFFF] border border-[#D4E0E9] space-y-4"
          >
            <h2 className="text-base font-semibold text-[#14243B]">
              {editingZoneId ? 'Edit Zone Parameters' : 'Create Monitoring Zone'}
            </h2>

            <div>
              <label htmlFor="zone-name" className="block text-xs font-medium text-[#52657D] mb-1">
                Zone Name
              </label>
              <input
                id="zone-name"
                type="text"
                value={zoneName}
                onChange={(e) => setZoneName(e.target.value)}
                placeholder="e.g., Teller Queue & Waiting Zone A"
                className="w-full px-3.5 py-2 rounded-lg bg-[#F4F8FC] border border-[#D4E0E9] text-sm text-[#14243B] focus:outline-none focus:border-[#087E77]"
              />
            </div>

            <div>
              <label htmlFor="zone-cap" className="block text-xs font-medium text-[#52657D] mb-1">
                Maximum Capacity (People)
              </label>
              <input
                id="zone-cap"
                type="number"
                min={1}
                value={maxCapacity}
                onChange={(e) => setMaxCapacity(Number(e.target.value))}
                className="w-full px-3.5 py-2 rounded-lg bg-[#F4F8FC] border border-[#D4E0E9] text-sm font-mono text-[#14243B] focus:outline-none focus:border-[#087E77]"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="zone-warn"
                  className="block text-xs font-medium text-[#52657D] mb-1"
                >
                  Warning Threshold (%)
                </label>
                <input
                  id="zone-warn"
                  type="number"
                  min={1}
                  max={99}
                  value={warningThreshold}
                  onChange={(e) => setWarningThreshold(Number(e.target.value))}
                  className="w-full px-3.5 py-2 rounded-lg bg-[#F4F8FC] border border-[#D4E0E9] text-sm font-mono text-[#14243B] focus:outline-none focus:border-[#087E77]"
                />
              </div>

              <div>
                <label
                  htmlFor="zone-crit"
                  className="block text-xs font-medium text-[#52657D] mb-1"
                >
                  Critical Threshold (%)
                </label>
                <input
                  id="zone-crit"
                  type="number"
                  min={2}
                  max={100}
                  value={criticalThreshold}
                  onChange={(e) => setCriticalThreshold(Number(e.target.value))}
                  className="w-full px-3.5 py-2 rounded-lg bg-[#F4F8FC] border border-[#D4E0E9] text-sm font-mono text-[#14243B] focus:outline-none focus:border-[#087E77]"
                />
              </div>
            </div>

            {error && (
              <p
                role="alert"
                className="p-3 rounded-lg bg-[#C43242]/10 border border-[#C43242]/40 text-xs text-[#C43242]"
              >
                {error}
              </p>
            )}

            {savedNotice && (
              <p className="p-3 rounded-lg bg-[#15803D]/10 border border-[#15803D]/40 text-xs text-[#15803D] flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>{savedNotice}</span>
              </p>
            )}

            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-lg bg-[#087E77] text-white text-sm font-semibold hover:bg-[#076B65] cursor-pointer"
            >
              <Save className="w-4 h-4" />
              <span>Save Configuration</span>
            </button>
          </form>

          {/* Existing Zones List */}
          <div className="p-5 rounded-xl bg-[#FFFFFF] border border-[#D4E0E9] space-y-3">
            <h2 className="text-base font-semibold text-[#14243B]">
              Configured Zones ({zones.length})
            </h2>

            {zones.length === 0 ? (
              <EmptyState
                title="No zones defined"
                description="Draw a polygon on the left and save to add your first monitoring zone."
              />
            ) : (
              <div className="divide-y divide-[#D4E0E9]">
                {zones.map((z) => {
                  const cam = cameras.find((c) => c.id === z.cameraId);
                  return (
                    <div key={z.id} className="py-3 flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-[#14243B] truncate">{z.name}</p>
                        <p className="text-xs text-[#52657D] truncate">
                          {cam?.name || z.cameraId} · Cap: {z.maxCapacity} · {z.warningThreshold}% /{' '}
                          {z.criticalThreshold}%
                        </p>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => loadZoneIntoEditor(z)}
                          aria-label={`Edit zone ${z.name}`}
                          className="p-1.5 rounded bg-[#EEF4F8] border border-[#D4E0E9] text-[#52657D] hover:text-[#14243B]"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            deleteZone(z.id);
                            if (editingZoneId === z.id) startNewZone();
                          }}
                          aria-label={`Delete zone ${z.name}`}
                          className="p-1.5 rounded bg-[#EEF4F8] border border-[#D4E0E9] text-[#52657D] hover:text-[#C43242]"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
