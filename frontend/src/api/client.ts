import { PredictionResponse, SymptomsCatalogResponse, HealthStatusResponse } from '../types';

const BASE_URL = import.meta.env.VITE_API_URL || '';

export async function fetchHealth(): Promise<HealthStatusResponse> {
  try {
    const res = await fetch(`${BASE_URL}/api/health`);
    if (!res.ok) throw new Error('Health check failed');
    return await res.json();
  } catch (err) {
    return { status: 'offline', model_loaded: false, version: '1.0.0' };
  }
}

export async function fetchSymptomsCatalog(): Promise<string[]> {
  try {
    const res = await fetch(`${BASE_URL}/api/symptoms`);
    if (!res.ok) return [];
    const data: SymptomsCatalogResponse = await res.json();
    return data.symptoms || [];
  } catch (err) {
    console.warn('Failed to fetch symptoms catalog', err);
    return [];
  }
}

export async function predictConditions(symptoms: string[]): Promise<PredictionResponse> {
  // Client-side guard against empty calls
  if (!symptoms || symptoms.length === 0 || symptoms.every(s => !s.trim())) {
    throw new Error('Please enter at least one symptom');
  }

  let res: Response;
  try {
    res = await fetch(`${BASE_URL}/api/predict`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ symptoms }),
    });
  } catch (networkErr) {
    throw new Error('Unable to predict conditions at this time');
  }

  if (!res.ok) {
    let errorDetail = 'Unable to predict conditions at this time';
    try {
      const errJson = await res.json();
      if (errJson && errJson.detail) {
        errorDetail = errJson.detail;
      }
    } catch {
      // Fallback to default message
    }
    throw new Error(errorDetail);
  }

  return await res.json();
}
