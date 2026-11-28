import React, { useState } from 'react';
import { Plus, X, Search, Sparkles, AlertCircle, RefreshCw, Check, Stethoscope } from 'lucide-react';

interface SymptomSelectorProps {
  selectedSymptoms: string[];
  availableCatalog: string[];
  isLoading: boolean;
  validationError: string | null;
  onAddSymptom: (symptom: string) => void;
  onRemoveSymptom: (symptom: string) => void;
  onClearSymptoms: () => void;
  onSubmit: () => void;
  setValidationError: (err: string | null) => void;
}

const SYMPTOM_CATEGORIES = {
  All: [],
  'General & Systemic': [
    'fever',
    'chills',
    'fatigue',
    'body aches',
    'muscle weakness',
    'extreme thirst',
    'sweating',
    'night sweats',
    'lethargy',
  ],
  'Head & Senses': [
    'headache',
    'throbbing headache',
    'dizziness',
    'nausea',
    'light sensitivity',
    'blurry vision',
    'aura',
    'loss of taste',
    'loss of smell',
    'room spinning',
    'ear pain',
    'redness in eye',
  ],
  'Respiratory & Throat': [
    'dry cough',
    'productive cough',
    'coughing up mucus',
    'sore throat',
    'painful swallowing',
    'runny nose',
    'sneezing',
    'nasal congestion',
    'sinus pressure',
    'shortness of breath',
    'wheezing',
    'chest tightness',
  ],
  'Digestive & Abdominal': [
    'abdominal cramps',
    'stomach cramps',
    'watery diarrhea',
    'vomiting',
    'heartburn',
    'acid reflux',
    'loss of appetite',
    'bloating',
    'burning sensation during urination',
    'frequent urination',
  ],
  'Joints & Skin': [
    'lower back stiffness',
    'sharp lower back pain',
    'joint swelling',
    'knee pain',
    'morning stiffness',
    'red itchy skin rash',
    'skin burning',
    'dry itchy skin patches',
    'small blisters',
  ],
};

export const SymptomSelector: React.FC<SymptomSelectorProps> = ({
  selectedSymptoms,
  availableCatalog,
  isLoading,
  validationError,
  onAddSymptom,
  onRemoveSymptom,
  onClearSymptoms,
  onSubmit,
  setValidationError,
}) => {
  const [inputValue, setInputValue] = useState('');
  const [activeCategory, setActiveCategory] = useState<keyof typeof SYMPTOM_CATEGORIES>('All');

  const handleAddCustom = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const trimmed = inputValue.trim();
    if (!trimmed) return;

    if (!selectedSymptoms.map((s) => s.toLowerCase()).includes(trimmed.toLowerCase())) {
      onAddSymptom(trimmed);
      setValidationError(null);
    }
    setInputValue('');
  };

  const handleChipClick = (symptom: string) => {
    if (selectedSymptoms.includes(symptom)) {
      onRemoveSymptom(symptom);
    } else {
      onAddSymptom(symptom);
      setValidationError(null);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    let currentSymptoms = [...selectedSymptoms];
    if (inputValue.trim()) {
      const added = inputValue.trim();
      if (!currentSymptoms.map((s) => s.toLowerCase()).includes(added.toLowerCase())) {
        currentSymptoms.push(added);
        onAddSymptom(added);
        setInputValue('');
      }
    }

    if (currentSymptoms.length === 0) {
      setValidationError('Please enter at least one symptom');
      return;
    }

    setValidationError(null);
    onSubmit();
  };

  // Determine symptom list based on category and search filter
  const getDisplayChips = (): string[] => {
    let sourceList: string[] = [];
    if (activeCategory === 'All') {
      sourceList = availableCatalog.length > 0
        ? availableCatalog
        : Object.values(SYMPTOM_CATEGORIES).flat();
    } else {
      sourceList = SYMPTOM_CATEGORIES[activeCategory];
    }

    if (inputValue.trim()) {
      const filterLower = inputValue.toLowerCase();
      return (availableCatalog.length > 0 ? availableCatalog : sourceList).filter((s) =>
        s.toLowerCase().includes(filterLower)
      );
    }

    return Array.from(new Set(sourceList));
  };

  const displayChips = getDisplayChips();

  return (
    <section
      aria-labelledby="symptom-input-heading"
      className="bg-white rounded-2xl shadow-sm border border-slate-200/90 p-6 md:p-8"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-100 gap-3">
        <div>
          <h2 id="symptom-input-heading" className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Stethoscope className="h-5 w-5 text-teal-600" aria-hidden="true" />
            <span>Select or Enter Your Symptoms</span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Choose from common clinical symptom groups below or type free-form descriptions.
          </p>
        </div>

        {selectedSymptoms.length > 0 && (
          <button
            type="button"
            onClick={onClearSymptoms}
            className="text-xs font-semibold text-slate-500 hover:text-rose-600 transition-colors flex items-center gap-1.5 self-start sm:self-auto cursor-pointer"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>Clear all ({selectedSymptoms.length})</span>
          </button>
        )}
      </div>

      <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-6">
        {/* Symptom Input Bar */}
        <div className="flex gap-2">
          <div className="relative flex-1">
            <input
              type="text"
              id="symptom-input"
              value={inputValue}
              onChange={(e) => {
                setInputValue(e.target.value);
                if (validationError) setValidationError(null);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && inputValue.trim()) {
                  e.preventDefault();
                  handleAddCustom();
                }
              }}
              placeholder="Type any symptom (e.g. fever, migraine, burning throat, wheezing...)"
              className="w-full px-4 py-3.5 text-sm bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-teal-500 text-slate-900 placeholder-slate-400 shadow-2xs"
              aria-label="Symptom text entry"
            />
          </div>

          <button
            type="button"
            onClick={() => handleAddCustom()}
            disabled={!inputValue.trim()}
            className="px-5 py-3.5 bg-slate-900 hover:bg-slate-800 disabled:opacity-30 disabled:cursor-not-allowed text-white text-sm font-semibold rounded-xl transition flex items-center gap-1.5 cursor-pointer shadow-xs"
          >
            <Plus className="h-4 w-4" />
            <span>Add</span>
          </button>
        </div>

        {/* Selected Symptoms Area */}
        <div className="p-4 rounded-xl bg-slate-50/70 border border-slate-200/80 min-h-[56px]">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-slate-600 uppercase tracking-wider">
              Selected Symptoms ({selectedSymptoms.length})
            </span>
          </div>

          {selectedSymptoms.length === 0 ? (
            <p className="text-xs text-slate-400 italic py-1">
              No symptoms added yet. Click suggestions below or type above to begin triage.
            </p>
          ) : (
            <div className="flex flex-wrap gap-2" role="region" aria-label="Selected symptoms list">
              {selectedSymptoms.map((symptom) => (
                <span
                  key={symptom}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-teal-50 text-teal-800 border border-teal-200/90 shadow-2xs"
                >
                  <span className="capitalize">{symptom}</span>
                  <button
                    type="button"
                    onClick={() => onRemoveSymptom(symptom)}
                    className="hover:text-rose-600 focus:outline-none p-0.5 rounded cursor-pointer transition-colors"
                    aria-label={`Remove ${symptom}`}
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Validation Error Alert (Mandated: "Please enter at least one symptom") */}
        {validationError && (
          <div
            role="alert"
            className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-sm flex items-center gap-2.5 animate-fadeIn"
          >
            <AlertCircle className="h-4 w-4 text-rose-600 shrink-0" />
            <span className="font-semibold">{validationError}</span>
          </div>
        )}

        {/* Category Tabs for Browsing */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
              <Sparkles className="h-3.5 w-3.5 text-teal-600" />
              <span>Browse Common Symptoms</span>
            </span>
            <span className="text-2xs text-slate-400">
              {displayChips.length} available
            </span>
          </div>

          <div className="flex flex-wrap gap-1.5 mb-3 border-b border-slate-100 pb-3">
            {(Object.keys(SYMPTOM_CATEGORIES) as Array<keyof typeof SYMPTOM_CATEGORIES>).map((cat) => (
              <button
                type="button"
                key={cat}
                onClick={() => {
                  setActiveCategory(cat);
                  setInputValue('');
                }}
                className={`text-2xs px-3 py-1.5 rounded-lg font-semibold transition-all cursor-pointer ${
                  activeCategory === cat
                    ? 'bg-slate-900 text-white shadow-2xs'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Symptom Badges / Chips */}
          <div className="flex flex-wrap gap-1.5 max-h-48 overflow-y-auto pr-1">
            {displayChips.map((tag) => {
              const isSelected = selectedSymptoms.map((s) => s.toLowerCase()).includes(tag.toLowerCase());
              return (
                <button
                  type="button"
                  key={tag}
                  onClick={() => handleChipClick(tag)}
                  className={`text-xs px-3 py-1.5 rounded-full border transition-all cursor-pointer flex items-center gap-1.5 ${
                    isSelected
                      ? 'bg-teal-700 text-white border-teal-700 shadow-2xs font-medium'
                      : 'bg-white text-slate-700 border-slate-200 hover:border-teal-300 hover:bg-teal-50/40'
                  }`}
                  aria-pressed={isSelected}
                >
                  {isSelected ? (
                    <>
                      <Check className="h-3 w-3 stroke-[3]" />
                      <span className="capitalize">{tag}</span>
                    </>
                  ) : (
                    <>
                      <span className="text-slate-400 text-2xs">+</span>
                      <span className="capitalize">{tag}</span>
                    </>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Submit Prediction Button */}
        <div>
          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-4 px-6 rounded-xl bg-teal-600 hover:bg-teal-700 active:bg-teal-800 disabled:opacity-50 text-white font-bold text-sm shadow-md shadow-teal-600/20 transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            {isLoading ? (
              <>
                <svg
                  className="animate-spin -ml-1 mr-2 h-4 w-4 text-white"
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8v8H4z"
                  ></path>
                </svg>
                <span>Analyzing Symptom Patterns...</span>
              </>
            ) : (
              <>
                <Search className="h-4 w-4" />
                <span>Predict Potential Health Conditions</span>
              </>
            )}
          </button>
        </div>
      </form>
    </section>
  );
};
