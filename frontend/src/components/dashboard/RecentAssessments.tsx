import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, MoreVertical, ArrowRight, FileText, CheckCircle2 } from 'lucide-react';
import type { RecentAssessment } from '../../types/dashboard';
import StatusBadge from '../ui/StatusBadge';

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


  return (
    <div className="clinical-panel recent-panel">
      {/* Header */}
      <div className="panel-header">
        <div className="panel-title-group">
          <h3 className="panel-title">Recent Assessments</h3>
          <p className="panel-caption">Latest pediatric acoustic evaluations and status log</p>
        </div>

        <Link to="/assessments" className="view-all-link">
          <span>View All</span>
          <ArrowRight size={13} strokeWidth={2.2} />
        </Link>
      </div>

      {/* Empty State vs Table/Cards */}
      {assessments.length === 0 ? (
        <div className="py-12 px-4 text-center">
          <div className="w-10 h-10 mx-auto rounded-full bg-slate-100 flex items-center justify-center text-slate-400 mb-2">
            <FileText size={18} />
          </div>
          <h4 className="text-xs font-semibold text-slate-800">No Recent Assessments</h4>
          <p className="text-[11px] text-slate-500 mt-0.5 max-w-sm mx-auto">
            Pediatric acoustic screenings and CAS evaluations will appear here once recorded.
          </p>
          <div className="mt-3">
            <Link
              to="/assessments/new"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#5545E8] text-white hover:bg-[#4335C4] transition shadow-xs"
            >
              <span>Start New Assessment</span>
            </Link>
          </div>
        </div>
      ) : (
        <>
          {/* Desktop & Tablet Table */}
          <div className="recent-table-wrapper">
            <table className="recent-table">
              <thead>
                <tr>
                  <th style={{ width: '16%' }}>Patient ID</th>
                  <th style={{ width: '13%' }}>Child Name</th>
                  <th style={{ width: '11%' }}>Age</th>
                  <th style={{ width: '19%' }}>Assessment Ref.</th>
                  <th style={{ width: '16%' }}>Date</th>
                  <th style={{ width: '14%' }}>Status</th>
                  <th style={{ width: '11%', textAlign: 'right' }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {assessments.map((item) => (
                  <tr key={item.id}>
                    <td>{item.id}</td>
                    <td className="text-slate-400 font-medium">{item.name}</td>
                    <td className="text-slate-700">{item.age}</td>
                    <td className="font-mono text-[11.5px] text-slate-600">{item.reference}</td>
                    <td className="text-slate-700">{item.date}</td>
                    <td>
                      <StatusBadge status={item.status} />
                    </td>
                    <td>
                      <div className="table-actions">
                        <button
                          type="button"
                          className="action-btn"
                          onClick={() => handleViewAssessment(item)}
                          title="View Assessment"
                          aria-label={`View assessment for ${item.id}`}
                        >
                          <Eye size={15} strokeWidth={1.75} />
                        </button>

                        <div className="relative">
                          <button
                            type="button"
                            className="action-btn"
                            onClick={(e) => toggleMenu(item.id, e)}
                            title="More Actions"
                            aria-label={`More actions for ${item.id}`}
                          >
                            <MoreVertical size={15} strokeWidth={1.75} />
                          </button>

                          {activeMenuId === item.id && (
                            <div
                              className="actions-menu-dropdown"
                              onClick={(e) => e.stopPropagation()}
                            >
                              <button
                                type="button"
                                className="menu-item"
                                onClick={() => handleViewAssessment(item)}
                              >
                                <Eye size={14} />
                                <span>View Details</span>
                              </button>
                              <button
                                type="button"
                                className="menu-item"
                                onClick={() => {
                                  setActiveMenuId(null);
                                  navigate(`/reports?ref=${item.reference}`);
                                }}
                              >
                                <FileText size={14} />
                                <span>Export Report</span>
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

          {/* Mobile Card List (under 640px) */}
          <div className="mobile-assessment-cards">
            {assessments.map((item) => (
              <div key={item.id} className="mobile-assessment-card">
                <div className="mobile-card-row">
                  <span className="font-mono font-semibold text-[13px] text-slate-900">{item.id}</span>
                  <StatusBadge status={item.status} />
                </div>

                <div className="mobile-card-row text-[12px] text-slate-500">
                  <span className="font-mono text-[11.5px]">Ref: {item.reference}</span>
                  <span>Age: {item.age}</span>
                </div>

                <div className="mobile-card-row text-[12px] text-slate-500 pt-1.5 border-t border-slate-100">
                  <span>{item.date}</span>
                  <button
                    type="button"
                    onClick={() => handleViewAssessment(item)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 hover:text-indigo-800"
                  >
                    <Eye size={14} />
                    <span>View</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}


      {/* Interactive Assessment Detail Modal */}
      {selectedPreview && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <h4 className="font-bold text-slate-900 text-lg">Assessment Summary</h4>
                <p className="text-xs text-slate-500">Aprixia Clinical Screening Reference</p>
              </div>
              <StatusBadge status={selectedPreview.status} />
            </div>

            <div className="py-4 space-y-3 text-sm">
              <div className="flex justify-between py-1 border-b border-slate-50">
                <span className="text-slate-500">Patient Identifier:</span>
                <span className="font-mono font-semibold text-slate-900">{selectedPreview.id}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-50">
                <span className="text-slate-500">Child Age:</span>
                <span className="font-medium text-slate-900">{selectedPreview.age}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-50">
                <span className="text-slate-500">Assessment Ref:</span>
                <span className="font-mono text-slate-700 text-xs">{selectedPreview.reference}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-50">
                <span className="text-slate-500">Recorded Date:</span>
                <span className="text-slate-800">{selectedPreview.date}</span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-slate-500">Acoustic Pipeline:</span>
                <span className="text-indigo-700 font-medium inline-flex items-center gap-1">
                  <CheckCircle2 size={14} /> 856 Calibrated Dimensions
                </span>
              </div>
            </div>

            <div className="pt-3 flex justify-end gap-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setSelectedPreview(null)}
                className="px-4 py-2 text-xs font-semibold rounded-lg bg-slate-100 text-slate-700 hover:bg-slate-200 transition-colors"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  setSelectedPreview(null);
                  navigate('/assessments');
                }}
                className="px-4 py-2 text-xs font-semibold rounded-lg bg-[#5545E8] text-white hover:bg-[#4535CE] transition-colors"
              >
                Open Full File
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default RecentAssessments;
