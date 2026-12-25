import React, { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight, Clock, MapPin, Search, Landmark, Hospital, Building2 } from 'lucide-react';
import { useVisio } from '../../context/VisioContext';
import { InstitutionType, PublicCrowdStatus } from '../../types';
import {
  calculateOccupancyPercentage,
  derivePublicCrowdStatus,
  formatRelativeTimestamp,
} from '../../utils/occupancy';
import { EmptyState } from '../../components/common/EmptyState';
import { SimulatedBanner } from '../../components/common/SimulatedBanner';
import { StatusBadge } from '../../components/common/StatusBadge';

export const FindBranchPage: React.FC = () => {
  const { publicBranches } = useVisio();
  const [params,setParams]=useSearchParams();
  const query=params.get('q')||'';
  const setQuery=(value:string)=>setParams(prev=>{const next=new URLSearchParams(prev);if(value)next.set('q',value);else next.delete('q');return next;},{replace:true});
  const [sort,setSort]=useState('quiet');
  const [institutionFilter, setInstitutionFilter] = useState<'All' | InstitutionType>('All');
  const [statusFilter, setStatusFilter] = useState<'All' | PublicCrowdStatus>('All');

  const enrichedBranches = useMemo(() => {
    return publicBranches.map((branch) => {
      const occupancyPct = branch.isDataAvailable
        ? calculateOccupancyPercentage(branch.stabilisedPeopleCount, branch.maxCapacity)
        : 0;
      const status = derivePublicCrowdStatus(occupancyPct, branch.isDataAvailable);
      return { ...branch, occupancyPct, status };
    });
  }, [publicBranches]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const results=enrichedBranches.filter((b) => {
      const matchesQuery =
        !q ||
        b.name.toLowerCase().includes(q) ||
        b.city.toLowerCase().includes(q) ||
        b.address.toLowerCase().includes(q);
      const matchesInstitution =
        institutionFilter === 'All' || b.institutionType === institutionFilter;
      const matchesStatus = statusFilter === 'All' || b.status === statusFilter;
      return matchesQuery && matchesInstitution && matchesStatus;
    });
    return results.sort((a,b)=>sort==="name"?a.name.localeCompare(b.name):Number(b.isDataAvailable)-Number(a.isDataAvailable)||(sort==="busy"?b.occupancyPct-a.occupancyPct:a.occupancyPct-b.occupancyPct));
  }, [enrichedBranches, query, institutionFilter, statusFilter,sort]);

  const institutionTabs: Array<'All' | InstitutionType> = [
    'All',
    'Bank',
    'Hospital',
    'Government Office',
  ];

  const statusOptions: Array<'All' | PublicCrowdStatus> = [
    'All',
    'Normal',
    'Busy',
    'Very Busy',
    'Unavailable',
  ];

  const clearFilters = () => {
    setQuery('');
    setInstitutionFilter('All');
    setStatusFilter('All');
    setSort("quiet");
  };

  return (
    <div className="ux-directory max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      <div className="visio-page-intro space-y-2">
        <p className="visio-section-kicker">VISIO PUBLIC / BRANCH DIRECTORY</p>
        <h1 className="text-3xl font-bold text-[#14243B]">Find a Branch</h1>
        <p className="text-sm sm:text-base text-[#52657D] max-w-2xl">
          Find a branch near your destination, compare sample crowd levels and choose a quieter time.
        </p>
      </div>

      <SimulatedBanner message="Simulated branch data for academic demonstration. Opening hours and occupancy figures are sample values." />

      {/* Search & Filter Toolbar */}
      <div className="ux-filter p-4 sm:p-5 rounded-xl bg-[#FFFFFF] border border-[#D4E0E9] space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
          <div className="md:col-span-6 relative">
            <label htmlFor="branch-search" className="sr-only">
              Search by branch name or location
            </label>
            <Search className="w-4 h-4 text-[#52657D] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id="branch-search"
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by branch name or city (e.g., Colombo, Kandy, Galle)..."
              className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-[#F4F8FC] border border-[#D4E0E9] text-sm text-[#14243B] placeholder:text-[#52657D]/70 focus:outline-none focus:border-[#087E77]"
            />
          </div>

          <div className="md:col-span-6 flex flex-wrap items-center gap-3 justify-start md:justify-end">
            <label htmlFor="status-filter" className="text-xs font-medium text-[#52657D]">
              Crowd Status:
            </label>
            <select
              id="status-filter"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as 'All' | PublicCrowdStatus)}
              className="px-3 py-2.5 rounded-lg bg-[#F4F8FC] border border-[#D4E0E9] text-sm text-[#14243B] focus:outline-none focus:border-[#087E77]"
            >
              {statusOptions.map((opt) => (
                <option key={opt} value={opt}>
                  {opt === 'All' ? 'All Statuses' : opt}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Institution category segmented controls */}
        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[#D4E0E9]">
          <span className="text-xs font-medium text-[#52657D] mr-1">Institution:</span>
          {institutionTabs.map((tab) => {
            const active = institutionFilter === tab;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => setInstitutionFilter(tab)}
                aria-pressed={active}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#087E77] text-white font-semibold'
                    : 'bg-[#EEF4F8] text-[#52657D] border border-[#D4E0E9] hover:text-[#14243B]'
                }`}
              >
                {tab}
              </button>
            );
          })}
        </div>
      </div>

      {/* Results count */}
      <div className="flex flex-wrap items-center justify-between gap-3 text-sm text-[#52657D]">
        <span>
          Showing <strong className="text-[#14243B] tabular-nums">{filtered.length}</strong> of{' '}
          <strong className="text-[#14243B] tabular-nums">{enrichedBranches.length}</strong>{' '}
          simulated branches
        </span>
        <label className="flex items-center gap-2 text-xs">Sort by <select value={sort} onChange={e=>setSort(e.target.value)} className="ux-sort"><option value="quiet">Quietest first</option><option value="busy">Busiest first</option><option value="name">Branch name</option></select></label>
        {(query || institutionFilter !== 'All' || statusFilter !== 'All') && (
          <button
            type="button"
            onClick={clearFilters}
            className="text-[#087E77] hover:underline font-medium"
          >
            Reset filters
          </button>
        )}
      </div>

      {/* Branch Grid */}
      {filtered.length === 0 ? (
        <EmptyState
          title="No matching branches found"
          description="Try clearing your search terms or selecting a different institution category or crowd status."
          actionLabel="Reset filters"
          onAction={clearFilters}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((branch) => {
            const progressVariant =
              branch.status === 'Unavailable'
                ? 'visio-progress--unavailable'
                : branch.status === 'Very Busy'
                  ? 'visio-progress--critical'
                  : branch.status === 'Busy'
                    ? 'visio-progress--warning'
                    : 'visio-progress--normal';

            return (
              <article
                key={branch.id}
                className="visio-branch-card flex flex-col justify-between p-5 rounded-xl bg-[#FFFFFF] border border-[#D4E0E9] hover:border-[#087E77]/50 transition-colors"
              >
                <div className="space-y-4">
                  {/* Quiet metadata row */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <span className="visio-branch-icon">{branch.institutionType === "Bank" ? <Landmark size={20}/> : branch.institutionType === "Hospital" ? <Hospital size={20}/> : <Building2 size={20}/>}</span>
                      <p className="text-xs text-[#52657D]">
                        <span>{branch.institutionType}</span>
                        <span aria-hidden="true"> · </span>
                        <span>{branch.city}</span>
                      </p>
                      <h2 className="text-base font-semibold text-[#14243B] mt-1 leading-snug">
                        {branch.name}
                      </h2>
                    </div>
                    <StatusBadge status={branch.status} />
                  </div>

                  {/* Occupancy bar */}
                  <div className="space-y-1.5">
                    <div className="flex items-baseline justify-between text-xs">
                      <span className="text-[#52657D]">Sample occupancy</span>
                      <span className="visio-branch-value font-mono font-semibold tabular-nums text-[#14243B]">
                        {branch.isDataAvailable ? `${branch.occupancyPct}%` : 'N/A'}
                      </span>
                    </div>
                    {branch.isDataAvailable?<progress
                      value={branch.isDataAvailable ? Math.min(100, branch.occupancyPct) : 0}
                      max={100}
                      aria-label={`${branch.name} occupancy`}
                      className={`visio-progress ${progressVariant}`}
                    />:<p className="text-xs text-[#52657D]">Crowd information unavailable</p>}
                  </div>

                  {/* Metadata details */}
                  <div className="space-y-1.5 text-xs text-[#52657D] pt-1">
                    <div className="flex items-start gap-2">
                      <MapPin className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[#52657D]" />
                      <span>{branch.address}</span>
                    </div>
                    <div className="flex items-start gap-2">
                      <Clock className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[#52657D]" />
                      <span>{branch.openingHours}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-3 pt-4 mt-5 border-t border-[#D4E0E9]">
                  <span className="text-[11px] font-mono text-[#52657D]">
                    Sample · {formatRelativeTimestamp(branch.lastUpdated)}
                  </span>
                  <Link
                    to={`/branches/${branch.id}`}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#EEF4F8] border border-[#D4E0E9] text-xs font-semibold text-[#14243B] hover:border-[#087E77] hover:text-[#087E77] transition-colors whitespace-nowrap"
                  >
                    <span>Branch details</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
