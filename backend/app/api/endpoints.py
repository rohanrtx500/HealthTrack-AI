"""
FastAPI route endpoints for predictions, symptom catalog, and health checks.
"""

import logging
from fastapi import APIRouter, HTTPException, status
from backend.app.ml.model import predictor
from backend.app.schemas.prediction import (
    PredictionRequest,
    PredictionResponse,
    SymptomsCatalogResponse,
    HealthStatusResponse,
)

logger = logging.getLogger("healthtrack.api")
router = APIRouter(prefix="/api", tags=["HealthTrack AI API"])


@router.get("/health", response_model=HealthStatusResponse)
async def health_check():
    """Health check endpoint to verify backend and ML model readiness."""
    is_loaded = predictor._bundle is not None
    return HealthStatusResponse(
        status="healthy",
        model_loaded=is_loaded,
        version="1.0.0"
    )


@router.get("/symptoms", response_model=SymptomsCatalogResponse)
async def get_symptoms_catalog():
    """Returns curated symptoms extracted from the mock dataset for frontend chips/autocomplete."""
    catalog = predictor.catalog
    return SymptomsCatalogResponse(
        symptoms=catalog,
        total=len(catalog)
    )


@router.post(
    "/predict",
    response_model=PredictionResponse,
    status_code=status.HTTP_200_OK,
    responses={
        400: {"description": "Invalid symptom submission (e.g. empty symptoms)"},
        422: {"description": "Unable to produce predictions from input"},
        500: {"description": "Internal prediction failure handled safely"}
    }
)
async def predict_conditions(payload: PredictionRequest):
    """
    Predict top potential health conditions from submitted symptoms.
    Validates input, calls ML engine, returns top >=3 sorted predictions with confidence scores.
    """
    try:
        result = predictor.predict(payload.symptoms)
        return PredictionResponse(
            submitted_symptoms=result.submitted_symptoms,
            predictions=[p.model_dump() for p in result.predictions],
            disclaimer=result.disclaimer,
            model_confidence_label=result.model_confidence_label,
            is_mock_data=result.is_mock_data
        )
    except ValueError as ve:
        # Handles empty/invalid symptoms
        logger.warning(f"Validation error during prediction: {ve}")
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(ve)
        )
    except RuntimeError as re:
        # Handles inability to predict (e.g., completely out-of-vocabulary or model issue)
        logger.warning(f"Prediction runtime error: {re}")
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail=str(re)
        )
    except Exception as exc:
        # Graceful failure: NEVER expose stack trace to user
        logger.error(f"Unexpected prediction failure: {exc}", exc_info=True)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Unable to predict conditions at this time"
        )
