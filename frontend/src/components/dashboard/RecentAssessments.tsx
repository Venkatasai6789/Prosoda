import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, MoreVertical, ArrowRight, FileText, CheckCircle2, Download } from 'lucide-react';
import type { RecentAssessment } from '../../types/dashboard';
import StatusBadge from '../ui/StatusBadge';
import { assessmentApi } from '../../services/assessmentApi';

interface RecentAssessmentsProps {
  assessments?: RecentAssessment[];
}

export const RecentAssessments: React.FC<RecentAssessmentsProps> = ({
  assessments = [],
}) => {
  const navigate = useNavigate();
  const [activeMenuId, setActiveMenuId] = useState<string | null>(null);
  const [selectedPreview, setSelectedPreview] = useState<RecentAssessment | null>(null);

  const toggleMenu = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setActiveMenuId(activeMenuId === id ? null : id);
  };

  const handleViewAssessment = (item: RecentAssessment) => {
    setSelectedPreview(item);
    setActiveMenuId(null);
  };

  const handleOpenReport = (item: RecentAssessment) => {
    setActiveMenuId(null);
    navigate(`/assessments/${item.id}`);
  };

  const handleExportCsv = (item: RecentAssessment) => {
    setActiveMenuId(null);
    const url = assessmentApi.getExportCsvUrl(item.id);
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="ingot-card overflow-hidden">
      {/* Header */}
      <div className="px-5 py-4 flex items-center justify-between gap-3 border-b border-[#EBF0F7]">
        <div>
          <h3 className="font-display text-[15.5px] font-bold text-[#1E293B] tracking-[-0.02em]">
            Recent Assessments
          </h3>
          <p className="text-[11.5px] text-[#5C6F91] mt-0.5">
            Latest pediatric acoustic evaluations and screening status log
          </p>
        </div>

        <Link
          to="/assessments"
          className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-[#1E6FB8] hover:text-[#1E293B] transition-colors no-underline whitespace-nowrap shrink-0"
        >
          <span>View All</span>
          <ArrowRight size={13} strokeWidth={2.2} />
        </Link>
      </div>

      {/* Empty State vs Table/Cards */}
      {assessments.length === 0 ? (
        <div className="py-12 px-4 text-center">
          <div className="w-10 h-10 mx-auto rounded-xl bg-[#EBF5FE] flex items-center justify-center text-[#2E96E8] mb-2.5">
            <FileText size={18} />
          </div>
          <h4 className="text-[13px] font-semibold text-[#1E293B]">No Recent Assessments</h4>
          <p className="text-[11.5px] text-[#5C6F91] mt-0.5 max-w-sm mx-auto">
            Pediatric acoustic screenings and evaluations will appear here once recorded.
          </p>
          <div className="mt-4">
            <Link to="/assessments/new" className="btn-prosoda-primary no-underline inline-flex">
              <span>Start New Assessment</span>
            </Link>
          </div>
        </div>
      ) : (
        <>
          <div className="recent-table-wrapper">
            <table className="recent-table">
              <thead>
                <tr>
                  <th style={{ width: '19%' }}>Patient / Dossier ID</th>
                  <th style={{ width: '15%' }}>Child Name</th>
                  <th style={{ width: '10%' }}>Age</th>
                  <th style={{ width: '18%' }}>Assessment Ref.</th>
                  <th style={{ width: '14%' }}>Date</th>
                  <th style={{ width: '13%' }}>Status</th>
                  <th style={{ width: '11%', textAlign: 'right' }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {assessments.map((item) => (
                  <tr
                    key={item.id}
                    onClick={() => handleOpenReport(item)}
                    className="cursor-pointer transition-colors"
                  >
                    <td className="font-mono text-[11.5px] font-semibold text-[#1E293B] truncate max-w-[170px]" title={item.id}>
                      {item.id}
                    </td>
                    <td className="text-[#3C4F73] font-medium">{item.name}</td>
                    <td className="text-[#5C6F91] tabular-nums">{item.age}</td>
                    <td className="font-mono text-[11.5px] text-[#5C6F91]">{item.reference}</td>
                    <td className="text-[#5C6F91] tabular-nums">{item.date}</td>
                    <td>
                      <StatusBadge status={item.status} />
                    </td>
                    <td onClick={(e) => e.stopPropagation()}>
                      <div className="table-actions justify-end w-full">
                        <button
                          type="button"
                          className="action-btn"
                          onClick={() => handleViewAssessment(item)}
                          title="Quick Summary"
                          aria-label={`Preview assessment ${item.id}`}
                        >
                          <Eye size={15} strokeWidth={1.8} />
                        </button>

                        <div className="relative">
                          <button
                            type="button"
                            className="action-btn"
                            onClick={(e) => toggleMenu(item.id, e)}
                            title="More Actions"
                            aria-label={`More actions for ${item.id}`}
                          >
                            <MoreVertical size={15} strokeWidth={1.8} />
                          </button>

                          {activeMenuId === item.id && (
                            <div
                              className="actions-menu-dropdown"
                              onClick={(e) => e.stopPropagation()}
                            >
                              <button
                                type="button"
                                className="menu-item"
                                onClick={() => handleOpenReport(item)}
                              >
                                <Eye size={14} />
                                <span>Open Report</span>
                              </button>
                              <button
                                type="button"
                                className="menu-item"
                                onClick={() => handleExportCsv(item)}
                              >
                                <Download size={14} />
                                <span>Export CSV</span>
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile Card List */}
          <div className="mobile-assessment-cards p-3.5">
            {assessments.map((item) => (
              <div
                key={item.id}
                className="mobile-assessment-card"
                onClick={() => handleOpenReport(item)}
              >
                <div className="mobile-card-row">
                  <span className="font-mono font-semibold text-[12px] text-[#1E293B] truncate max-w-[180px]">
                    {item.reference}
                  </span>
                  <StatusBadge status={item.status} />
                </div>

                <div className="mobile-card-row text-[12px] text-[#5C6F91]">
                  <span>{item.name}</span>
                  <span className="tabular-nums">Age: {item.age}</span>
                </div>

                <div className="mobile-card-row text-[11.5px] text-[#7F93B2] pt-2 border-t border-[#EBF0F7]">
                  <span>{item.date}</span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleViewAssessment(item);
                    }}
                    className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-[#1E6FB8]"
                  >
                    <Eye size={14} />
                    <span>Preview</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {/* Interactive Assessment Quick Summary Modal */}
      {selectedPreview && (
        <div
          className="fixed inset-0 bg-slate-900/35 backdrop-blur-[3px] flex items-center justify-center p-4 z-50"
          onClick={() => setSelectedPreview(null)}
        >
          <div
            className="bg-white rounded-[18px] max-w-md w-full p-6 shadow-[0_24px_60px_rgba(16,25,54,0.18)] border border-[#E2EAF4]"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
          >
            <div className="flex items-center justify-between pb-3.5 border-b border-[#EBF0F7]">
              <div>
                <h4 className="font-display font-bold text-[#1E293B] text-[17px]">
                  Assessment Summary
                </h4>
                <p className="text-[11.5px] text-[#5C6F91]">Prosoda Clinical Screening Dossier</p>
              </div>
              <StatusBadge status={selectedPreview.status} />
            </div>

            <div className="py-4 space-y-2.5 text-[13px]">
              <div className="flex justify-between py-1.5 border-b border-[#F4F8FD]">
                <span className="text-[#5C6F91]">Child Name</span>
                <span className="font-semibold text-[#1E293B]">{selectedPreview.name}</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-[#F4F8FD]">
                <span className="text-[#5C6F91]">Child Age</span>
                <span className="font-medium text-[#1E293B] tabular-nums">{selectedPreview.age}</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-[#F4F8FD]">
                <span className="text-[#5C6F91]">Assessment Ref</span>
                <span className="font-mono text-[#3C4F73] text-[12px]">{selectedPreview.reference}</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-[#F4F8FD]">
                <span className="text-[#5C6F91]">Recorded Date</span>
                <span className="text-[#1E293B] tabular-nums">{selectedPreview.date}</span>
              </div>
              <div className="flex justify-between py-1.5">
                <span className="text-[#5C6F91]">Acoustic Pipeline</span>
                <span className="text-[#1E6FB8] font-semibold inline-flex items-center gap-1 text-[12px]">
                  <CheckCircle2 size={14} /> 856 Multimodal Dims
                </span>
              </div>
            </div>

            <div className="pt-3.5 flex justify-end gap-2 border-t border-[#EBF0F7]">
              <button
                type="button"
                onClick={() => setSelectedPreview(null)}
                className="btn-prosoda-secondary"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  const id = selectedPreview.id;
                  setSelectedPreview(null);
                  navigate(`/assessments/${id}`);
                }}
                className="btn-prosoda-primary"
              >
                Open Full Report
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default RecentAssessments;
