import React from 'react';
import { Download, AlertCircle, BarChart3, Clock } from 'lucide-react';
import { PredictionResponse } from '../types';

interface ResultsCardProps {
  results: PredictionResponse;
  onOpenSaveModal: () => void;
}

export const ResultsCard: React.FC<ResultsCardProps> = ({ results, onOpenSaveModal }) => {
  const { submitted_symptoms, predictions, timestamp, model_confidence_label, disclaimer } = results;

  // Determine progress bar styling based on confidence level
  const getBadgeStyle = (rank: number) => {
    switch (rank) {
      case 1:
        return {
          bar: 'bg-teal-600',
          badge: 'bg-teal-100 text-teal-900 border-teal-200',
          border: 'border-teal-500/30',
        };
      case 2:
        return {
          bar: 'bg-emerald-500',
          badge: 'bg-emerald-50 text-emerald-800 border-emerald-200',
          border: 'border-slate-200',
        };
      case 3:
        return {
          bar: 'bg-cyan-500',
          badge: 'bg-cyan-50 text-cyan-800 border-cyan-200',
          border: 'border-slate-200',
        };
      default:
        return {
          bar: 'bg-slate-400',
          badge: 'bg-slate-100 text-slate-700 border-slate-200',
          border: 'border-slate-200',
        };
    }
  };

  const formattedDate = new Date(timestamp).toLocaleString(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  });

  return (
    <section
      aria-labelledby="results-heading"
      className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 md:p-8 space-y-6 animate-fadeIn"
    >
      {/* Top Header & Save Button */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-5 border-b border-slate-100 gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-1.5 bg-teal-50 text-teal-700 rounded-lg">
              <BarChart3 className="h-5 w-5" />
            </span>
            <h2 id="results-heading" className="text-xl font-bold text-slate-900">
              Prediction Results
            </h2>
          </div>
          <div className="flex items-center gap-3 mt-1 text-xs text-slate-500">
            <span className="flex items-center gap-1">
              <Clock className="h-3.5 w-3.5 text-slate-400" />
              {formattedDate}
            </span>
            <span>•</span>
            <span className="text-teal-700 font-medium">Mock Dataset Inference</span>
          </div>
        </div>

        <button
          type="button"
          onClick={onOpenSaveModal}
          className="inline-flex items-center justify-center gap-2 px-4 py-2 text-xs font-semibold rounded-xl bg-slate-900 text-white hover:bg-slate-800 active:bg-slate-950 shadow-sm transition-all cursor-pointer"
        >
          <Download className="h-4 w-4" />
          <span>Save / Export Results</span>
        </button>
      </div>

      {/* Submitted Symptoms Summary */}
      <div className="bg-slate-50 rounded-xl p-4 border border-slate-200/80">
        <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block mb-2">
          Submitted Symptoms Evaluated
        </span>
        <div className="flex flex-wrap gap-1.5">
          {submitted_symptoms.map((symptom, idx) => (
            <span
              key={idx}
              className="text-xs px-2.5 py-1 rounded-md bg-white text-slate-700 font-medium border border-slate-200 shadow-2xs capitalize"
            >
              {symptom}
            </span>
          ))}
        </div>
      </div>

      {/* Condition Suggestions List */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
            <span>Potential Health Condition Suggestions</span>
            <span className="text-xs font-normal text-slate-500">
              (Showing top {predictions.length} sorted by highest score)
            </span>
          </h3>
          <span className="text-2xs uppercase tracking-wider font-semibold text-slate-400 hidden sm:inline">
            Ranked by {model_confidence_label}
          </span>
        </div>

        <div className="space-y-3" role="list">
          {predictions.map((item) => {
            const styles = getBadgeStyle(item.rank);
            return (
              <div
                key={item.condition}
                role="listitem"
                className={`p-4 rounded-xl border ${styles.border} bg-white hover:border-slate-300 transition-all shadow-2xs`}
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2.5">
                    <span
                      className={`h-6 w-6 rounded-full flex items-center justify-center text-xs font-bold ${styles.badge}`}
                    >
                      {item.rank}
                    </span>
                    <span className="font-semibold text-slate-900 text-sm md:text-base">
                      {item.condition}
                    </span>
                  </div>

                  <div className="text-right">
                    <span className="text-sm font-bold text-slate-900">
                      {item.percentage}%
                    </span>
                    <span className="block text-2xs text-slate-400 capitalize">
                      {model_confidence_label}
                    </span>
                  </div>
                </div>

                {/* Visual Progress Bar */}
                <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-700 ease-out ${styles.bar}`}
                    style={{ width: `${Math.max(5, Math.min(100, item.percentage))}%` }}
                    role="progressbar"
                    aria-valuenow={item.percentage}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-label={`${item.condition} confidence score`}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Safety Notice Callout */}
      <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-600 flex items-start gap-2.5">
        <AlertCircle className="h-4 w-4 text-slate-400 shrink-0 mt-0.5" />
        <p className="leading-relaxed">
          <strong>Important Clarification:</strong> {disclaimer} The numbers shown above represent{' '}
          <strong>{model_confidence_label}s</strong> produced by the classification algorithm on synthetic data.
          They do <em>not</em> denote medical certainty, statistical incidence, or clinical diagnosis.
        </p>
      </div>
    </section>
  );
};
