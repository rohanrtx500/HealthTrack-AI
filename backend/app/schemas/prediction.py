"""
Pydantic schemas for request validation and response serialization.
"""

from datetime import datetime, timezone
from typing import List, Optional
from pydantic import BaseModel, Field, field_validator


class PredictionRequest(BaseModel):
    symptoms: List[str] = Field(
        ...,
        description="List of symptom names or descriptions provided by the user."
    )

    @field_validator("symptoms")
    @classmethod
    def validate_symptoms(cls, v: List[str]) -> List[str]:
        if not v:
            raise ValueError("Please enter at least one symptom")
        cleaned = [item.strip() for item in v if isinstance(item, str) and item.strip()]
        if not cleaned:
            raise ValueError("Please enter at least one symptom")
        return cleaned


class ConditionScoreSchema(BaseModel):
    condition: str
    confidence_score: float = Field(..., description="Model confidence score between 0.0 and 1.0")
    percentage: float = Field(..., description="Confidence score displayed as a percentage")
    rank: int


class PredictionResponse(BaseModel):
    submitted_symptoms: List[str]
    predictions: List[ConditionScoreSchema]
    timestamp: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())
    model_confidence_label: str = "model confidence score"
    is_mock_data: bool = True
    disclaimer: str = (
        "Demonstration model trained on mock data. Illustrative purposes only. "
        "Not a clinical diagnostic tool or medical advice."
    )


class SymptomsCatalogResponse(BaseModel):
    symptoms: List[str]
    total: int


class HealthStatusResponse(BaseModel):
    status: str
    model_loaded: bool
    version: str
