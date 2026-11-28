import React, { useState } from 'react';
import { X, FileJson, FileSpreadsheet, Check, ShieldCheck } from 'lucide-react';
import { PredictionResponse } from '../types';

interface SaveResultsModalProps {
  isOpen: boolean;
  onClose: () => void;
  results: PredictionResponse;
}

export const SaveResultsModal: React.FC<SaveResultsModalProps> = ({ isOpen, onClose, results }) => {
  const [downloadSuccess, setDownloadSuccess] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleDownloadJson = () => {
    const payload = {
      project: 'HealthTrack AI (Demonstration)',
      disclaimer: results.disclaimer,
      timestamp: results.timestamp,
      submitted_symptoms: results.submitted_symptoms,
      model_confidence_label: results.model_confidence_label,
      is_mock_data: results.is_mock_data,
      predictions: results.predictions.map((p) => ({
        rank: p.rank,
        condition: p.condition,
        model_confidence_score: p.confidence_score,
        percentage: `${p.percentage}%`,
      })),
    };

    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(payload, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `healthtrack_ai_predictions_${Date.now()}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();

    setDownloadSuccess('JSON report downloaded successfully!');
    setTimeout(() => setDownloadSuccess(null), 3000);
  };

  const handleDownloadCsv = () => {
    const headers = ['Rank', 'Condition', 'Confidence_Score', 'Percentage', 'Submitted_Symptoms', 'Timestamp'];
    const symptomsJoined = `"${results.submitted_symptoms.join(', ')}"`;
    const timestampFormatted = `"${results.timestamp}"`;

    const rows = results.predictions.map((p) => [
      p.rank,
      `"${p.condition}"`,
      p.confidence_score,
      `"${p.percentage}%"`,
      symptomsJoined,
      timestampFormatted,
    ]);

    const csvContent = [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `healthtrack_ai_predictions_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    link.remove();

    setDownloadSuccess('CSV report downloaded successfully!');
    setTimeout(() => setDownloadSuccess(null), 3000);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="save-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs animate-fadeIn"
    >
      <div className="bg-white rounded-2xl shadow-xl border border-slate-200 max-w-lg w-full p-6 md:p-8 relative">
        <button
          type="button"
          onClick={onClose}
          className="absolute top-5 right-5 text-slate-400 hover:text-slate-600 p-1 rounded-lg cursor-pointer"
          aria-label="Close dialog"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="mb-6">
          <h3 id="save-modal-title" className="text-lg font-bold text-slate-900">
            Export Prediction Analysis
          </h3>
          <p className="text-xs text-slate-500 mt-1">
            Download your session predictions for documentation or offline research.
          </p>
        </div>

        {/* Privacy Guard Notice */}
        <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl mb-6 flex items-start gap-2.5 text-xs text-emerald-800">
          <ShieldCheck className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
          <p>
            <strong>Privacy Guarantee:</strong> HealthTrack AI does not collect, request, or store any
            personally identifiable health information (PHI). Only anonymous symptom tags and generated scores are exported.
          </p>
        </div>

        {/* Success Alert */}
        {downloadSuccess && (
          <div className="p-3 bg-teal-50 border border-teal-200 rounded-xl mb-4 text-xs font-medium text-teal-800 flex items-center gap-2">
            <Check className="h-4 w-4 text-teal-600 shrink-0" />
            <span>{downloadSuccess}</span>
          </div>
        )}

        {/* Download Options */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">
          <button
            type="button"
            onClick={handleDownloadJson}
            className="p-4 rounded-xl border border-slate-200 hover:border-teal-500 hover:bg-teal-50/30 text-left transition-all flex flex-col items-start gap-2 cursor-pointer group"
          >
            <div className="p-2 bg-slate-100 group-hover:bg-teal-100 rounded-lg text-slate-700 group-hover:text-teal-700 transition-colors">
              <FileJson className="h-5 w-5" />
            </div>
            <div>
              <span className="text-sm font-semibold text-slate-900 block">Download JSON</span>
              <span className="text-2xs text-slate-500 block mt-0.5">
                Structured machine-readable format with metadata.
              </span>
            </div>
          </button>

          <button
            type="button"
            onClick={handleDownloadCsv}
            className="p-4 rounded-xl border border-slate-200 hover:border-teal-500 hover:bg-teal-50/30 text-left transition-all flex flex-col items-start gap-2 cursor-pointer group"
          >
            <div className="p-2 bg-slate-100 group-hover:bg-teal-100 rounded-lg text-slate-700 group-hover:text-teal-700 transition-colors">
              <FileSpreadsheet className="h-5 w-5" />
            </div>
            <div>
              <span className="text-sm font-semibold text-slate-900 block">Download CSV</span>
              <span className="text-2xs text-slate-500 block mt-0.5">
                Spreadsheet-friendly format for Excel or Google Sheets.
              </span>
            </div>
          </button>
        </div>

        <div className="flex justify-end pt-2 border-t border-slate-100">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-800 cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
