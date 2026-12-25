import React, { useMemo, useState } from 'react';
import { CheckCircle2, ClipboardCheck, PlusCircle, Search } from 'lucide-react';
import { useVisio } from '../../context/VisioContext';
import { IncidentStatus } from '../../types';
import { formatDateTimeShort, formatRelativeTimestamp } from '../../utils/occupancy';
import { EmptyState } from '../../components/common/EmptyState';
import { StatusBadge } from '../../components/common/StatusBadge';

export const IncidentsPage: React.FC = () => {
  const {
    incidents,
    acknowledgeIncident,
    recordIncidentAction,
    resolveIncident,
  } = useVisio();

  const [statusFilter, setStatusFilter] = useState<'All' | IncidentStatus>('All');
  const [query, setQuery] = useState('');
  const [selectedId, setSelectedId] = useState<string>(incidents[0]?.id || '');
  const [actionNote, setActionNote] = useState('');
  const [resolutionNotes, setResolutionNotes] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return incidents.filter((inc) => {
      const matchesStatus = statusFilter === 'All' || inc.status === statusFilter;
      const matchesQuery =
        !q ||
        inc.id.toLowerCase().includes(q) ||
        inc.title.toLowerCase().includes(q) ||
        inc.zoneName.toLowerCase().includes(q) ||
        inc.cameraName.toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [incidents, statusFilter, query]);

  const selectedIncident = useMemo(
    () => incidents.find((i) => i.id === selectedId) || filtered[0],
    [incidents, selectedId, filtered]
  );

  const handleRecordAction = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedIncident || !actionNote.trim()) return;
    if(await recordIncidentAction(selectedIncident.id, actionNote)) setActionNote("");
  };

  const handleResolve = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedIncident) return;
    if(await resolveIncident(selectedIncident.id, resolutionNotes)) setResolutionNotes("");
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#14243B]">Incident Management</h1>
        <p className="text-sm text-[#52657D] mt-0.5">
          Track overcrowding incidents through Open → Acknowledged → Resolved workflow
        </p>
      </div>

      {/* Filters */}
      <div className="p-4 rounded-xl bg-[#FFFFFF] border border-[#D4E0E9] flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-[#52657D] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search incidents by ID, title, camera, or zone..."
            aria-label="Search incidents"
            className="w-full pl-9 pr-3 py-2 rounded-lg bg-[#F4F8FC] border border-[#D4E0E9] text-sm text-[#14243B] focus:outline-none focus:border-[#087E77]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {(['All', 'Open', 'Acknowledged', 'Resolved'] as const).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                statusFilter === st
                  ? 'bg-[#087E77] text-white'
                  : 'bg-[#EEF4F8] text-[#52657D] border border-[#D4E0E9] hover:text-[#14243B]'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title="No matching incidents"
          description="Try selecting a different incident status filter or clearing your search query."
        />
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
          {/* Incident List */}
          <div className="xl:col-span-5 space-y-3">
            {filtered.map((inc) => {
              const active = selectedIncident?.id === inc.id;
              return (
                <button
                  key={inc.id}
                  type="button"
                  onClick={() => setSelectedId(inc.id)}
                  className={`w-full text-left p-4 rounded-xl border transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#FFFFFF] border-[#087E77]'
                      : 'bg-[#FFFFFF] border-[#D4E0E9] hover:border-[#087E77]/50'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <span className="font-mono text-xs font-bold text-[#087E77]">{inc.id}</span>
                    <StatusBadge status={inc.severity} />
                  </div>
                  <h2 className="text-sm font-semibold text-[#14243B] leading-snug">{inc.title}</h2>
                  <p className="text-xs text-[#52657D] mt-1 truncate">
                    {inc.zoneName} · {inc.cameraName}
                  </p>
                  <div className="flex items-center justify-between text-[11px] text-[#52657D] mt-3 pt-2 border-t border-[#D4E0E9]">
                    <span
                      className={`font-semibold ${
                        inc.status === 'Resolved'
                          ? 'text-[#15803D]'
                          : inc.status === 'Acknowledged'
                            ? 'text-[#A15C05]'
                            : 'text-[#C43242]'
                      }`}
                    >
                      {inc.status}
                    </span>
                    <span className="font-mono">{formatRelativeTimestamp(inc.createdAt)}</span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Incident Detail & Timeline */}
          <div className="xl:col-span-7">
            {selectedIncident && (
              <div className="p-6 rounded-xl bg-[#FFFFFF] border border-[#D4E0E9] space-y-6">
                <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-[#D4E0E9]">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-xs">
                      <span className="font-mono font-bold text-[#087E77]">
                        {selectedIncident.id}
                      </span>
                      <span className="text-[#52657D]">·</span>
                      <span className="text-[#52657D]">{selectedIncident.status}</span>
                    </div>
                    <h2 className="text-lg font-bold text-[#14243B]">{selectedIncident.title}</h2>
                    <p className="text-xs text-[#52657D]">
                      {selectedIncident.cameraName} · {selectedIncident.zoneName}
                    </p>
                  </div>
                  <StatusBadge status={selectedIncident.severity} />
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-xs">
                  <div className="p-3 rounded-lg bg-[#EEF4F8] border border-[#D4E0E9]">
                    <p className="text-[#52657D]">Peak Trigger Occupancy</p>
                    <p className="text-base font-bold font-mono tabular-nums text-[#14243B] mt-0.5">
                      {selectedIncident.occupancyAtTrigger}%
                    </p>
                  </div>
                  <div className="p-3 rounded-lg bg-[#EEF4F8] border border-[#D4E0E9]">
                    <p className="text-[#52657D]">Assigned Staff</p>
                    <p className="text-sm font-semibold text-[#14243B] mt-1">
                      {selectedIncident.assignedStaff}
                    </p>
                  </div>
                  <div className="p-3 rounded-lg bg-[#EEF4F8] border border-[#D4E0E9] col-span-2 sm:col-span-1">
                    <p className="text-[#52657D]">Created</p>
                    <p className="text-xs font-mono text-[#14243B] mt-1">
                      {formatDateTimeShort(selectedIncident.createdAt)}
                    </p>
                  </div>
                </div>

                {/* Workflow Action Controls */}
                {selectedIncident.status !== 'Resolved' ? (
                  <div className="space-y-4 p-4 rounded-lg bg-[#EEF4F8] border border-[#D4E0E9]">
                    {selectedIncident.status === 'Open' && (
                      <div className="flex items-center justify-between gap-3 pb-3 border-b border-[#D4E0E9]">
                        <span className="text-xs text-[#52657D]">
                          Step 1: Acknowledge this incident to assign ownership.
                        </span>
                        <button
                          type="button"
                          onClick={() => acknowledgeIncident(selectedIncident.id)}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#A15C05] text-white text-xs font-semibold cursor-pointer shrink-0"
                        >
                          <ClipboardCheck className="w-3.5 h-3.5" />
                          <span>Acknowledge Incident</span>
                        </button>
                      </div>
                    )}

                    {/* Record Staff Action */}
                    <form onSubmit={handleRecordAction} className="space-y-2">
                      <label
                        htmlFor="staff-action-note"
                        className="block text-xs font-medium text-[#14243B]"
                      >
                        Record Staff Action
                      </label>
                      <div className="flex flex-col sm:flex-row gap-2">
                        <input
                          id="staff-action-note"
                          type="text"
                          value={actionNote}
                          onChange={(e) => setActionNote(e.target.value)}
                          placeholder="e.g., Opened Teller Counter 4 and dispatched floor usher"
                          className="flex-1 px-3 py-2 rounded-lg bg-[#F4F8FC] border border-[#D4E0E9] text-xs text-[#14243B] focus:outline-none focus:border-[#087E77]"
                        />
                        <button
                          type="submit"
                          disabled={!actionNote.trim()}
                          className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#D4E0E9] bg-[#FFFFFF] text-xs font-semibold text-[#087E77] hover:border-[#087E77] disabled:opacity-40 cursor-pointer"
                        >
                          <PlusCircle className="w-3.5 h-3.5" />
                          <span>Log Action</span>
                        </button>
                      </div>
                    </form>

                    {/* Resolve Incident */}
                    <form
                      onSubmit={handleResolve}
                      className="space-y-2 pt-3 border-t border-[#D4E0E9]"
                    >
                      <label
                        htmlFor="resolve-notes"
                        className="block text-xs font-medium text-[#14243B]"
                      >
                        Resolution Notes
                      </label>
                      <div className="flex flex-col sm:flex-row gap-2">
                        <input
                          id="resolve-notes"
                          type="text"
                          value={resolutionNotes}
                          onChange={(e) => setResolutionNotes(e.target.value)}
                          placeholder="e.g., Queue cleared and occupancy returned below 60%"
                          className="flex-1 px-3 py-2 rounded-lg bg-[#F4F8FC] border border-[#D4E0E9] text-xs text-[#14243B] focus:outline-none focus:border-[#087E77]"
                        />
                        <button
                          type="submit"
                          className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-[#15803D] text-white text-xs font-semibold hover:opacity-95 cursor-pointer"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Resolve Incident</span>
                        </button>
                      </div>
                    </form>
                  </div>
                ) : (
                  <div className="p-4 rounded-lg bg-[#15803D]/10 border border-[#15803D]/30 space-y-1">
                    <p className="text-xs font-semibold text-[#15803D]">Incident Resolved</p>
                    <p className="text-xs text-[#14243B]">
                      {selectedIncident.resolutionNotes || 'Resolved by branch staff.'}
                    </p>
                  </div>
                )}

                {/* Activity Timeline */}
                <div className="space-y-3">
                  <h3 className="text-sm font-semibold text-[#14243B]">
                    Incident Activity Timeline
                  </h3>
                  <div className="space-y-3">
                    {selectedIncident.timeline.map((entry) => (
                      <div
                        key={entry.id}
                        className="p-3 rounded-lg bg-[#EEF4F8] border border-[#D4E0E9] space-y-1"
                      >
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <span className="font-semibold text-[#087E77]">{entry.action}</span>
                          <span className="font-mono text-[11px] text-[#52657D]">
                            {formatDateTimeShort(entry.timestamp)}
                          </span>
                        </div>
                        <p className="text-xs text-[#14243B]">{entry.note}</p>
                        <p className="text-[11px] text-[#52657D]">Actor: {entry.actor}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
