import React from 'react';
import { Users, SearchX, RotateCcw, Plus } from 'lucide-react';

interface PatientEmptyStateProps {
  type?: 'no_results' | 'no_records';
  onClearFilters?: () => void;
  onRegisterFirst?: () => void;
}

export const PatientEmptyState: React.FC<PatientEmptyStateProps> = ({
  type = 'no_records',
  onClearFilters,
  onRegisterFirst,
}) => {
  if (type === 'no_results') {
    return (
      <div className="py-14 text-center" role="status">
        <div className="w-12 h-12 bg-slate-100 text-slate-500 rounded-full flex items-center justify-center mx-auto mb-3">
          <SearchX size={22} />
        </div>
        <h3 className="text-sm font-bold text-slate-900">No Matching Patients Found</h3>
        <p className="text-xs text-slate-500 max-w-sm mx-auto mt-1 mb-4 leading-relaxed">
          No pediatric records matched your search query or developmental age filters.
        </p>
        {onClearFilters && (
          <button
            type="button"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition"
            onClick={onClearFilters}
          >
            <RotateCcw size={13} />
            <span>Reset Search & Filters</span>
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="py-14 text-center" role="status">
      <div className="w-14 h-14 bg-indigo-50 text-indigo-600 rounded-2xl flex items-center justify-center mx-auto mb-3 shadow-xs border border-indigo-100">
        <Users size={26} />
      </div>
      <h3 className="text-sm font-bold text-slate-900">No Patient Records Found</h3>
      <p className="text-xs text-slate-500 max-w-sm mx-auto mt-1 mb-5 leading-relaxed">
        Register a pediatric patient to calibrate baseline acoustic parameters and initiate childhood apraxia screenings.
      </p>
      {onRegisterFirst && (
        <button
          type="button"
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#5145E8] hover:bg-[#4335CE] text-white text-xs font-bold transition shadow-xs"
          onClick={onRegisterFirst}
        >
          <Plus size={15} strokeWidth={2.4} />
          <span>Register First Patient</span>
        </button>
      )}
    </div>
  );
};

export default PatientEmptyState;
