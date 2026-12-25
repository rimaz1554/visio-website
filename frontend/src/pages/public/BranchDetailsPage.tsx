import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, CalendarCheck, Clock, MapPin, Phone, ArrowRight, Landmark, Hospital, Building2 } from 'lucide-react';
import { useVisio } from '../../context/VisioContext';
import {
  calculateOccupancyPercentage,
  derivePublicCrowdStatus,
  formatDateTimeShort,
  formatRelativeTimestamp,
} from '../../utils/occupancy';
import { HourlyOccupancyChart } from '../../components/charts/HourlyOccupancyChart';
import { EmptyState } from '../../components/common/EmptyState';
import { SimulatedBanner } from '../../components/common/SimulatedBanner';
import { StatusBadge } from '../../components/common/StatusBadge';
import { UnavailableState } from '../../components/common/UnavailableState';

export const BranchDetailsPage: React.FC = () => {
  const { branchId } = useParams<{ branchId: string }>();
  const { publicBranches } = useVisio();

  const branch = publicBranches.find((b) => b.id === branchId);

  if (!branch) {
    return (
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <EmptyState
          title="Branch not found"
          description="The requested branch identifier does not exist in the simulated public directory."
          actionLabel="Return to Find a Branch"
          onAction={() => {
            window.history.back();
          }}
        />
      </div>
    );
  }

  const occupancyPct = branch.isDataAvailable
    ? calculateOccupancyPercentage(branch.stabilisedPeopleCount, branch.maxCapacity)
    : 0;
  const status = derivePublicCrowdStatus(occupancyPct, branch.isDataAvailable);

  const progressVariant =
    status === 'Unavailable'
      ? 'visio-progress--unavailable'
      : status === 'Very Busy'
        ? 'visio-progress--critical'
        : status === 'Busy'
          ? 'visio-progress--warning'
          : 'visio-progress--normal';

  return (
    <div className="ex-branch-details max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      <Link
        to="/branches"
        className="inline-flex items-center gap-2 text-sm text-[#52657D] hover:text-[#087E77] transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to all branches</span>
      </Link>

      <SimulatedBanner message="Public branch view displays aggregate occupancy estimates only. Private CCTV footage and internal staff incidents are strictly hidden from public pages." />

      {/* Header Summary */}
      <div className="p-6 rounded-xl bg-[#FFFFFF] border border-[#D4E0E9] space-y-5">
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
          <div className="space-y-1.5"><span className="ex-branch-icon">{branch.institutionType==="Bank"?<Landmark size={25}/>:branch.institutionType==="Hospital"?<Hospital size={25}/>:<Building2 size={25}/>}</span>
            <p className="text-xs text-[#52657D]">
              <span>{branch.institutionType}</span>
              <span aria-hidden="true"> · </span>
              <span>{branch.city}</span>
            </p>
            <h1 className="text-2xl sm:text-3xl font-bold text-[#14243B]">{branch.name}</h1>
            <p className="text-sm text-[#52657D] max-w-2xl">{branch.description}</p>
          </div>
          <div className="flex items-center gap-3 self-start">
            <StatusBadge status={status} />
            <Link className="ex-branch-cta" to={`/smart-visits?branch=${branch.id}`}><CalendarCheck size={17}/> Plan a visit <ArrowRight size={15}/></Link>
          </div>
        </div>

        {/* Live Occupancy Meter or Unavailable State */}
        {branch.isDataAvailable ? (
          <div className="p-4 sm:p-5 rounded-lg bg-[#EEF4F8] border border-[#D4E0E9] space-y-3">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <div>
                <p className="text-xs font-medium text-[#52657D]">
                  Sample estimated occupancy
                </p>
                <p className="text-3xl font-bold font-mono tabular-nums text-[#14243B] mt-0.5">
                  {occupancyPct}%
                </p>
              </div>
              <div className="text-right text-xs text-[#52657D] font-mono">
                <p>Sample timestamp: {formatRelativeTimestamp(branch.lastUpdated)}</p>
                <p className="mt-0.5">{formatDateTimeShort(branch.lastUpdated)}</p>
              </div>
            </div>

            <progress
              value={Math.min(100, occupancyPct)}
              max={100}
              aria-label={`Branch occupancy ${occupancyPct}%`}
              className={`visio-progress visio-progress-lg ${progressVariant}`}
            />

            <div className="flex items-center justify-between text-[11px] text-[#52657D]">
              <span>Normal (&lt; 70%)</span>
              <span>Busy (70% – 89%)</span>
              <span>Very Busy (≥ 90%)</span>
            </div>
          </div>
        ) : (
          <UnavailableState
            title="Current Occupancy Data Unavailable"
            description={
              branch.unavailableReason ||
              'Sample occupancy data for this branch is unavailable. Check historical patterns below to plan your visit.'
            }
          />
        )}
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Historical Crowd Patterns */}
        <div className="lg:col-span-8 p-6 rounded-xl bg-[#FFFFFF] border border-[#D4E0E9] space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-semibold text-[#14243B]">
                Historical Hourly Crowd Pattern
              </h2>
              <p className="text-xs text-[#52657D] mt-0.5">
                Typical hourly occupancy percentage based on simulated historical samples.
              </p>
            </div>
            <Link
              to={`/smart-visits?branch=${branch.id}`}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#087E77] hover:underline"
            >
              <CalendarCheck className="w-4 h-4" />
              <span>Plan visit for this branch</span>
            </Link>
          </div>

          {!branch.hasSufficientHistory || branch.hourlyPattern.length === 0 ? (
            <EmptyState
              title="Insufficient Historical Data"
              description="This demonstration branch was recently onboarded and does not yet have enough multi-day historical intervals to display hourly occupancy patterns."
            />
          ) : (
            <HourlyOccupancyChart data={branch.hourlyPattern} height={300} />
          )}
        </div>

        {/* Right Sidebar: Quiet Periods + Branch Info */}
        <div className="lg:col-span-4 space-y-6">
          <div className="p-6 rounded-xl bg-[#FFFFFF] border border-[#D4E0E9] space-y-4">
            <h2 className="text-lg font-semibold text-[#14243B]">
              Typical Less-Busy Visiting Periods
            </h2>

            {!branch.hasSufficientHistory || branch.quietPeriods.length === 0 ? (
              <p className="text-sm text-[#52657D] leading-relaxed">
                Insufficient historical data to recommend quieter time windows for this branch.
              </p>
            ) : (
              <div className="space-y-3">
                {branch.quietPeriods.map((qp, idx) => (
                  <div
                    key={idx}
                    className="p-3.5 rounded-lg bg-[#EEF4F8] border border-[#D4E0E9] space-y-1"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-[#087E77]">{qp.label}</span>
                      <span className="text-xs font-mono tabular-nums text-[#15803D]">
                        ~{qp.expectedOccupancy}% avg
                      </span>
                    </div>
                    <p className="text-sm font-semibold font-mono text-[#14243B]">
                      {qp.timeWindow}
                    </p>
                    <p className="text-xs text-[#52657D] leading-relaxed">{qp.note}</p>
                  </div>
                ))}
                <p className="text-[11px] text-[#52657D]">
                  Estimates are based on typical patterns and are not guaranteed waiting times.
                </p>
              </div>
            )}
          </div>

          <div className="p-6 rounded-xl bg-[#FFFFFF] border border-[#D4E0E9] space-y-3">
            <h2 className="text-lg font-semibold text-[#14243B]">Branch Information</h2>
            <div className="space-y-3 text-sm text-[#52657D]">
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#087E77] shrink-0 mt-0.5" />
                <span>{branch.address}</span>
              </div>
              <div className="flex items-start gap-2.5">
                <Clock className="w-4 h-4 text-[#087E77] shrink-0 mt-0.5" />
                <span>{branch.openingHours}</span>
              </div>
              <div className="flex items-start gap-2.5">
                <Phone className="w-4 h-4 text-[#087E77] shrink-0 mt-0.5" />
                <span className="font-mono text-xs">{branch.phone}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
