import React, { useState } from 'react';
import { CheckCircle2, Edit2, Plus, Power, RefreshCw, Trash2, WifiOff } from 'lucide-react';
import { useVisio } from '../../context/VisioContext';
import { cameraService, CameraTestResult } from '../../services/cameraService';
import { Camera, CameraSourceType } from '../../types';
import { formatRelativeTimestamp } from '../../utils/occupancy';
import { EmptyState } from '../../components/common/EmptyState';
import { Modal } from '../../components/common/Modal';
import { SimulatedBanner } from '../../components/common/SimulatedBanner';

export const CamerasPage: React.FC = () => {
  const {
    cameras,
    publicBranches: allBranches,
    staffUser,
    addCamera,
    updateCamera,
    deleteCamera,
    toggleCameraEnabled,
    toggleCameraConnection,
  } = useVisio();

  const publicBranches=allBranches.filter(b=>staffUser?.workspaceMode!=="pilot"||b.id===staffUser.assignedBranchId);
  const [formOpen, setFormOpen] = useState(false);
  const [editingCam, setEditingCam] = useState<Camera | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Camera | null>(null);

  const [name, setName] = useState('');
  const [branchId, setBranchId] = useState(publicBranches[0]?.id || 'br-colombo-bank');
  const [location, setLocation] = useState('');
  const [sourceType, setSourceType] = useState<CameraSourceType>('RTSP');
  const [rtspUrl, setRtspUrl] = useState('rtsp://10.24.8.110:554/stream1');
  const [maxCapacity, setMaxCapacity] = useState(50);
  const [formError, setFormError] = useState<string | null>(null);

  const [testingId, setTestingId] = useState<string | null>(null);
  const [testFeedback, setTestFeedback] = useState<Record<string, CameraTestResult>>({});

  const openAddModal = () => {
    setEditingCam(null);
    setName('');
    setBranchId(publicBranches[0]?.id || 'br-colombo-bank');
    setLocation('');
    setSourceType('RTSP');
    setRtspUrl('rtsp://10.24.8.110:554/stream1');
    setMaxCapacity(50);
    setFormError(null);
    setFormOpen(true);
  };

  const openEditModal = (cam: Camera) => {
    setEditingCam(cam);
    setName(cam.name);
    setBranchId(cam.branchId);
    setLocation(cam.location);
    setSourceType(cam.sourceType);
    setRtspUrl(cam.rtspUrl);
    setMaxCapacity(cam.maxCapacity);
    setFormError(null);
    setFormOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (name.trim().length < 3) {
      setFormError('Camera name must be at least 3 characters.');
      return;
    }
    if (location.trim().length < 2) {
      setFormError('Please specify the monitoring location.');
      return;
    }
    if (sourceType === 'RTSP' && !rtspUrl.trim().startsWith('rtsp://')) {
      setFormError('RTSP source URL must start with rtsp://');
      return;
    }
    if (!Number.isFinite(maxCapacity) || maxCapacity <= 0) {
      setFormError('Maximum capacity must be greater than zero.');
      return;
    }

    if (editingCam) {
      if(!await updateCamera({
        ...editingCam,
        name: name.trim(),
        branchId,
        location: location.trim(),
        sourceType,
        rtspUrl: sourceType === 'RTSP' ? rtspUrl.trim() : '',
        maxCapacity: Math.round(maxCapacity),
        status: !editingCam.enabled
          ? 'Offline'
          : !editingCam.isConnected
            ? 'Offline'
            : sourceType === 'Simulation'
              ? 'Simulation'
              : 'Online',
      }))return;
    } else {
      if(!await addCamera({
        name: name.trim(),
        branchId,
        location: location.trim(),
        sourceType,
        rtspUrl: sourceType === 'RTSP' ? rtspUrl.trim() : '',
        status: sourceType === 'Simulation' ? 'Simulation' : 'Online',
        enabled: true,
        isConnected: true,
        maxCapacity: Math.round(maxCapacity),
      }))return;
    }

    setFormOpen(false);
  };

  const handleTestConnection = async (cam: Camera) => {
    setTestingId(cam.id);
    const result = await cameraService.testConnection(cam);
    setTestFeedback((prev) => ({ ...prev, [cam.id]: result }));
    setTestingId(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#14243B]">Camera Management</h1>
          <p className="text-sm text-[#52657D] mt-0.5">
            Configure RTSP, browser webcam, and simulated camera feeds across branches
          </p>
        </div>

        <button
          type="button"
          onClick={openAddModal}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#087E77] text-white text-sm font-semibold hover:bg-[#076B65] transition-colors self-start sm:self-auto cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Add Camera</span>
        </button>
      </div>

      <SimulatedBanner message="Browser clients cannot decode raw RTSP streams directly. The backend validates sample configuration only; institutional RTSP access is not configured. Webcam frame analysis is available in Live Monitoring." />

      {cameras.length === 0 ? (
        <EmptyState
          title="No cameras configured"
          description="Add a simulated, webcam, or RTSP camera configuration to begin zone monitoring."
          actionLabel="Add Camera"
          onAction={openAddModal}
        />
      ) : (
        <div className="space-y-4">
          {cameras.map((cam) => {
            const branch = publicBranches.find((b) => b.id === cam.branchId);
            const feedback = testFeedback[cam.id];

            return (
              <div
                key={cam.id}
                className="p-5 rounded-xl bg-[#FFFFFF] border border-[#D4E0E9] space-y-4"
              >
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <h2 className="text-base font-semibold text-[#14243B]">{cam.name}</h2>
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-mono font-semibold ${
                          cam.status === 'Offline'
                            ? 'bg-[#65778A]/20 text-[#52657D]'
                            : 'bg-[#15803D]/15 text-[#15803D]'
                        }`}
                      >
                        {cam.status === 'Offline' ? (
                          <WifiOff className="w-3 h-3" />
                        ) : (
                          <CheckCircle2 className="w-3 h-3" />
                        )}
                        <span>{cam.status}</span>
                      </span>
                      {!cam.enabled && (
                        <span className="text-[11px] font-mono text-[#A15C05]">Disabled</span>
                      )}
                    </div>

                    <p className="text-xs text-[#52657D]">
                      {branch?.name || cam.branchId} · Location: {cam.location} · Source:{' '}
                      <span className="text-[#14243B]">{cam.sourceType}</span>
                    </p>

                    {cam.sourceType === 'RTSP' && cam.rtspUrl && (
                      <p className="text-xs font-mono text-[#52657D] break-all">
                        Endpoint: {cam.rtspUrl}
                      </p>
                    )}

                    <p className="text-[11px] font-mono text-[#52657D]">
                      Last connected: {formatRelativeTimestamp(cam.lastConnected)} · Capacity:{' '}
                      {cam.maxCapacity}
                    </p>
                  </div>

                  {/* Actions */}
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleTestConnection(cam)}
                      disabled={testingId === cam.id}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#EEF4F8] border border-[#D4E0E9] text-xs font-medium text-[#14243B] hover:border-[#087E77] transition-colors cursor-pointer"
                    >
                      <RefreshCw
                        className={`w-3.5 h-3.5 ${testingId === cam.id ? 'animate-spin' : ''}`}
                      />
                      <span>{testingId === cam.id ? 'Testing...' : 'Test Connection'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => toggleCameraConnection(cam.id)}
                      disabled={!cam.enabled}
                      className="px-3 py-2 rounded-lg bg-[#EEF4F8] border border-[#D4E0E9] text-xs font-medium text-[#14243B] hover:border-[#087E77] disabled:opacity-40 cursor-pointer"
                    >
                      {cam.isConnected ? 'Set Offline' : 'Reconnect'}
                    </button>

                    <button
                      type="button"
                      onClick={() => toggleCameraEnabled(cam.id)}
                      className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border text-xs font-medium cursor-pointer ${
                        cam.enabled
                          ? 'bg-[#EEF4F8] border-[#D4E0E9] text-[#A15C05] hover:border-[#A15C05]'
                          : 'bg-[#15803D]/10 border-[#15803D]/40 text-[#15803D]'
                      }`}
                    >
                      <Power className="w-3.5 h-3.5" />
                      <span>{cam.enabled ? 'Disable' : 'Enable'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => openEditModal(cam)}
                      aria-label={`Edit ${cam.name}`}
                      className="p-2 rounded-lg bg-[#EEF4F8] border border-[#D4E0E9] text-[#52657D] hover:text-[#14243B]"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>

                    <button
                      type="button"
                      onClick={() => setDeleteTarget(cam)}
                      aria-label={`Delete ${cam.name}`}
                      className="p-2 rounded-lg bg-[#EEF4F8] border border-[#D4E0E9] text-[#52657D] hover:text-[#C43242]"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {feedback && (
                  <div
                    className={`p-3 rounded-lg border text-xs flex items-center justify-between gap-2 ${
                      feedback.success
                        ? 'bg-[#15803D]/10 border-[#15803D]/30 text-[#15803D]'
                        : 'bg-[#C43242]/10 border-[#C43242]/30 text-[#C43242]'
                    }`}
                  >
                    <span>{feedback.message}</span>
                    {feedback.success && (
                      <span className="font-mono shrink-0">{feedback.latencyMs}ms (Sim)</span>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Add / Edit Camera Modal */}
      <Modal
        open={formOpen}
        title={editingCam ? 'Edit Camera Configuration' : 'Add Camera Configuration'}
        onClose={() => setFormOpen(false)}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label htmlFor="cam-name" className="block text-xs font-medium text-[#52657D] mb-1">
              Camera Name
            </label>
            <input
              id="cam-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., CAM-06 · Customer Helpdesk"
              className="w-full px-3.5 py-2 rounded-lg bg-[#F4F8FC] border border-[#D4E0E9] text-sm text-[#14243B] focus:outline-none focus:border-[#087E77]"
            />
          </div>

          <div>
            <label htmlFor="cam-branch" className="block text-xs font-medium text-[#52657D] mb-1">
              Branch
            </label>
            <select
              id="cam-branch"
              value={branchId}
              onChange={(e) => setBranchId(e.target.value)}
              className="w-full px-3.5 py-2 rounded-lg bg-[#F4F8FC] border border-[#D4E0E9] text-sm text-[#14243B] focus:outline-none focus:border-[#087E77]"
            >
              {publicBranches.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="cam-loc" className="block text-xs font-medium text-[#52657D] mb-1">
                Monitoring Location
              </label>
              <input
                id="cam-loc"
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="Ground Floor Foyer"
                className="w-full px-3.5 py-2 rounded-lg bg-[#F4F8FC] border border-[#D4E0E9] text-sm text-[#14243B] focus:outline-none focus:border-[#087E77]"
              />
            </div>

            <div>
              <label htmlFor="cam-cap" className="block text-xs font-medium text-[#52657D] mb-1">
                Default Capacity
              </label>
              <input
                id="cam-cap"
                type="number"
                min={1}
                value={maxCapacity}
                onChange={(e) => setMaxCapacity(Number(e.target.value))}
                className="w-full px-3.5 py-2 rounded-lg bg-[#F4F8FC] border border-[#D4E0E9] text-sm text-[#14243B] font-mono focus:outline-none focus:border-[#087E77]"
              />
            </div>
          </div>

          <div>
            <label htmlFor="cam-source" className="block text-xs font-medium text-[#52657D] mb-1">
              Camera Source Type
            </label>
            <select
              id="cam-source"
              value={sourceType}
              onChange={(e) => setSourceType(e.target.value as CameraSourceType)}
              className="w-full px-3.5 py-2 rounded-lg bg-[#F4F8FC] border border-[#D4E0E9] text-sm text-[#14243B] focus:outline-none focus:border-[#087E77]"
            >
              <option value="RTSP">RTSP Stream (Backend Worker)</option>
              <option value="Webcam">Browser Webcam Preview</option>
              <option value="Simulation">Simulated Stream</option>
            </select>
          </div>

          {sourceType === 'RTSP' && (
            <div>
              <label htmlFor="cam-rtsp" className="block text-xs font-medium text-[#52657D] mb-1">
                RTSP URL
              </label>
              <input
                id="cam-rtsp"
                type="text"
                value={rtspUrl}
                onChange={(e) => setRtspUrl(e.target.value)}
                placeholder="rtsp://10.24.8.101:554/stream1"
                className="w-full px-3.5 py-2 rounded-lg bg-[#F4F8FC] border border-[#D4E0E9] text-sm font-mono text-[#14243B] focus:outline-none focus:border-[#087E77]"
              />
              <p className="text-[11px] text-[#52657D] mt-1">
                Sample addresses are stored in your private test workspace. Do not enter real camera addresses, passwords or tokens.
              </p>
            </div>
          )}

          {formError && (
            <p className="p-3 rounded-lg bg-[#C43242]/10 border border-[#C43242]/40 text-xs text-[#C43242]">
              {formError}
            </p>
          )}

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="px-4 py-2 rounded-lg border border-[#D4E0E9] text-xs font-medium text-[#52657D]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-[#087E77] text-white text-xs font-semibold"
            >
              {editingCam ? 'Save Changes' : 'Add Camera'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        open={Boolean(deleteTarget)}
        title="Confirm Camera Removal"
        onClose={() => setDeleteTarget(null)}
      >
        <div className="space-y-4">
          <p className="text-sm text-[#52657D]">
            Are you sure you want to remove{' '}
            <strong className="text-[#14243B]">{deleteTarget?.name}</strong> and its associated
            monitoring zones?
          </p>
          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={() => setDeleteTarget(null)}
              className="px-4 py-2 rounded-lg border border-[#D4E0E9] text-xs font-medium text-[#52657D]"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => {
                if (deleteTarget) deleteCamera(deleteTarget.id);
                setDeleteTarget(null);
              }}
              className="px-4 py-2 rounded-lg bg-[#C43242] text-white text-xs font-semibold"
            >
              Delete Camera
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
