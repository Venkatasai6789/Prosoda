import React from 'react';
import { Info } from 'lucide-react';
import RadarComparisonPanel from './RadarComparisonPanel';

interface AcousticProfileSectionProps {
  dimensions: Record<string, Record<string, number>>;
  tdBaselines: Record<string, Record<string, number>>;
  patientLabel?: string;
}

export const AcousticProfileSection: React.FC<AcousticProfileSectionProps> = ({
  dimensions,
  tdBaselines,
  patientLabel = 'Evaluated Patient',
}) => {
  const dimKeys = Object.keys(tdBaselines);

  if (dimKeys.length === 0) {
    return (
      <div className="bg-white rounded-xl border border-[#E3E9F1] p-6 text-center text-xs text-slate-500">
        Acoustic profile unavailable because the required measurements could not be calculated.
      </div>
    );
  }

  return (
    <div className="space-y-3.5">
      {/* 5.1 Section Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h3 className="text-base font-bold text-[#172235]">
            Multi-Dimensional Acoustic Profile
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Comparison of the evaluated child's acoustic characteristics against typically developing reference norms.
          </p>
        </div>

        {/* Informative Tooltip Note */}
        <div className="flex items-center gap-1.5 text-[11px] text-slate-500 bg-[#F7F9FC] border border-[#E3E9F1] px-2.5 py-1 rounded-md shrink-0">
          <Info size={12} className="text-[#5145E8]" />
          <span>Values represent mean absolute Z-score deviations (|Z|). Center = normative (0σ).</span>
        </div>
      </div>

      {/* 5.2 Desktop & Responsive Grid (3 panels desktop, 2 tablet, 1 mobile) */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {dimKeys.map((dim) => (
          <RadarComparisonPanel
            key={dim}
            dimensionName={dim}
            subgroups={dimensions[dim] || {}}
            tdBaselines={tdBaselines[dim] || {}}
            patientLabel={patientLabel}
          />
        ))}
      </div>
    </div>
  );
};

export default AcousticProfileSection;
