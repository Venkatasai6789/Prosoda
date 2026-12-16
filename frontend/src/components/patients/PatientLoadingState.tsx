import React from 'react';

interface PatientLoadingStateProps {
  viewMode?: 'table' | 'cards';
}

export const PatientLoadingState: React.FC<PatientLoadingStateProps> = ({ viewMode = 'table' }) => {
  if (viewMode === 'cards') {
    return (
      <div className="patient-card-grid animate-pulse" role="status" aria-label="Loading patient records">
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <div key={i} className="p-4 bg-white border border-slate-200 rounded-xl space-y-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-slate-200" />
              <div className="space-y-1.5 flex-1">
                <div className="h-4 bg-slate-200 rounded-md w-3/4" />
                <div className="h-3 bg-slate-100 rounded-md w-1/2" />
              </div>
            </div>
            <div className="h-16 bg-slate-50 border border-slate-100 rounded-lg p-2" />
            <div className="h-8 bg-slate-200 rounded-lg w-full" />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="patients-table-wrapper" role="status" aria-label="Loading patient records">
      <table className="patients-data-table">
        <thead>
          <tr>
            <th className="patients-th-patient">Patient</th>
            <th className="patients-th-id">Patient ID</th>
            <th className="patients-th-age">Age & Stage</th>
            <th className="patients-th-baseline">Acoustic Baseline</th>
            <th className="patients-th-date">Registration Date</th>
            <th className="patients-th-action">Action</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 animate-pulse">
          {[1, 2, 3, 4, 5].map((i) => (
            <tr key={i} className="h-16">
              <td className="px-4 py-3">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-slate-200 flex-shrink-0" />
                  <div className="space-y-1.5 flex-1">
                    <div className="h-3.5 bg-slate-200 rounded-md w-32" />
                    <div className="h-2.5 bg-slate-100 rounded-md w-24" />
                  </div>
                </div>
              </td>
              <td className="px-4 py-3">
                <div className="h-5 bg-slate-200 rounded-md w-20" />
              </td>
              <td className="px-4 py-3">
                <div className="space-y-1.5">
                  <div className="h-3.5 bg-slate-200 rounded-md w-14" />
                  <div className="h-3 bg-slate-100 rounded-full w-24" />
                </div>
              </td>
              <td className="px-4 py-3">
                <div className="h-5 bg-slate-100 rounded-full w-24" />
              </td>
              <td className="px-4 py-3">
                <div className="h-3.5 bg-slate-200 rounded-md w-20" />
              </td>
              <td className="px-4 py-3 text-right">
                <div className="inline-block h-7 bg-slate-200 rounded-lg w-28" />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default PatientLoadingState;
