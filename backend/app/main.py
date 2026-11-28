"""
Main FastAPI Application entry point for HealthTrack AI.
Includes CORS configuration, structured routing, and customized exception handlers.
"""

from fastapi import FastAPI, Request, status
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from backend.app.api.endpoints import router as api_router

app = FastAPI(
    title="HealthTrack AI - Symptom Prediction API",
    description=(
        "Demonstration ML-driven health condition suggestions based on a mock dataset. "
        "Strictly illustrative; not clinical or diagnostic advice."
    ),
    version="1.0.0"
)

# CORS configuration to support local development with React/Vite
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "*"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.exception_handler(RequestValidationError)
async def validation_exception_handler(request: Request, exc: RequestValidationError):
    """
    Ensure the exact error text 'Please enter at least one symptom'
    is returned when symptoms are empty or invalid.
    """
    for err in exc.errors():
        msg = err.get("msg", "")
        if "Please enter at least one symptom" in msg:
            return JSONResponse(
                status_code=status.HTTP_400_BAD_REQUEST,
                content={"detail": "Please enter at least one symptom"}
            )
    # Default fallback for other malformed body structures
    return JSONResponse(
        status_code=status.HTTP_400_BAD_REQUEST,
        content={"detail": "Please enter at least one symptom"}
    )


app.include_router(api_router)


@app.get("/")
async def root():
    return {
        "app": "HealthTrack AI",
        "status": "operational",
        "docs": "/docs",
        "disclaimer": "Demonstration tool using mock data. Not medical advice."
    }
