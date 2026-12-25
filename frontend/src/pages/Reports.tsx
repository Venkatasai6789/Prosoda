import React, { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  FileSpreadsheet,
  Download,
  Search,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Activity,
  ExternalLink,
  Sliders,
} from 'lucide-react';
import { assessmentApi, type AssessmentRecordResponse } from '../services/assessmentApi';
import IngotStatCard from '../components/ui/IngotStatCard';
import IngotHatchedBar from '../components/ui/IngotHatchedBar';
import StatusBadge from '../components/ui/StatusBadge';

export const Reports: React.FC = () => {
  const [searchParams] = useSearchParams();
  const initialRef = searchParams.get('ref') || '';

  const [records, setRecords] = useState<AssessmentRecordResponse[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [query, setQuery] = useState(initialRef);
  const [tierFilter, setTierFilter] = useState<'all' | 'elevated' | 'borderline' | 'low'>('all');

  useEffect(() => {
    let active = true;
    assessmentApi
      .listAssessments({ pageSize: 100 })
      .then((res) => {
        if (!active) return;
        setRecords(res.records || []);
        setIsLoading(false);
      })
      .catch(() => {
        if (!active) return;
        setRecords([]);
        setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const stats = useMemo(() => {
    const scored = records.filter((r) => typeof r.mean_score === 'number');
    const elevated = scored.filter((r) => (r.mean_score ?? 0) >= 65).length;
    const borderline = scored.filter((r) => (r.mean_score ?? 0) >= 40 && (r.mean_score ?? 0) < 65).length;
    const low = scored.filter((r) => (r.mean_score ?? 0) < 40).length;
    const exportable = records.filter((r) => r.has_report || r.status === 'completed').length;
    const meanCohortScore =
      scored.length > 0
        ? scored.reduce((sum, r) => sum + (r.mean_score ?? 0), 0) / scored.length
        : 0;
    return { total: records.length, exportable, elevated, borderline, low, scoredCount: scored.length, meanCohortScore };
  }, [records]);

  const filtered = useMemo(() => {
    return records.filter((r) => {
      const q = query.trim().toLowerCase();
      const matchesQ =
        !q ||
        r.assessment_reference.toLowerCase().includes(q) ||
        r.patient_id.toLowerCase().includes(q) ||
        (r.child_name || '').toLowerCase().includes(q);
      if (!matchesQ) return false;
      if (tierFilter === 'all') return true;
      if (typeof r.mean_score !== 'number') return false;
      if (tierFilter === 'elevated') return r.mean_score >= 65;
      if (tierFilter === 'borderline') return r.mean_score >= 40 && r.mean_score < 65;
      return r.mean_score < 40;
    });
  }, [records, query, tierFilter]);

  const handleExportMasterCsv = () => {
    if (records.length === 0) return;
    const header = [
      'assessment_id',
      'assessment_reference',
      'patient_id',
      'child_name',
      'age_years',
      'age_months',
      'assessment_date',
      'recording_count',
      'status',
      'mean_score_pct',
      'risk_label',
    ];
    const escape = (val: unknown) => {
      const s = String(val ?? '');
      return `"${s.replace(/"/g, '""')}"`;
    };
    const rows = records.map((r) =>
      [
        r.id,
        r.assessment_reference,
        r.patient_id,
        r.child_name || '',
        r.age_years,
        r.age_months,
        r.assessment_date,
        r.recording_count,
        r.status,
        typeof r.mean_score === 'number' ? r.mean_score.toFixed(2) : '',
        r.risk_label || '',
      ]
        .map(escape)
        .join(',')
    );
    const csv = [header.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `prosoda-cohort-summary-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  const pct = (n: number, denom: number) => (denom > 0 ? Math.round((n / denom) * 100) : 0);

  return (
    <main className="space-y-4">
      {/* Page Heading */}
      <div className="page-heading">
        <div>
          <h1 className="font-display text-[28px] font-extrabold tracking-[-0.03em] text-[#1E293B]">
            Clinical Reports &amp; Exports
          </h1>
          <p className="text-[12.5px] text-[#5C6F91] mt-1 font-medium">
            Live cohort screening distributions, acoustic marker summaries, and downloadable clinical dossiers.
          </p>
        </div>

        <button
          type="button"
          onClick={handleExportMasterCsv}
          disabled={records.length === 0}
          className="btn-prosoda-primary shrink-0"
        >
          <Download size={14} strokeWidth={2.2} />
          <span>Export Master CSV</span>
        </button>
      </div>

      {/* Row 1: 4 Live Ingot KPI Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4" aria-label="Report Summary KPIs">
        <IngotStatCard
          label="Archived Dossiers"
          value={stats.total}
          icon={<FileSpreadsheet size={14} />}
          ratio={stats.total > 0 ? Math.min(1, 0.35 + stats.total / 100) : 0}
          tone="navy"
          trendPrefix="SQLite"
          trendPrefixClass="info"
          footerText="live records indexed"
        />
        <IngotStatCard
          label="Exportable Reports"
          value={stats.exportable}
          icon={<CheckCircle2 size={14} />}
          ratio={stats.total > 0 ? stats.exportable / stats.total : 0}
          tone="mint"
          trendPrefix={`${pct(stats.exportable, stats.total)}%`}
          trendPrefixClass="positive"
          footerText="ready for CSV download"
        />
        <IngotStatCard
          label="Elevated Risk Cases"
          value={stats.elevated}
          icon={<AlertTriangle size={14} />}
          ratio={stats.scoredCount > 0 ? stats.elevated / stats.scoredCount : 0}
          tone={stats.elevated > 0 ? 'rose' : 'sky'}
          trendPrefix={`${pct(stats.elevated, stats.scoredCount)}%`}
          trendPrefixClass={stats.elevated > 0 ? 'danger' : 'muted'}
          footerText="score ≥ 65% threshold"
        />
        <IngotStatCard
          label="Mean Cohort Score"
          value={stats.scoredCount > 0 ? `${stats.meanCohortScore.toFixed(1)}%` : '—'}
          icon={<Activity size={14} />}
          ratio={stats.scoredCount > 0 ? stats.meanCohortScore / 100 : 0}
          tone="cerulean"
          trendPrefix={`${stats.scoredCount}`}
          trendPrefixClass="info"
          footerText="scored evaluations"
        />
      </section>

      {/* Row 2: Risk Distribution Hatched Bars + Feature Space Metadata */}
      <section className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.45fr)_minmax(290px,1fr)] gap-4">
        <div className="ingot-card p-5 space-y-4">
          <div className="flex items-start justify-between">
            <div>
              <h2 className="font-display text-[15.5px] font-bold text-[#1E293B] tracking-[-0.02em]">
                Risk Tier Distribution
              </h2>
              <p className="text-[11.5px] text-[#5C6F91] mt-0.5">
                Calibrated classifier probabilities benchmarked against pediatric TD norms
              </p>
            </div>
            <span className="px-2.5 py-1 rounded-full bg-[#EBF5FE] border border-[#CBE4FA] text-[11px] font-semibold text-[#1E6FB8] tabular-nums">
              n = {stats.scoredCount} scored
            </span>
          </div>

          <div className="space-y-3.5 pt-1">
            <IngotHatchedBar
              label="Elevated Risk (≥ 65%)"
              valueLabel={`${stats.elevated} (${pct(stats.elevated, stats.scoredCount)}%)`}
              percentage={pct(stats.elevated, stats.scoredCount)}
              tone="rose"
              height={20}
            />
            <IngotHatchedBar
              label="Borderline / Monitoring (40% – 64.9%)"
              valueLabel={`${stats.borderline} (${pct(stats.borderline, stats.scoredCount)}%)`}
              percentage={pct(stats.borderline, stats.scoredCount)}
              tone="cerulean"
              height={20}
            />
            <IngotHatchedBar
              label="Low Risk / Typical Range (< 40%)"
              valueLabel={`${stats.low} (${pct(stats.low, stats.scoredCount)}%)`}
              percentage={pct(stats.low, stats.scoredCount)}
              tone="mint"
              height={20}
            />
          </div>
        </div>

        <div className="ingot-card p-5 flex flex-col justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <div className="w-8 h-8 rounded-[10px] bg-[#EBF5FE] text-[#2E96E8] flex items-center justify-center">
                <Sliders size={15} />
              </div>
              <div>
                <h2 className="font-display text-[15px] font-bold text-[#1E293B]">
                  Multimodal Pipeline Spec
                </h2>
                <p className="text-[11px] text-[#5C6F91]">100% local, air-gapped inference</p>
              </div>
            </div>
            <div className="space-y-2 mt-3 text-[12px]">
              <div className="flex justify-between py-1.5 border-b border-[#EBF0F7]">
                <span className="text-[#5C6F91]">Acoustic Functionals</span>
                <span className="font-semibold text-[#1E293B] tabular-nums">openSMILE · 88 dims</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-[#EBF0F7]">
                <span className="text-[#5C6F91]">Speech Embeddings</span>
                <span className="font-semibold text-[#1E293B] tabular-nums">HuBERT L9 · 768 dims</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-[#EBF0F7]">
                <span className="text-[#5C6F91]">LOSO Balanced Acc. (72 spk)</span>
                <span className="font-semibold text-[#167A5F] tabular-nums">98.38%</span>
              </div>
              <div className="flex justify-between py-1.5">
                <span className="text-[#5C6F91]">Canonical Capture</span>
                <span className="font-semibold text-[#1E293B] tabular-nums">16 kHz · 16-bit PCM</span>
              </div>
            </div>
          </div>
          <p className="text-[10.5px] text-[#7F93B2] leading-relaxed">
            Prosoda exports objective acoustic decision-support files for SLP review — never standalone diagnoses.
          </p>
        </div>
      </section>

      {/* Row 3: Exportable Clinical Dossier Table */}
      <section className="ingot-card overflow-hidden">
        <div className="px-5 py-4 border-b border-[#EBF0F7] flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-[15.5px] font-bold text-[#1E293B]">
              Exportable Dossier Index
            </h2>
            <p className="text-[11.5px] text-[#5C6F91]">
              Download individual assessment CSV reports or open the full acoustic laboratory.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#7F93B2]" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search reference or patient..."
                className="h-[34px] pl-8 pr-3 rounded-[9px] border border-[#E2EAF4] bg-[#FAFDFE] text-[12px] text-[#1E293B] placeholder:text-[#7F93B2] focus:border-[#2E96E8] outline-none w-56"
              />
            </div>

            <div className="inline-flex items-center p-0.5 bg-[#F4F8FD] border border-[#E2EAF4] rounded-[9px]">
              {(['all', 'elevated', 'borderline', 'low'] as const).map((tier) => (
                <button
                  key={tier}
                  type="button"
                  onClick={() => setTierFilter(tier)}
                  className={`px-2.5 py-1 rounded-[7px] text-[11px] font-semibold capitalize transition-colors cursor-pointer ${
                    tierFilter === tier
                      ? 'bg-[#1E7AD8] text-white'
                      : 'text-[#5C6F91] hover:text-[#1E293B]'
                  }`}
                >
                  {tier}
                </button>
              ))}
            </div>
          </div>
        </div>

        {isLoading ? (
          <div className="py-12 flex flex-col items-center justify-center text-[#5C6F91] text-[12px]">
            <Clock size={18} className="text-[#2E96E8] mb-2 animate-pulse" />
            <span>Loading live clinical reports...</span>
          </div>
        ) : filtered.length === 0 ? (
          <div className="py-12 text-center text-[12.5px] text-[#5C6F91]">
            {records.length === 0
              ? 'No assessments recorded yet. Complete an assessment to generate exportable reports.'
              : 'No dossiers match the active search or risk tier filter.'}
          </div>
        ) : (
          <div className="recent-table-wrapper">
            <table className="recent-table">
              <thead>
                <tr>
                  <th>Reference</th>
                  <th>Child / Patient ID</th>
                  <th>Date</th>
                  <th>Mean Score</th>
                  <th>Status</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((rec) => (
                  <tr key={rec.id}>
                    <td className="font-mono text-[11.5px] font-semibold text-[#1E293B]">
                      {rec.assessment_reference}
                    </td>
                    <td>
                      <div className="font-semibold text-[#1E293B] text-[12.5px]">
                        {rec.child_name || 'Pediatric Patient'}
                      </div>
                      <div className="font-mono text-[11px] text-[#7F93B2]">{rec.patient_id}</div>
                    </td>
                    <td className="text-[#5C6F91] tabular-nums">
                      {rec.assessment_date
                        ? new Date(rec.assessment_date).toLocaleDateString('en-US', {
                            month: 'short',
                            day: '2-digit',
                            year: 'numeric',
                          })
                        : '—'}
                    </td>
                    <td className="font-bold text-[#1E293B] tabular-nums">
                      {typeof rec.mean_score === 'number' ? `${rec.mean_score.toFixed(1)}%` : '—'}
                    </td>
                    <td>
                      <StatusBadge status={rec.status} />
                    </td>
                    <td>
                      <div className="flex items-center justify-end gap-2">
                        <Link
                          to={`/assessments/${rec.id}`}
                          className="btn-prosoda-secondary h-[30px] px-2.5 text-[11.5px] no-underline"
                        >
                          <ExternalLink size={12} />
                          <span>Report</span>
                        </Link>
                        <a
                          href={assessmentApi.getExportCsvUrl(rec.id)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 h-[30px] px-2.5 rounded-[8px] bg-[#EBF5FE] border border-[#CBE4FA] text-[11.5px] font-semibold text-[#1E6FB8] hover:bg-[#DCEFFE] transition-colors no-underline"
                        >
                          <Download size={12} />
                          <span>CSV</span>
                        </a>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
};

export default Reports;
