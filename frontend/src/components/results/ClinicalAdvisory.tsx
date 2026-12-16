import React from 'react';
import { ShieldAlert } from 'lucide-react';

export const ClinicalAdvisory: React.FC = () => {
  return (
    <div className="bg-[#F7F9FC] border border-[#E3E9F1] rounded-xl p-4 text-xs text-slate-600 flex items-start gap-3">
      <div className="p-1.5 rounded-lg bg-white border border-[#E3E9F1] text-slate-500 shrink-0 mt-0.5">
        <ShieldAlert size={15} />
      </div>
      <div className="leading-relaxed">
        <strong className="text-slate-800 font-semibold block mb-0.5">
          Clinical Screening Decision-Support Advisory
        </strong>
        <p className="text-[12px] text-slate-600">
          This acoustic screening tool evaluates motor speech deviance associated with Childhood Apraxia of Speech using an 856-dimensional multimodal representation (openSMILE eGeMAPSv02 functionals + HuBERT Layer 9 contextual embeddings). It provides objective acoustic decision support for certified Speech-Language Pathologists (SLPs) and is strictly an aid for clinical triage, not a standalone diagnostic replacement. Formal diagnostic determination must be performed through comprehensive clinical assessment batteries.
        </p>
      </div>
    </div>
  );
};

export default ClinicalAdvisory;
