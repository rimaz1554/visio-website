import React, { useState } from 'react';
import { CheckCircle2, RotateCcw, Save } from 'lucide-react';
import { useVisio } from '../../context/VisioContext';
import { SystemSettings } from '../../types';

export const SettingsPage: React.FC = () => {
  const { settings, updateSettings, resetSettings } = useVisio();
  const [form, setForm] = useState<SystemSettings>(settings);
  const [error, setError] = useState<string | null>(null);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSavedMsg(null);

    if (form.maxCapacity <= 0) {
      setError('Maximum capacity must be greater than zero.');
      return;
    }
    if (form.warningThreshold >= form.criticalThreshold) {
      setError('Warning threshold must be lower than critical threshold.');
      return;
    }
    if (form.alertPersistenceSeconds < 5) {
      setError('Alert persistence duration must be at least 5 seconds.');
      return;
    }

    if(await updateSettings(form)) setSavedMsg("Settings saved to your private VISIO backend workspace.");
  };

  const handleReset = async () => {
    if(!await resetSettings())return;
    setForm(settings);
    setError(null);
    setSavedMsg('Restored default demonstration configuration.');
    window.setTimeout(() => {
      // Sync local form state cleanly after reset
      setForm((prev) => ({
        ...prev,
        maxCapacity: 60,
        warningThreshold: 70,
        criticalThreshold: 90,
        alertPersistenceSeconds: 30,
        forecastEnabled: true,
        simulationMode: true,
        dataRetentionDays: 30,
      }));
    }, 0);
  };

  return (
    <div className="max-w-4xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#14243B]">System Settings</h1>
        <p className="text-sm text-[#52657D] mt-0.5">
          Configure demonstration thresholds, branch limits, forecast behavior, and retention rules
        </p>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        {/* Staff Profile & Branch Info */}
        <div className="p-6 rounded-xl bg-[#FFFFFF] border border-[#D4E0E9] space-y-4">
          <h2 className="text-base font-semibold text-[#14243B]">
            Staff Profile &amp; Branch Information
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="set-staff-name" className="block text-xs text-[#52657D] mb-1">
                Staff Display Name
              </label>
              <input
                id="set-staff-name"
                type="text"
                value={form.staffDisplayName}
                onChange={(e) => setForm({ ...form, staffDisplayName: e.target.value })}
                className="w-full px-3.5 py-2 rounded-lg bg-[#F4F8FC] border border-[#D4E0E9] text-sm text-[#14243B]"
              />
            </div>

            <div>
              <label htmlFor="set-staff-role" className="block text-xs text-[#52657D] mb-1">
                Role Title
              </label>
              <input
                id="set-staff-role"
                type="text"
                value={form.staffRole}
                onChange={(e) => setForm({ ...form, staffRole: e.target.value })}
                className="w-full px-3.5 py-2 rounded-lg bg-[#F4F8FC] border border-[#D4E0E9] text-sm text-[#14243B]"
              />
            </div>

            <div>
              <label htmlFor="set-staff-email" className="block text-xs text-[#52657D] mb-1">
                Notification Email
              </label>
              <input
                id="set-staff-email"
                type="email"
                value={form.staffEmail}
                onChange={(e) => setForm({ ...form, staffEmail: e.target.value })}
                className="w-full px-3.5 py-2 rounded-lg bg-[#F4F8FC] border border-[#D4E0E9] text-sm text-[#14243B]"
              />
            </div>

            <div>
              <label htmlFor="set-branch-name" className="block text-xs text-[#52657D] mb-1">
                Primary Branch Label
              </label>
              <input
                id="set-branch-name"
                type="text"
                value={form.branchName}
                onChange={(e) => setForm({ ...form, branchName: e.target.value })}
                className="w-full px-3.5 py-2 rounded-lg bg-[#F4F8FC] border border-[#D4E0E9] text-sm text-[#14243B]"
              />
            </div>
          </div>
        </div>

        {/* Capacity & Thresholds */}
        <div className="p-6 rounded-xl bg-[#FFFFFF] border border-[#D4E0E9] space-y-4">
          <h2 className="text-base font-semibold text-[#14243B]">
            Occupancy Limits &amp; Alert Persistence
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label htmlFor="set-cap" className="block text-xs text-[#52657D] mb-1">
                Maximum Capacity
              </label>
              <input
                id="set-cap"
                type="number"
                min={1}
                value={form.maxCapacity}
                onChange={(e) => setForm({ ...form, maxCapacity: Number(e.target.value) })}
                className="w-full px-3.5 py-2 rounded-lg bg-[#F4F8FC] border border-[#D4E0E9] text-sm font-mono text-[#14243B]"
              />
            </div>

            <div>
              <label htmlFor="set-warn" className="block text-xs text-[#52657D] mb-1">
                Warning Threshold (%)
              </label>
              <input
                id="set-warn"
                type="number"
                min={10}
                max={95}
                value={form.warningThreshold}
                onChange={(e) => setForm({ ...form, warningThreshold: Number(e.target.value) })}
                className="w-full px-3.5 py-2 rounded-lg bg-[#F4F8FC] border border-[#D4E0E9] text-sm font-mono text-[#14243B]"
              />
            </div>

            <div>
              <label htmlFor="set-crit" className="block text-xs text-[#52657D] mb-1">
                Critical Threshold (%)
              </label>
              <input
                id="set-crit"
                type="number"
                min={20}
                max={100}
                value={form.criticalThreshold}
                onChange={(e) => setForm({ ...form, criticalThreshold: Number(e.target.value) })}
                className="w-full px-3.5 py-2 rounded-lg bg-[#F4F8FC] border border-[#D4E0E9] text-sm font-mono text-[#14243B]"
              />
            </div>

            <div>
              <label htmlFor="set-persist" className="block text-xs text-[#52657D] mb-1">
                Alert Persistence (sec)
              </label>
              <input
                id="set-persist"
                type="number"
                min={5}
                max={300}
                value={form.alertPersistenceSeconds}
                onChange={(e) =>
                  setForm({ ...form, alertPersistenceSeconds: Number(e.target.value) })
                }
                className="w-full px-3.5 py-2 rounded-lg bg-[#F4F8FC] border border-[#D4E0E9] text-sm font-mono text-[#14243B]"
              />
            </div>
          </div>
        </div>

        {/* Forecast, Notifications, Simulation & Retention */}
        <div className="p-6 rounded-xl bg-[#FFFFFF] border border-[#D4E0E9] space-y-4">
          <h2 className="text-base font-semibold text-[#14243B]">
            Forecast, Notifications &amp; Data Retention
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <label className="flex items-start gap-3 p-3.5 rounded-lg bg-[#EEF4F8] border border-[#D4E0E9] cursor-pointer">
              <input
                type="checkbox"
                checked={form.forecastEnabled}
                onChange={(e) => setForm({ ...form, forecastEnabled: e.target.checked })}
                className="mt-1 accent-[#087E77]"
              />
              <div>
                <span className="block text-sm font-medium text-[#14243B]">
                  Enable Crowd Forecasting
                </span>
                <span className="block text-xs text-[#52657D]">
                  Compute 5, 10, and 15-minute trend projections when camera data is valid.
                </span>
              </div>
            </label>

            <label className="flex items-start gap-3 p-3.5 rounded-lg bg-[#EEF4F8] border border-[#D4E0E9] cursor-pointer">
              <input
                type="checkbox"
                checked={true}
                disabled
                className="mt-1 accent-[#087E77]"
              />
              <div>
                <span className="block text-sm font-medium text-[#14243B]">Simulation Mode</span>
                <span className="block text-xs text-[#52657D]">
                  This deployment uses isolated server-side demonstration data; institutional RTSP is not enabled.
                </span>
              </div>
            </label>

            <label className="flex items-start gap-3 p-3.5 rounded-lg bg-[#EEF4F8] border border-[#D4E0E9] cursor-pointer">
              <input
                type="checkbox"
                checked={form.emailNotifications}
                onChange={(e) => setForm({ ...form, emailNotifications: e.target.checked })}
                className="mt-1 accent-[#087E77]"
              />
              <div>
                <span className="block text-sm font-medium text-[#14243B]">
                  Email Alert Summaries
                </span>
                <span className="block text-xs text-[#52657D]">
                  Flag critical incidents for future Spring Boot mail relay dispatch.
                </span>
              </div>
            </label>

            <div className="p-3.5 rounded-lg bg-[#EEF4F8] border border-[#D4E0E9]">
              <label htmlFor="set-retention" className="block text-xs font-medium text-[#52657D] mb-1">
                Telemetry Data Retention (Days)
              </label>
              <select
                id="set-retention"
                value={form.dataRetentionDays}
                onChange={(e) => setForm({ ...form, dataRetentionDays: Number(e.target.value) })}
                className="w-full px-3 py-1.5 rounded-md bg-[#F4F8FC] border border-[#D4E0E9] text-sm font-mono text-[#14243B]"
              >
                <option value={7}>7 Days</option>
                <option value={30}>30 Days</option>
                <option value={90}>90 Days</option>
                <option value={180}>180 Days</option>
              </select>
            </div>
          </div>
        </div>

        {error && (
          <p
            role="alert"
            className="p-3.5 rounded-lg bg-[#C43242]/10 border border-[#C43242]/40 text-xs text-[#C43242]"
          >
            {error}
          </p>
        )}

        {savedMsg && (
          <p className="p-3.5 rounded-lg bg-[#15803D]/10 border border-[#15803D]/40 text-xs text-[#15803D] flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{savedMsg}</span>
          </p>
        )}

        <div className="flex flex-wrap items-center justify-between gap-4">
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-[#D4E0E9] bg-[#EEF4F8] text-xs font-medium text-[#52657D] hover:text-[#14243B] cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset to Defaults</span>
          </button>

          <button
            type="submit"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#087E77] text-white text-sm font-semibold hover:bg-[#076B65] cursor-pointer"
          >
            <Save className="w-4 h-4" />
            <span>Save Settings</span>
          </button>
        </div>
      </form>
    </div>
  );
};
