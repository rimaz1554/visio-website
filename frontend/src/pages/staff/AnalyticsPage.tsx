import React, { useMemo, useState } from 'react';
import { AlertTriangle, Calendar, Clock } from 'lucide-react';
import { useVisio } from '../../context/VisioContext';
import { DAILY_COMPARISON_SERIES } from '../../data/mockData';
import { formatDateTimeShort } from '../../utils/occupancy';
import { DailyComparisonChart, IncidentSeverityChart } from '../../components/charts/AnalyticsCharts';
import { HourlyOccupancyChart } from '../../components/charts/HourlyOccupancyChart';
import { OccupancyTrendChart } from '../../components/charts/OccupancyTrendChart';
import { EmptyState } from '../../components/common/EmptyState';
import { SimulatedBanner } from '../../components/common/SimulatedBanner';
import { StatusBadge } from '../../components/common/StatusBadge';
import { UnavailableState } from '../../components/common/UnavailableState';

type DateRangeOption = '24h' | '7d' | '30d' | 'no-data';

export const AnalyticsPage: React.FC = () => {
  const { cameras, zones, incidents, publicBranches, trendSeries, settings } = useVisio();

  const [dateRange, setDateRange] = useState<DateRangeOption>('7d');
  const [cameraId, setCameraId] = useState<string>('all');
  const [zoneId, setZoneId] = useState<string>('all');

  const availableZones = useMemo(() => {
    if (cameraId === 'all') return zones;
    return zones.filter((z) => z.cameraId === cameraId);
  }, [zones, cameraId]);

  const selectedCamera = cameras.find((c) => c.id === cameraId);
  const selectedZone = zones.find((z) => z.id === zoneId);

  const isMissingData =
    dateRange === 'no-data' || (selectedCamera && selectedCamera.status === 'Offline');

  const hourlyData = useMemo(() => {
    const branch =
      publicBranches.find((b) => b.id === (selectedCamera?.branchId || 'br-colombo-bank')) ||
      publicBranches[0];
    const base = branch?.hourlyPattern || [];
    const rangeOffset = dateRange === '30d' ? 4 : dateRange === '24h' ? -2 : 0;
    return base.map((p) => ({
      ...p,
      occupancy: Math.max(5, Math.min(98, p.occupancy + rangeOffset)),
    }));
  }, [publicBranches, selectedCamera, dateRange]);

  const filteredIncidents = useMemo(() => {
    return incidents.filter((inc) => {
      if (cameraId !== 'all' && inc.cameraId !== cameraId) return false;
      if (zoneId !== 'all' && inc.zoneId !== zoneId) return false;
      return true;
    });
  }, [incidents, cameraId, zoneId]);

  const avgOccupancy = useMemo(() => {
    if (hourlyData.length === 0) return 0;
    const sum = hourlyData.reduce((acc, p) => acc + p.occupancy, 0);
    return Math.round((sum / hourlyData.length) * 10) / 10;
  }, [hourlyData]);

  const peakPoint = useMemo(() => {
    if (hourlyData.length === 0) return { hour: 'N/A', occupancy: 0 };
    return hourlyData.reduce(
      (best, cur) => (cur.occupancy > best.occupancy ? cur : best),
      hourlyData[0]
    );
  }, [hourlyData]);

  const severityBreakdown = useMemo(() => {
    const warn = filteredIncidents.filter((i) => i.severity === 'Warning').length;
    const crit = filteredIncidents.filter((i) => i.severity === 'Critical').length;
    return [
      { severity: 'Warning', count: warn, color: '#A15C05' },
      { severity: 'Critical', count: crit, color: '#C43242' },
    ];
  }, [filteredIncidents]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#14243B]">Historical Analytics</h1>
        <p className="text-sm text-[#52657D] mt-0.5">
          Occupancy patterns, peak crowd windows, daily comparisons, and incident history
        </p>
      </div>

      <SimulatedBanner message="Analytics charts reflect simulated historical occupancy records and update dynamically with live simulation changes." />

      {/* Filter Bar */}
      <div className="p-4 rounded-xl bg-[#FFFFFF] border border-[#D4E0E9] grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label htmlFor="an-range" className="block text-xs font-medium text-[#52657D] mb-1">
            Date Range
          </label>
          <div className="relative">
            <Calendar className="w-4 h-4 text-[#52657D] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <select
              id="an-range"
              value={dateRange}
              onChange={(e) => setDateRange(e.target.value as DateRangeOption)}
              className="w-full pl-9 pr-3 py-2 rounded-lg bg-[#F4F8FC] border border-[#D4E0E9] text-sm text-[#14243B]"
            >
              <option value="24h">Last 24 Hours</option>
              <option value="7d">Last 7 Days</option>
              <option value="30d">Last 30 Days</option>
              <option value="no-data">Archived Empty Period (No Data Test)</option>
            </select>
          </div>
        </div>

        <div>
          <label htmlFor="an-cam" className="block text-xs font-medium text-[#52657D] mb-1">
            Camera
          </label>
          <select
            id="an-cam"
            value={cameraId}
            onChange={(e) => {
              setCameraId(e.target.value);
              setZoneId('all');
            }}
            className="w-full px-3 py-2 rounded-lg bg-[#F4F8FC] border border-[#D4E0E9] text-sm text-[#14243B]"
          >
            <option value="all">All Cameras</option>
            {cameras.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name} ({c.status})
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="an-zone" className="block text-xs font-medium text-[#52657D] mb-1">
            Monitoring Zone
          </label>
          <select
            id="an-zone"
            value={zoneId}
            onChange={(e) => setZoneId(e.target.value)}
            className="w-full px-3 py-2 rounded-lg bg-[#F4F8FC] border border-[#D4E0E9] text-sm text-[#14243B]"
          >
            <option value="all">All Zones</option>
            {availableZones.map((z) => (
              <option key={z.id} value={z.id}>
                {z.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {isMissingData ? (
        <UnavailableState
          title="Missing or Offline Telemetry for Selected Filter"
          description={
            dateRange === 'no-data'
              ? 'No historical occupancy records exist for the selected archived period.'
              : `${selectedCamera?.name} is currently Offline, so continuous interval telemetry is unavailable.`
          }
          actionLabel="Reset to Last 7 Days (All Cameras)"
          onAction={() => {
            setDateRange('7d');
            setCameraId('all');
            setZoneId('all');
          }}
        />
      ) : (
        <>
          {/* KPI Strip */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-4 rounded-xl bg-[#FFFFFF] border border-[#D4E0E9]">
              <p className="text-xs text-[#52657D]">Average Occupancy</p>
              <p className="text-2xl font-bold font-mono tabular-nums text-[#14243B] mt-1">
                {avgOccupancy}%
              </p>
              <p className="text-[11px] text-[#52657D] mt-1">Selected interval</p>
            </div>

            <div className="p-4 rounded-xl bg-[#FFFFFF] border border-[#D4E0E9]">
              <p className="text-xs text-[#52657D]">Peak Occupancy</p>
              <p className="text-2xl font-bold font-mono tabular-nums text-[#A15C05] mt-1">
                {peakPoint.occupancy}%
              </p>
              <p className="text-[11px] text-[#52657D] mt-1">Recorded at {peakPoint.hour}</p>
            </div>

            <div className="p-4 rounded-xl bg-[#FFFFFF] border border-[#D4E0E9]">
              <p className="text-xs text-[#52657D]">Total Incidents</p>
              <p className="text-2xl font-bold font-mono tabular-nums text-[#14243B] mt-1">
                {filteredIncidents.length}
              </p>
              <p className="text-[11px] text-[#52657D] mt-1">Matching filter</p>
            </div>

            <div className="p-4 rounded-xl bg-[#FFFFFF] border border-[#D4E0E9]">
              <p className="text-xs text-[#52657D]">Peak Crowd Period</p>
              <p className="text-lg font-bold font-mono tabular-nums text-[#087E77] mt-1.5 flex items-center gap-1.5">
                <Clock className="w-4 h-4 shrink-0" />
                <span>{peakPoint.hour} – 12:00</span>
              </p>
              <p className="text-[11px] text-[#52657D] mt-1">Highest recurring density</p>
            </div>
          </div>

          {/* Line + Hourly Charts */}
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
            <div className="p-5 rounded-xl bg-[#FFFFFF] border border-[#D4E0E9] space-y-3">
              <h2 className="text-base font-semibold text-[#14243B]">
                Occupancy Line Trend ({selectedZone?.name || 'Active Zone'})
              </h2>
              <OccupancyTrendChart
                data={trendSeries}
                warningThreshold={selectedZone?.warningThreshold ?? settings.warningThreshold}
                criticalThreshold={selectedZone?.criticalThreshold ?? settings.criticalThreshold}
                height={260}
              />
            </div>

            <div className="p-5 rounded-xl bg-[#FFFFFF] border border-[#D4E0E9] space-y-3">
              <h2 className="text-base font-semibold text-[#14243B]">Hourly Occupancy Bar Chart</h2>
              {hourlyData.length === 0 ? (
                <EmptyState
                  title="No hourly breakdown available"
                  description="The selected branch has insufficient multi-day samples for hourly aggregation."
                />
              ) : (
                <HourlyOccupancyChart data={hourlyData} height={260} />
              )}
            </div>
          </div>

          {/* Daily Comparison + Incident Severity */}
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
            <div className="xl:col-span-8 p-5 rounded-xl bg-[#FFFFFF] border border-[#D4E0E9] space-y-3">
              <h2 className="text-base font-semibold text-[#14243B]">Daily Occupancy Comparison</h2>
              <DailyComparisonChart data={DAILY_COMPARISON_SERIES} height={250} />
            </div>

            <div className="xl:col-span-4 p-5 rounded-xl bg-[#FFFFFF] border border-[#D4E0E9] space-y-3">
              <h2 className="text-base font-semibold text-[#14243B]">
                Incident Severity Breakdown
              </h2>
              <IncidentSeverityChart data={severityBreakdown} height={220} />
              <div className="flex items-center gap-2 text-xs text-[#52657D] pt-1">
                <AlertTriangle className="w-3.5 h-3.5 text-[#A15C05]" />
                <span>Missing telemetry intervals are excluded from averages.</span>
              </div>
            </div>
          </div>

          {/* Historical Incident Table */}
          <div className="p-5 rounded-xl bg-[#FFFFFF] border border-[#D4E0E9] space-y-4">
            <h2 className="text-base font-semibold text-[#14243B]">Historical Incident Log</h2>

            {filteredIncidents.length === 0 ? (
              <EmptyState
                title="No incidents recorded for this selection"
                description="No overcrowding incidents matched the selected camera or monitoring zone."
              />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-[#D4E0E9] text-[#52657D]">
                      <th className="py-2.5 pr-4 font-medium">ID</th>
                      <th className="py-2.5 pr-4 font-medium">Title</th>
                      <th className="py-2.5 pr-4 font-medium">Camera &amp; Zone</th>
                      <th className="py-2.5 pr-4 font-medium">Severity</th>
                      <th className="py-2.5 pr-4 font-medium">Status</th>
                      <th className="py-2.5 pr-4 font-medium text-right">Peak %</th>
                      <th className="py-2.5 font-medium text-right">Created</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#D4E0E9]">
                    {filteredIncidents.map((inc) => (
                      <tr key={inc.id} className="hover:bg-[#EEF4F8]/70">
                        <td className="py-3 pr-4 font-mono font-semibold text-[#087E77] whitespace-nowrap">
                          {inc.id}
                        </td>
                        <td className="py-3 pr-4 text-[#14243B] font-medium">{inc.title}</td>
                        <td className="py-3 pr-4 text-[#52657D]">
                          {inc.cameraName} · {inc.zoneName}
                        </td>
                        <td className="py-3 pr-4">
                          <StatusBadge status={inc.severity} />
                        </td>
                        <td className="py-3 pr-4 text-[#14243B]">{inc.status}</td>
                        <td className="py-3 pr-4 font-mono tabular-nums text-right text-[#14243B]">
                          {inc.occupancyAtTrigger}%
                        </td>
                        <td className="py-3 font-mono tabular-nums text-right text-[#52657D] whitespace-nowrap">
                          {formatDateTimeShort(inc.createdAt)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
};
