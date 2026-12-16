import React from 'react';
import { ChartNoAxesColumn, Download, FileSpreadsheet } from 'lucide-react';

export const Reports: React.FC = () => {
  return (
    <main className="dashboard-page">
      <div className="page-heading">
        <div>
          <h1>Clinical Reports & Exports</h1>
          <p className="text-xs text-slate-500 mt-1">
            Generated acoustic feature profiles, generalization metrics, and screening summaries.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="panel bg-white p-6 rounded-2xl border border-slate-200">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <FileSpreadsheet size={20} />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">231 Clinical Reports Archived</h3>
              <p className="text-xs text-slate-500">Summary CSV and diagnostic records</p>
            </div>
          </div>
          <p className="text-xs text-slate-600 leading-relaxed mb-4">
            Acoustic markers and classifier probability scores are ready for clinical export and speech-language pathology review.
          </p>
          <button
            type="button"
            className="inline-flex items-center gap-2 px-3 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
          >
            <Download size={14} />
            <span>Download Master Audit Summary</span>
          </button>
        </div>

        <div className="panel bg-white p-6 rounded-2xl border border-slate-200">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center">
              <ChartNoAxesColumn size={20} />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">Acoustic Marker Distributions</h3>
              <p className="text-xs text-slate-500">856-dimensional feature space statistics</p>
            </div>
          </div>
          <p className="text-xs text-slate-600 leading-relaxed mb-4">
            Longitudinal trend reports compare against typical developmental (TD) speech baselines without modifying underlying model weights.
          </p>
        </div>
      </div>
    </main>
  );
};

export default Reports;
