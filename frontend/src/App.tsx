import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { SymptomSelector } from './components/SymptomSelector';
import { ResultsCard } from './components/ResultsCard';
import { SaveResultsModal } from './components/SaveResultsModal';
import { ModelExplanation } from './components/ModelExplanation';
import { fetchHealth, fetchSymptomsCatalog, predictConditions } from './api/client';
import { PredictionResponse } from './types';
import { AlertOctagon, HeartHandshake } from 'lucide-react';

export const App: React.FC = () => {
  const [selectedSymptoms, setSelectedSymptoms] = useState<string[]>([]);
  const [availableCatalog, setAvailableCatalog] = useState<string[]>([]);
  const [isModelReady, setIsModelReady] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [predictionError, setPredictionError] = useState<string | null>(null);
  const [results, setResults] = useState<PredictionResponse | null>(null);
  const [isSaveModalOpen, setIsSaveModalOpen] = useState(false);

  // Initial load: fetch health status & symptoms catalog
  useEffect(() => {
    async function init() {
      const health = await fetchHealth();
      setIsModelReady(health.model_loaded);

      const catalog = await fetchSymptomsCatalog();
      if (catalog && catalog.length > 0) {
        setAvailableCatalog(catalog);
      }
    }
    init();
  }, []);

  const handleAddSymptom = (symptom: string) => {
    const trimmed = symptom.trim();
    if (!trimmed) return;
    if (!selectedSymptoms.some((s) => s.toLowerCase() === trimmed.toLowerCase())) {
      setSelectedSymptoms((prev) => [...prev, trimmed]);
      setValidationError(null);
      setPredictionError(null);
    }
  };

  const handleRemoveSymptom = (symptom: string) => {
    setSelectedSymptoms((prev) => prev.filter((s) => s.toLowerCase() !== symptom.toLowerCase()));
    if (results) setResults(null);
  };

  const handleClearSymptoms = () => {
    setSelectedSymptoms([]);
    setResults(null);
    setValidationError(null);
    setPredictionError(null);
  };

  const handlePredict = async () => {
    // Exact requirement: Validate at least one symptom is provided
    if (selectedSymptoms.length === 0) {
      setValidationError('Please enter at least one symptom');
      return;
    }

    setValidationError(null);
    setPredictionError(null);
    setIsLoading(true);

    try {
      const data = await predictConditions(selectedSymptoms);
      setResults(data);
    } catch (err: any) {
      // Must show exact error: "Unable to predict conditions at this time"
      const errorMsg =
        err?.message === 'Please enter at least one symptom'
          ? 'Please enter at least one symptom'
          : 'Unable to predict conditions at this time';

      setPredictionError(errorMsg);
      setResults(null);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-800">
      <Header isModelReady={isModelReady} />

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
        {/* Hero section */}
        <div className="mb-8 text-center max-w-2xl mx-auto">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-50 border border-teal-200 text-teal-800 text-xs font-semibold mb-3">
            <HeartHandshake className="h-3.5 w-3.5 text-teal-600" />
            <span>AI Symptom Triage</span>
          </div>
          <h1 className="text-3xl md:text-4xl font-extrabold text-slate-900 tracking-tight">
            Intelligent Symptom Analysis
          </h1>
          <p className="mt-2 text-sm md:text-base text-slate-600">
            Enter your symptoms below to receive potential health condition suggestions before visiting your healthcare provider.
          </p>
        </div>

        {/* Prediction Error Alert (Exact error message: Unable to predict conditions at this time) */}
        {predictionError && (
          <div
            role="alert"
            className="mb-6 p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-900 flex items-start gap-3 animate-fadeIn"
          >
            <AlertOctagon className="h-5 w-5 text-rose-600 shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-semibold">{predictionError}</p>
              <p className="text-xs text-rose-700 mt-0.5">
                Please check your symptom spelling, select recognized symptoms from the quick suggestions, or verify your connection.
              </p>
            </div>
          </div>
        )}

        <div className="space-y-8">
          {/* Symptom Input & Selector Component */}
          <SymptomSelector
            selectedSymptoms={selectedSymptoms}
            availableCatalog={availableCatalog}
            isLoading={isLoading}
            validationError={validationError}
            onAddSymptom={handleAddSymptom}
            onRemoveSymptom={handleRemoveSymptom}
            onClearSymptoms={handleClearSymptoms}
            onSubmit={handlePredict}
            setValidationError={setValidationError}
          />

          {/* Results View Card */}
          {results && (
            <ResultsCard
              results={results}
              onOpenSaveModal={() => setIsSaveModalOpen(true)}
            />
          )}

          {/* Collapsible Model & Architecture Transparency Section */}
          <ModelExplanation />
        </div>
      </main>

      {/* Save / Export Modal */}
      {results && (
        <SaveResultsModal
          isOpen={isSaveModalOpen}
          onClose={() => setIsSaveModalOpen(false)}
          results={results}
        />
      )}

      {/* Business-Ready Corporate Footer */}
      <footer className="bg-white border-t border-slate-200/80 py-10 mt-16 text-xs text-slate-500">
        <div className="max-w-5xl w-full mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pb-6 border-b border-slate-100">
            <div className="flex items-center space-x-2">
              <span className="font-extrabold text-slate-900 text-sm tracking-tight">HealthTrack</span>
              <span className="text-2xs font-semibold px-2 py-0.5 rounded-md bg-teal-50 text-teal-700 border border-teal-200/80">
                Technologies
              </span>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-6 text-slate-500 font-medium text-xs">
              <span className="hover:text-slate-900 cursor-pointer transition-colors">Privacy Policy</span>
              <span className="hover:text-slate-900 cursor-pointer transition-colors">Terms of Service</span>
              <span className="hover:text-slate-900 cursor-pointer transition-colors">Clinical Standards</span>
              <span className="hover:text-slate-900 cursor-pointer transition-colors">Security & Compliance</span>
            </div>
          </div>
          <div className="flex flex-col sm:flex-row items-center justify-between text-2xs text-slate-400 gap-2">
            <p>© 2026 HealthTrack Technologies Inc. All rights reserved.</p>
            <p>Designed for pre-visit clinical triage and symptom evaluation.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default App;
