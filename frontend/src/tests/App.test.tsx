import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import App from '../App';
import * as apiClient from '../api/client';
import { PredictionResponse } from '../types';

describe('App Component End-to-End Integration Tests', () => {
  const mockPredictionResponse: PredictionResponse = {
    submitted_symptoms: ['fever', 'cough'],
    predictions: [
      { condition: 'Common Cold', confidence_score: 0.65, percentage: 65.0, rank: 1 },
      { condition: 'Influenza (Flu)', confidence_score: 0.25, percentage: 25.0, rank: 2 },
      { condition: 'Acute Bronchitis', confidence_score: 0.10, percentage: 10.0, rank: 3 },
    ],
    timestamp: '2026-11-28T18:00:00Z',
    model_confidence_label: 'model confidence score',
    is_mock_data: true,
    disclaimer: 'Illustrative mock data demonstration only. Not medical advice.',
  };

  beforeEach(() => {
    vi.restoreAllMocks();
    vi.spyOn(apiClient, 'fetchHealth').mockResolvedValue({
      status: 'healthy',
      model_loaded: true,
      version: '1.0.0',
    });
    vi.spyOn(apiClient, 'fetchSymptomsCatalog').mockResolvedValue([
      'fever',
      'cough',
      'headache',
      'fatigue',
    ]);
  });

  it('renders header, hero section, and initial input form', async () => {
    render(<App />);

    expect(screen.getAllByText(/HealthTrack/i)[0]).toBeInTheDocument();
    expect(screen.getByText(/Intelligent Symptom Analysis/i)).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: /predict potential health conditions/i })
    ).toBeInTheDocument();
  });

  it('shows exact error "Please enter at least one symptom" when user submits without symptoms', async () => {
    const predictSpy = vi.spyOn(apiClient, 'predictConditions');
    render(<App />);

    const submitBtn = screen.getByRole('button', { name: /predict potential health conditions/i });
    fireEvent.click(submitBtn);

    expect(await screen.findByText('Please enter at least one symptom')).toBeInTheDocument();
    expect(predictSpy).not.toHaveBeenCalled();
  });

  it('renders at least 3 prediction results with model confidence scores on successful submission', async () => {
    vi.spyOn(apiClient, 'predictConditions').mockResolvedValue(mockPredictionResponse);
    render(<App />);

    // Select 'fever'
    const feverChip = await screen.findByRole('button', { name: /\+ fever/i });
    fireEvent.click(feverChip);

    // Click submit
    const submitBtn = screen.getByRole('button', { name: /predict potential health conditions/i });
    fireEvent.click(submitBtn);

    // Verify prediction results card
    expect(await screen.findByText('Prediction Results')).toBeInTheDocument();
    expect(screen.getByText('Common Cold')).toBeInTheDocument();
    expect(screen.getByText('Influenza (Flu)')).toBeInTheDocument();
    expect(screen.getByText('Acute Bronchitis')).toBeInTheDocument();

    // Verify at least 3 results
    const listItems = screen.getAllByRole('listitem');
    expect(listItems.length).toBeGreaterThanOrEqual(3);

    // Verify model confidence label
    expect(screen.getAllByText(/model confidence score/i).length).toBeGreaterThan(0);
    expect(screen.getByText('65%')).toBeInTheDocument();
  });

  it('shows exact error "Unable to predict conditions at this time" when prediction fails', async () => {
    vi.spyOn(apiClient, 'predictConditions').mockRejectedValue(
      new Error('Unable to predict conditions at this time')
    );
    render(<App />);

    const feverChip = await screen.findByRole('button', { name: /\+ fever/i });
    fireEvent.click(feverChip);

    const submitBtn = screen.getByRole('button', { name: /predict potential health conditions/i });
    fireEvent.click(submitBtn);

    expect(await screen.findByText('Unable to predict conditions at this time')).toBeInTheDocument();
  });

  it('opens save modal and allows exporting results', async () => {
    vi.spyOn(apiClient, 'predictConditions').mockResolvedValue(mockPredictionResponse);
    render(<App />);

    const feverChip = await screen.findByRole('button', { name: /\+ fever/i });
    fireEvent.click(feverChip);

    const submitBtn = screen.getByRole('button', { name: /predict potential health conditions/i });
    fireEvent.click(submitBtn);

    const saveBtn = await screen.findByRole('button', { name: /save \/ export results/i });
    fireEvent.click(saveBtn);

    expect(screen.getByText('Export Patient Triage Report')).toBeInTheDocument();
    expect(screen.getByText('Print / PDF')).toBeInTheDocument();
    expect(screen.getByText('Download JSON')).toBeInTheDocument();
    expect(screen.getByText('Download CSV')).toBeInTheDocument();
  });
});
