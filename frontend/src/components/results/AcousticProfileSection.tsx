import React from 'react';
import RadarComparisonPanel from './RadarComparisonPanel';

interface AcousticProfileSectionProps {
  dimensions: Record<string, Record<string, number>>;
  tdBaselines: Record<string, Record<string, number>>;
  patientLabel?: string;
}

export const AcousticProfileSection: React.FC<AcousticProfileSectionProps> = ({
  dimensions,
  tdBaselines,
  patientLabel = 'Patient',
}) => {
  const dimKeys = Object.keys(tdBaselines);

  if (dimKeys.length === 0) {
    return (
      <div className="ingot-card p-6 text-center text-[12px] text-[#64748B]">
        Acoustic profile unavailable.
      </div>
    );
  }

  return (
    <div className="space-y-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-baseline gap-2.5">
          <h3 className="font-display text-[17px] font-bold text-[#1E293B] tracking-[-0.02em]">
            Multi-Dimensional Acoustic Profile
          </h3>
          <span className="text-[11.5px] text-[#8B9BB2]">
            Absolute Z-score deviation (|Z|)
          </span>
        </div>

        {/* Single shared legend — zero duplicate clutter across cards */}
        <div className="flex items-center gap-4 text-[11.5px] font-medium text-[#64748B] bg-white border border-[#E2ECF6] px-3 py-1.5 rounded-full">
          <span className="inline-flex items-center gap-1.5">
            <i className="w-2.5 h-2 rounded-[2px] bg-[#1E7AD8] inline-block" />
            <span className="text-[#1E293B] font-semibold">Patient</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <i className="w-3 border-t-2 border-dotted border-[#8BB3D6] inline-block" />
            <span>TD Reference</span>
          </span>
        </div>
      </div>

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
