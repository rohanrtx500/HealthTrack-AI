"""
Prediction engine for HealthTrack AI.
Loads the trained pipeline and provides inference with confidence scores and safety guardrails.
"""

from pathlib import Path
from typing import Optional
import joblib
import numpy as np
from pydantic import BaseModel


MODEL_PATH = Path(__file__).resolve().parent.parent.parent / "models" / "symptom_model.joblib"


class ConditionScore(BaseModel):
    condition: str
    confidence_score: float  # Value between 0.0 and 1.0 (labeled as model confidence score)
    percentage: float        # Formatted percentage for convenient display (e.g. 78.5%)
    rank: int


class PredictionResult(BaseModel):
    submitted_symptoms: list[str]
    predictions: list[ConditionScore]
    model_confidence_label: str = "model confidence score"
    is_mock_data: bool = True
    disclaimer: str = (
        "These results are illustrative suggestions generated from a mock dataset using a demonstration "
        "machine learning model. They do NOT constitute medical advice, diagnosis, or clinical evaluation."
    )


class SymptomPredictor:
    def __init__(self, model_path: Path = MODEL_PATH):
        self.model_path = model_path
        self._bundle: Optional[dict] = None
        self._load_model()

    def _load_model(self) -> None:
        if not self.model_path.exists():
            # If not yet trained on disk, train now
            from backend.app.ml.train import train_and_save_model
            self._bundle = train_and_save_model()
        else:
            self._bundle = joblib.load(self.model_path)

    @property
    def catalog(self) -> list[str]:
        if self._bundle and "symptoms_catalog" in self._bundle:
            return self._bundle["symptoms_catalog"]
        return []

    @property
    def conditions(self) -> list[str]:
        if self._bundle and "classes" in self._bundle:
            return self._bundle["classes"]
        return []

    def predict(self, symptoms: list[str], top_k: int = 3) -> PredictionResult:
        """
        Generate condition predictions for a list of symptoms.
        Returns top_k conditions sorted by confidence score descending.
        At least 3 results are returned when predictions are available.
        """
        if not symptoms:
            raise ValueError("Please enter at least one symptom")

        # Sanitize symptoms
        cleaned_tokens = [s.strip().lower() for s in symptoms if s and s.strip()]
        if not cleaned_tokens:
            raise ValueError("Please enter at least one symptom")

        if not self._bundle or "model" not in self._bundle:
            raise RuntimeError("Unable to predict conditions at this time")

        model = self._bundle["model"]
        classes = model.classes_

        # Prepare input string representation (comma-separated tokens)
        input_text = ", ".join(cleaned_tokens)

        # Get probability vector
        try:
            probabilities = model.predict_proba([input_text])[0]
        except Exception:
            raise RuntimeError("Unable to predict conditions at this time")

        # Check if vectorizer found any vocabulary tokens or if max probability is effectively 0 / invalid
        # If all features are 0 (completely out of vocabulary tokens like 'xyz123abc' only),
        # TF-IDF outputs an all-zero vector which produces uniform prior probabilities.
        # But if the user provides completely unrecognizable gibberish, we can check if any token matches
        tfidf_step = model.named_steps["tfidf"]
        feature_matrix = tfidf_step.transform([input_text])
        if feature_matrix.nnz == 0:
            # No recognized symptom terms found in input
            raise RuntimeError("Unable to predict conditions at this time")

        # Sort indices descending by probability
        sorted_indices = np.argsort(probabilities)[::-1]

        # Ensure at least 3 results (or min(len(classes), max(3, top_k)))
        k = max(3, top_k)
        top_indices = sorted_indices[:k]

        predictions: list[ConditionScore] = []
        for rank, idx in enumerate(top_indices, start=1):
            score = float(probabilities[idx])
            condition_name = str(classes[idx])
            predictions.append(
                ConditionScore(
                    condition=condition_name,
                    confidence_score=round(score, 4),
                    percentage=round(score * 100, 1),
                    rank=rank,
                )
            )

        return PredictionResult(
            submitted_symptoms=cleaned_tokens,
            predictions=predictions,
            model_confidence_label="model confidence score",
            is_mock_data=True,
        )


# Singleton instance for fast API inference
predictor = SymptomPredictor()
