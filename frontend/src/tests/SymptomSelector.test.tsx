import { render, screen, fireEvent, within } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { SymptomSelector } from '../components/SymptomSelector';

describe('SymptomSelector Component', () => {
  const defaultProps = {
    selectedSymptoms: [],
    availableCatalog: ['fever', 'headache', 'cough', 'fatigue'],
    isLoading: false,
    validationError: null,
    onAddSymptom: vi.fn(),
    onRemoveSymptom: vi.fn(),
    onClearSymptoms: vi.fn(),
    onSubmit: vi.fn(),
    setValidationError: vi.fn(),
  };

  it('renders input field and quick suggestion chips', () => {
    render(<SymptomSelector {...defaultProps} />);
    expect(screen.getByPlaceholderText(/e.g. fever/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /predict potential health conditions/i })).toBeInTheDocument();
  });

  it('shows exact error text "Please enter at least one symptom" when submitting with empty symptoms', () => {
    const setValidationErrorMock = vi.fn();
    const onSubmitMock = vi.fn();

    render(
      <SymptomSelector
        {...defaultProps}
        selectedSymptoms={[]}
        onSubmit={onSubmitMock}
        setValidationError={setValidationErrorMock}
      />
    );

    const submitBtn = screen.getByRole('button', { name: /predict potential health conditions/i });
    fireEvent.click(submitBtn);

    // Must call setValidationError with exact message
    expect(setValidationErrorMock).toHaveBeenCalledWith('Please enter at least one symptom');
    // Must NOT call prediction endpoint / onSubmit
    expect(onSubmitMock).not.toHaveBeenCalled();
  });

  it('displays validation error alert when validationError prop is provided', () => {
    render(
      <SymptomSelector
        {...defaultProps}
        validationError="Please enter at least one symptom"
      />
    );
    expect(screen.getByRole('alert')).toHaveTextContent('Please enter at least one symptom');
  });

  it('adds symptom when clicking on a quick suggestion chip', () => {
    const onAddSymptomMock = vi.fn();
    render(
      <SymptomSelector
        {...defaultProps}
        onAddSymptom={onAddSymptomMock}
      />
    );

    const chip = screen.getByRole('button', { name: /\+ fever/i });
    fireEvent.click(chip);
    expect(onAddSymptomMock).toHaveBeenCalledWith('fever');
  });

  it('renders selected symptoms badges and triggers remove callback', () => {
    const onRemoveSymptomMock = vi.fn();
    render(
      <SymptomSelector
        {...defaultProps}
        selectedSymptoms={['fever', 'headache']}
        onRemoveSymptom={onRemoveSymptomMock}
      />
    );

    const selectedRegion = screen.getByLabelText('Selected symptoms list');
    expect(within(selectedRegion).getByText('fever')).toBeInTheDocument();
    expect(within(selectedRegion).getByText('headache')).toBeInTheDocument();

    const removeBtn = screen.getByLabelText('Remove fever');
    fireEvent.click(removeBtn);
    expect(onRemoveSymptomMock).toHaveBeenCalledWith('fever');
  });
});
