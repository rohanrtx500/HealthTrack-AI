import React from 'react';
import { ShieldAlert, PhoneCall } from 'lucide-react';

export const DisclaimerBanner: React.FC = () => {
  return (
    <aside
      aria-label="Medical Disclaimer"
      className="bg-amber-50/80 border border-amber-200/90 rounded-2xl p-4 md:p-5 shadow-xs text-amber-950 mb-8"
    >
      <div className="flex flex-col sm:flex-row items-start justify-between gap-4">
        <div className="flex items-start space-x-3.5">
          <div className="shrink-0 mt-0.5 p-2 bg-amber-100 rounded-xl text-amber-800">
            <ShieldAlert className="h-5 w-5" aria-hidden="true" />
          </div>
          <div className="text-xs space-y-1.5">
            <p className="font-bold text-amber-950 text-sm flex items-center gap-1.5">
              Important Medical Disclaimer — Demonstration Use Only
            </p>
            <p className="text-amber-900 leading-relaxed max-w-3xl">
              <strong>HealthTrack AI</strong> is an illustrative demonstration based on a <strong>mock dataset</strong>.
              Results are illustrative, <strong>are not medical advice</strong>, and <strong>must not be used to diagnose or treat a condition</strong>.
              This model is <strong>not clinically validated</strong>. If you believe you are experiencing a medical emergency,
              immediately call your local emergency services (e.g. 911 / 112) or go to the nearest emergency department.
            </p>
          </div>
        </div>

        <div className="shrink-0 self-start sm:self-center bg-white px-3 py-2 rounded-xl border border-amber-200/80 text-amber-900 text-xs font-semibold flex items-center gap-2 shadow-2xs">
          <PhoneCall className="h-4 w-4 text-rose-600" />
          <span>Emergency: Call 911 / 112</span>
        </div>
      </div>
    </aside>
  );
};
