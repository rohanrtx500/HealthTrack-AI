import React, { useState } from 'react';
import { ChevronDown, ChevronUp, Database, Brain, Lock, CheckCircle2 } from 'lucide-react';

export const ModelExplanation: React.FC = () => {
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <section
      aria-labelledby="architecture-heading"
      className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 md:p-8 mt-8"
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
              Technical Architecture & Model Transparency
            </h2>
            <p className="text-xs text-slate-500">
              Explore how HealthTrack AI processes symptoms using scikit-learn and mock datasets.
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
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
              <div className="flex items-center gap-2 font-semibold text-slate-800">
                <Database className="h-4 w-4 text-teal-600" />
                <span>1. Mock Training Dataset</span>
              </div>
              <p className="leading-relaxed">
                Contains 55 curated synthetic instances across 16 health condition classes, capturing realistic
                symptom co-occurrences without using real patient data.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
              <div className="flex items-center gap-2 font-semibold text-slate-800">
                <Brain className="h-4 w-4 text-teal-600" />
                <span>2. Scikit-Learn Pipeline</span>
              </div>
              <p className="leading-relaxed">
                Combines an n-gram sublinear <strong>TF-IDF Vectorizer</strong> with a multinomial
                <strong> Logistic Regression</strong> classifier calibrated to emit smooth probability distributions.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
              <div className="flex items-center gap-2 font-semibold text-slate-800">
                <Lock className="h-4 w-4 text-teal-600" />
                <span>3. Safety & Terminology</span>
              </div>
              <p className="leading-relaxed">
                Outputs are strictly labeled as <strong>model confidence scores</strong>. The system explicitly distinguishes
                algorithmic correlation from clinical diagnostic likelihood.
              </p>
            </div>
          </div>

          <div className="bg-teal-50/50 p-4 rounded-xl border border-teal-100">
            <h4 className="font-semibold text-teal-950 mb-1 flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 text-teal-600" />
              <span>Inspection and Retraining</span>
            </h4>
            <p className="text-teal-900 leading-relaxed">
              The dataset resides in <code className="bg-teal-100/60 px-1 py-0.5 rounded font-mono text-2xs">backend/data/mock_symptoms_dataset.csv</code> and the model pipeline
              can be retrained at any time by executing <code className="bg-teal-100/60 px-1 py-0.5 rounded font-mono text-2xs">python backend/app/ml/train.py</code>.
            </p>
          </div>
        </div>
      )}
    </section>
  );
};
