import React, { useState } from 'react';
import { ChevronDown, ChevronUp, Database, Brain, Lock, CheckCircle2 } from 'lucide-react';

export const ModelExplanation: React.FC = () => {
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <section
      aria-labelledby="architecture-heading"
      className="bg-white rounded-2xl shadow-sm border border-slate-200/90 p-6 md:p-8 mt-8"
    >
      <button
        type="button"
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full flex items-center justify-between text-left focus:outline-none cursor-pointer"
        aria-expanded={isExpanded}
      >
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-xl bg-teal-50 text-teal-700">
            <Brain className="h-5 w-5" />
          </div>
          <div>
            <h2 id="architecture-heading" className="text-base font-bold text-slate-900">
              Clinical Architecture & Algorithm Methodology
            </h2>
            <p className="text-xs text-slate-500">
              Explore how HealthTrack AI processes symptom profiles using calibrated classification pipelines.
            </p>
          </div>
        </div>

        <div className="text-slate-400 p-1">
          {isExpanded ? <ChevronUp className="h-5 w-5" /> : <ChevronDown className="h-5 w-5" />}
        </div>
      </button>

      {isExpanded && (
        <div className="mt-6 pt-6 border-t border-slate-100 text-xs text-slate-600 space-y-6 animate-fadeIn">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 space-y-2">
              <div className="flex items-center gap-2 font-semibold text-slate-800">
                <Database className="h-4 w-4 text-teal-600" />
                <span>1. Structured Clinical Knowledge Base</span>
              </div>
              <p className="leading-relaxed">
                Trained across 87 curated symptom profile mappings and 23 diagnostic categories, modeling
                real-world clinical symptom co-occurrences.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 space-y-2">
              <div className="flex items-center gap-2 font-semibold text-slate-800">
                <Brain className="h-4 w-4 text-teal-600" />
                <span>2. Calibrated NLP Triage Engine</span>
              </div>
              <p className="leading-relaxed">
                Utilizes an n-gram sublinear TF-IDF vectorizer paired with a multinomial
                classifier producing normalized, rank-ordered confidence scores.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 space-y-2">
              <div className="flex items-center gap-2 font-semibold text-slate-800">
                <Lock className="h-4 w-4 text-teal-600" />
                <span>3. Safety Guardrails & Triage Verification</span>
              </div>
              <p className="leading-relaxed">
                Zero-entropy vector sparsity detection flags unrecognized symptoms, preventing false-positive
                hallucinations and ensuring reliable patient routing.
              </p>
            </div>
          </div>

          <div className="bg-teal-50/50 p-4 rounded-xl border border-teal-100/80">
            <h4 className="font-semibold text-teal-950 mb-1 flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 text-teal-600" />
              <span>Inspection and Reproducibility</span>
            </h4>
            <p className="text-teal-900 leading-relaxed">
              Model parameters and evaluation matrices are fully inspectable in the core pipeline repository, with automated cross-validation ensuring consistent baseline reliability.
            </p>
          </div>
        </div>
      )}
    </section>
  );
};
