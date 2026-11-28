"""
Unit tests for the HealthTrack AI ML pipeline and SymptomPredictor.
"""

import pytest
from backend.app.ml.model import SymptomPredictor


@pytest.fixture
def predictor():
    return SymptomPredictor()


def test_empty_symptom_raises_exact_error(predictor):
    """Empty symptoms list must raise exact error: 'Please enter at least one symptom'."""
    with pytest.raises(ValueError) as excinfo:
        predictor.predict([])
    assert str(excinfo.value) == "Please enter at least one symptom"


def test_whitespace_symptom_raises_exact_error(predictor):
    """Whitespace-only symptoms must raise exact error: 'Please enter at least one symptom'."""
    with pytest.raises(ValueError) as excinfo:
        predictor.predict(["   ", ""])
    assert str(excinfo.value) == "Please enter at least one symptom"


def test_successful_prediction_outputs_confidence_scores(predictor):
    """Valid symptoms should yield predictions with confidence scores."""
    result = predictor.predict(["fever", "cough", "fatigue"])
    assert len(result.predictions) >= 3
    assert result.model_confidence_label == "model confidence score"
    assert result.is_mock_data is True

    # Scores must be between 0.0 and 1.0
    for pred in result.predictions:
        assert 0.0 <= pred.confidence_score <= 1.0
        assert 0.0 <= pred.percentage <= 100.0
        assert isinstance(pred.condition, str)
        assert len(pred.condition) > 0


def test_at_least_three_results_sorted_descending(predictor):
    """Predictions must return at least 3 conditions sorted highest to lowest score."""
    result = predictor.predict(["throbbing headache", "nausea", "light sensitivity"])
    assert len(result.predictions) >= 3

    # Check sorted descending
    scores = [p.confidence_score for p in result.predictions]
    assert scores == sorted(scores, reverse=True)


def test_unrecognized_input_raises_unable_to_predict(predictor):
    """Completely out-of-vocabulary input must raise exact error: 'Unable to predict conditions at this time'."""
    with pytest.raises(RuntimeError) as excinfo:
        predictor.predict(["nonexistentsymptom999xyz", "randomgibberish404"])
    assert str(excinfo.value) == "Unable to predict conditions at this time"


def test_catalog_extraction(predictor):
    """Catalog should expose non-empty list of available symptoms."""
    catalog = predictor.catalog
    assert isinstance(catalog, list)
    assert len(catalog) > 10
    assert "fever" in catalog or any("fever" in s for s in catalog)
