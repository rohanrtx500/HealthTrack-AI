"""
Model training pipeline for HealthTrack AI.
Trains a scikit-learn text classification pipeline on a mock symptom-condition dataset.
"""

import os
from pathlib import Path
import joblib
import pandas as pd
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.pipeline import Pipeline
from sklearn.model_selection import StratifiedKFold, cross_val_score


DATA_DIR = Path(__file__).resolve().parent.parent.parent / "data"
MODELS_DIR = Path(__file__).resolve().parent.parent.parent / "models"
DATASET_PATH = DATA_DIR / "mock_symptoms_dataset.csv"
MODEL_PATH = MODELS_DIR / "symptom_model.joblib"


def load_dataset(csv_path: Path = DATASET_PATH) -> pd.DataFrame:
    """Load and validate the mock dataset."""
    if not csv_path.exists():
        raise FileNotFoundError(f"Mock dataset not found at {csv_path}")
    df = pd.read_csv(csv_path)
    df["symptoms"] = df["symptoms"].astype(str).str.strip().str.lower()
    df["condition"] = df["condition"].astype(str).str.strip()
    return df


def extract_symptoms_catalog(df: pd.DataFrame) -> list[str]:
    """Extract unique individual symptoms from the dataset for UI selection."""
    all_symptoms = set()
    for row in df["symptoms"]:
        tokens = [s.strip().lower() for s in row.split(",") if s.strip()]
        all_symptoms.update(tokens)
    return sorted(list(all_symptoms))


def build_pipeline() -> Pipeline:
    """Build scikit-learn TF-IDF + LogisticRegression classification pipeline."""
    return Pipeline([
        (
            "tfidf",
            TfidfVectorizer(
                ngram_range=(1, 2),
                token_pattern=r"(?u)\b[\w-]+\b",
                sublinear_tf=True
            ),
        ),
        (
            "classifier",
            LogisticRegression(
                C=2.0,
                max_iter=1000,
                random_state=42,
                solver="lbfgs"
            ),
        ),
    ])


def train_and_save_model() -> dict:
    """Train model on mock dataset and persist to disk with metadata."""
    df = load_dataset()
    X = df["symptoms"]
    y = df["condition"]

    catalog = extract_symptoms_catalog(df)
    unique_conditions = sorted(y.unique().tolist())

    pipeline = build_pipeline()

    # Stratified cross-validation to inspect training stability
    cv = StratifiedKFold(n_splits=3, shuffle=True, random_state=42)
    scores = cross_val_score(pipeline, X, y, cv=cv, scoring="accuracy")
    mean_cv_acc = float(scores.mean())

    # Fit on all available mock data for production inference
    pipeline.fit(X, y)

    MODELS_DIR.mkdir(parents=True, exist_ok=True)
    payload = {
        "model": pipeline,
        "classes": unique_conditions,
        "symptoms_catalog": catalog,
        "metadata": {
            "model_type": "TF-IDF + Multinomial Logistic Regression",
            "dataset_samples": len(df),
            "num_conditions": len(unique_conditions),
            "cv_accuracy_mean": mean_cv_acc,
            "is_mock_data": True,
            "disclaimer": "This model is trained solely on mock illustrative data for demonstration purposes."
        }
    }

    joblib.dump(payload, MODEL_PATH)
    print(f"Model successfully trained and saved to {MODEL_PATH}")
    print(f"Loaded {len(df)} samples across {len(unique_conditions)} conditions.")
    print(f"Mean 3-fold CV Accuracy: {mean_cv_acc:.3f}")
    return payload


if __name__ == "__main__":
    train_and_save_model()
