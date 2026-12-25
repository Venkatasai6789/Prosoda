import React from 'react';
import { ShieldCheck } from 'lucide-react';

export const ClinicalAdvisory: React.FC = () => {
  return (
    <div className="bg-[#F4F9FE] border border-[#E2ECF6] rounded-[12px] px-4 py-3 text-[11.5px] text-[#64748B] flex items-center gap-2.5">
      <ShieldCheck size={15} className="text-[#1E7AD8] shrink-0" />
      <span>
        <strong className="text-[#1E293B] font-semibold">Screening Advisory:</strong> Pediatric speech disorder vs. typical development decision-support only — formal diagnosis (including CAS differential) requires SLP evaluation (e.g., VMPAC, DEMSS).
      </span>
    </div>
  );
};

export default ClinicalAdvisory;
