@echo off
echo ===================================================
echo Starting HealthTrack AI Backend (FastAPI + uvicorn)
echo ===================================================

cd /d "%~dp0"
if exist .venv\Scripts\python.exe (
    set "PYTHON_CMD=.venv\Scripts\python.exe"
) else (
    set "PYTHON_CMD=python"
)

echo Using Python: %PYTHON_CMD%
%PYTHON_CMD% -m uvicorn backend.app.main:app --host 127.0.0.1 --port 8000 --reload
pause
