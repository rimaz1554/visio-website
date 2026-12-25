import React, { useMemo, useState } from 'react';
import { Check, Search } from 'lucide-react';
import { useVisio } from '../../context/VisioContext';
import { AlertSeverity } from '../../types';
import { formatDateTimeShort, formatRelativeTimestamp } from '../../utils/occupancy';
import { EmptyState } from '../../components/common/EmptyState';
import { SimulatedBanner } from '../../components/common/SimulatedBanner';
import { StatusBadge } from '../../components/common/StatusBadge';

export const AlertsPage: React.FC = () => {
  const { alerts, acknowledgeAlert, settings } = useVisio();

  const [tab, setTab] = useState<'active' | 'history'>('active');
  const [severityFilter, setSeverityFilter] = useState<'All' | AlertSeverity>('All');
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return alerts.filter((a) => {
      const matchesTab = tab === 'active' ? !a.acknowledged : a.acknowledged;
      const matchesSeverity = severityFilter === 'All' || a.severity === severityFilter;
      const matchesQuery =
        !q ||
        a.cameraName.toLowerCase().includes(q) ||
        a.zoneName.toLowerCase().includes(q) ||
        a.reason.toLowerCase().includes(q);
      return matchesTab && matchesSeverity && matchesQuery;
    });
  }, [alerts, tab, severityFilter, query]);

  const activeCount = alerts.filter((a) => !a.acknowledged).length;
  const historyCount = alerts.filter((a) => a.acknowledged).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#14243B]">Overcrowding Alerts</h1>
          <p className="text-sm text-[#52657D] mt-0.5">
            Sustained threshold alerts (Warning {settings.warningThreshold}%, Critical{' '}
            {settings.criticalThreshold}%) with duplicate suppression
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 rounded-lg bg-[#EEF4F8] border border-[#D4E0E9] self-start">
          <button
            type="button"
            onClick={() => setTab('active')}
            className={`px-3.5 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
              tab === 'active' ? 'bg-[#087E77] text-white' : 'text-[#52657D] hover:text-[#14243B]'
            }`}
          >
            Active ({activeCount})
          </button>
          <button
            type="button"
            onClick={() => setTab('history')}
            className={`px-3.5 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
              tab === 'history'
                ? 'bg-[#087E77] text-white'
                : 'text-[#52657D] hover:text-[#14243B]'
            }`}
          >
            Acknowledged ({historyCount})
          </button>
        </div>
      </div>

      <SimulatedBanner message="Simulated sustained threshold logic prevents duplicate active alerts for the same zone and severity. New overcrowding alerts are suppressed whenever a camera is offline." />

      {/* Search & Severity Filter */}
      <div className="p-4 rounded-xl bg-[#FFFFFF] border border-[#D4E0E9] flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-[#52657D] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by camera, zone, or reason..."
            aria-label="Search alerts"
            className="w-full pl-9 pr-3 py-2 rounded-lg bg-[#F4F8FC] border border-[#D4E0E9] text-sm text-[#14243B] focus:outline-none focus:border-[#087E77]"
          />
        </div>

        <div className="flex items-center gap-2">
          <label htmlFor="alert-sev-filter" className="text-xs text-[#52657D]">
            Severity:
          </label>
          <select
            id="alert-sev-filter"
            value={severityFilter}
            onChange={(e) => setSeverityFilter(e.target.value as 'All' | AlertSeverity)}
            className="px-3 py-2 rounded-lg bg-[#F4F8FC] border border-[#D4E0E9] text-sm text-[#14243B]"
          >
            <option value="All">All Severities</option>
            <option value="Critical">Critical</option>
            <option value="Warning">Warning</option>
            <option value="Early Warning">Early Warning</option>
          </select>
        </div>
      </div>

      {/* Alert List */}
      {filtered.length === 0 ? (
        <EmptyState
          title={tab === 'active' ? 'No active alerts' : 'No acknowledged alerts found'}
          description={
            tab === 'active'
              ? 'All current zones are operating within thresholds or previous alerts have been acknowledged.'
              : 'Adjust your search or severity filter to view historical alerts.'
          }
        />
      ) : (
        <div className="space-y-3">
          {filtered.map((alert) => (
            <div
              key={alert.id}
              className="p-5 rounded-xl bg-[#FFFFFF] border border-[#D4E0E9] flex flex-col lg:flex-row lg:items-center justify-between gap-4"
            >
              <div className="space-y-2 min-w-0">
                <div className="flex flex-wrap items-center gap-2.5">
                  <StatusBadge status={alert.severity} />
                  <h2 className="text-sm font-semibold text-[#14243B]">{alert.zoneName}</h2>
                  <span className="text-xs text-[#52657D]">· {alert.cameraName}</span>
                </div>

                <p className="text-sm text-[#52657D] leading-relaxed">{alert.reason}</p>

                <div className="flex flex-wrap items-center gap-4 text-xs font-mono tabular-nums text-[#52657D]">
                  <span>
                    Occupancy: <strong className="text-[#14243B]">{alert.currentOccupancy}%</strong>
                  </span>
                  <span>
                    Threshold: <strong className="text-[#14243B]">{alert.threshold}%</strong>
                  </span>
                  <span>
                    Persistence:{' '}
                    <strong className="text-[#14243B]">{alert.persistenceSeconds}s</strong>
                  </span>
                  <span>
                    Triggered: {formatRelativeTimestamp(alert.timestamp)} (
                    {formatDateTimeShort(alert.timestamp)})
                  </span>
                </div>

                {alert.acknowledged && alert.acknowledgedBy && (
                  <p className="text-xs text-[#15803D]">
                    Acknowledged by {alert.acknowledgedBy} ·{' '}
                    {alert.acknowledgedAt ? formatDateTimeShort(alert.acknowledgedAt) : ''}
                  </p>
                )}
              </div>

              {!alert.acknowledged && (
                <button
                  type="button"
                  onClick={() => acknowledgeAlert(alert.id)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#087E77] text-white text-xs font-semibold hover:bg-[#076B65] transition-colors shrink-0 self-start lg:self-center cursor-pointer"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>Acknowledge</span>
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
