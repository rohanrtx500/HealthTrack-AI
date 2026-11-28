import React from 'react';
import { Activity, Sparkles } from 'lucide-react';

interface HeaderProps {
  isModelReady: boolean;
}

export const Header: React.FC<HeaderProps> = ({ isModelReady }) => {
  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-30 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Brand identity */}
        <div className="flex items-center space-x-3">
          <div className="h-10 w-10 rounded-xl bg-gradient-to-tr from-teal-700 to-teal-500 flex items-center justify-center text-white shadow-md shadow-teal-700/20">
            <Activity className="h-6 w-6 stroke-[2.5]" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <span className="text-xl font-extrabold tracking-tight text-slate-900">HealthTrack</span>
              <span className="text-xs font-bold px-2 py-0.5 rounded-md bg-teal-50 text-teal-700 border border-teal-200/80">
                AI Health
              </span>
            </div>
            <p className="text-2xs text-slate-500 font-medium hidden sm:block">
              Intelligent Symptom Triage & Analysis
            </p>
          </div>
        </div>

        {/* Navigation & Status */}
        <div className="flex items-center space-x-5 text-xs font-semibold">
          <nav className="hidden md:flex items-center space-x-6 text-slate-600">
            <span className="text-teal-700 font-bold cursor-default flex items-center gap-1.5">
              <Sparkles className="h-3.5 w-3.5" />
              Symptom Checker
            </span>
            <span className="text-slate-500 hover:text-slate-700 cursor-default">
              Condition Library
            </span>
            <span className="text-slate-500 hover:text-slate-700 cursor-default">
              Clinical Guidelines
            </span>
          </nav>

          <div className="flex items-center space-x-2 bg-slate-50 px-3 py-1.5 rounded-full border border-slate-200 text-slate-700">
            <span
              className={`h-2 w-2 rounded-full ${
                isModelReady ? 'bg-emerald-500 shadow-xs' : 'bg-amber-400 animate-pulse'
              }`}
              title={isModelReady ? 'System operational' : 'Connecting to system'}
            />
            <span className="font-medium text-2xs uppercase tracking-wider text-slate-600">
              {isModelReady ? 'Triage Engine Active' : 'Connecting...'}
            </span>
          </div>
        </div>
      </div>
    </header>
  );
};
