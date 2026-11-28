"""
API integration and contract tests for HealthTrack AI FastAPI endpoints.
"""

import json
from unittest.mock import patch
from fastapi.testclient import TestClient
from backend.app.main import app

client = TestClient(app)


def test_health_endpoint():
    """Verify health endpoint returns operational status and model readiness."""
    response = client.get("/api/health")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "healthy"
    assert data["model_loaded"] is True
    assert data["version"] == "1.0.0"


def test_symptoms_catalog_endpoint():
    """Verify catalog endpoint returns available mock dataset symptoms."""
    response = client.get("/api/symptoms")
    assert response.status_code == 200
    data = response.json()
    assert "symptoms" in data
    assert data["total"] > 0
    assert isinstance(data["symptoms"], list)


def test_empty_symptom_submission_exact_error():
    """Empty symptom submission must return exact error: 'Please enter at least one symptom'."""
    response = client.post("/api/predict", json={"symptoms": []})
    assert response.status_code == 400
    data = response.json()
    assert data.get("detail") == "Please enter at least one symptom"


def test_whitespace_symptom_submission_exact_error():
    """Whitespace-only symptom submission must return exact error: 'Please enter at least one symptom'."""
    response = client.post("/api/predict", json={"symptoms": ["   ", ""]})
    assert response.status_code == 400
    data = response.json()
    assert data.get("detail") == "Please enter at least one symptom"


def test_missing_body_symptom_exact_error():
    """Missing symptoms field in request body returns exact error: 'Please enter at least one symptom'."""
    response = client.post("/api/predict", json={})
    assert response.status_code == 400
    data = response.json()
    assert data.get("detail") == "Please enter at least one symptom"


def test_successful_prediction_output():
    """Successful prediction must return at least 3 conditions sorted descending with confidence scores."""
    response = client.post("/api/predict", json={"symptoms": ["fever", "cough", "sore throat"]})
    assert response.status_code == 200
    data = response.json()

    assert "submitted_symptoms" in data
    assert "fever" in data["submitted_symptoms"]
    assert "predictions" in data

    predictions = data["predictions"]
    # Must show at least 3 potential conditions
    assert len(predictions) >= 3

    # Check model confidence label requirement
    assert data.get("model_confidence_label") == "model confidence score"
    assert "mock" in data.get("disclaimer", "").lower()

    # Scores must be sorted from highest to lowest
    scores = [p["confidence_score"] for p in predictions]
    assert scores == sorted(scores, reverse=True)

    for p in predictions:
        assert "condition" in p
        assert "confidence_score" in p
        assert 0.0 <= p["confidence_score"] <= 1.0


def test_unrecognized_symptoms_exact_error():
    """Unrecognized symptoms must return exact error: 'Unable to predict conditions at this time'."""
    response = client.post("/api/predict", json={"symptoms": ["completely_unrecognized_fake_token_12345"]})
    assert response.status_code == 422
    data = response.json()
    assert data.get("detail") == "Unable to predict conditions at this time"


def test_unexpected_exception_handles_gracefully_without_stacktrace():
    """Unexpected internal error must fail gracefully with exact error without leaking stack traces."""
    with patch("backend.app.api.endpoints.predictor.predict", side_effect=Exception("Database or memory crash")):
        response = client.post("/api/predict", json={"symptoms": ["fever"]})
        assert response.status_code == 500
        data = response.json()
        assert data.get("detail") == "Unable to predict conditions at this time"
        assert "Traceback" not in response.text
        assert "Database or memory crash" not in response.text


def test_save_results_data_format_contract():
    """Verify saved results structure contains submitted symptoms, timestamp, suggestions, and scores."""
    response = client.post("/api/predict", json={"symptoms": ["headache", "nausea"]})
    assert response.status_code == 200
    data = response.json()

    # Verify export payload fields meet requirement:
    # "Include submitted symptoms, timestamp, model-generated suggestions, and confidence scores.
    # Do not save or request real personal health information."
    export_payload = {
        "timestamp": data["timestamp"],
        "submitted_symptoms": data["submitted_symptoms"],
        "model_confidence_label": data["model_confidence_label"],
        "predictions": data["predictions"],
        "is_mock_data": data["is_mock_data"],
        "disclaimer": data["disclaimer"]
    }
    json_export = json.dumps(export_payload)
    parsed = json.loads(json_export)

    assert "timestamp" in parsed
    assert "submitted_symptoms" in parsed
    assert "predictions" in parsed
    assert len(parsed["predictions"]) >= 3
    for pred in parsed["predictions"]:
        assert "condition" in pred
        assert "confidence_score" in pred
