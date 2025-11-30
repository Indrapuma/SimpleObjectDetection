# Object Detection Viewer

A small project that demonstrates object detection using YOLOv8 with a FastAPI backend and a Vite + React frontend.

## Overview
- Backend: FastAPI + Ultralytics YOLOv8 for inference.
- Frontend: Vite + React (TypeScript) UI to upload images, view camera feed, and display detection bounding boxes.

## Repository Structure
```
object_detection/
├─ backend/           # FastAPI app (main.py)
├─ frontend/          # Vite + React frontend
├─ README.md
└─ .gitignore
```

## Prerequisites
- Windows PowerShell (examples below use PowerShell)
- Node.js (recommended 16+) and npm
- Python 3.10+ and virtual environment support
- Optional GPU drivers if you want GPU-accelerated YOLO inference

## Backend (FastAPI)
1. Open a PowerShell in `backend`:
```powershell
cd D:\portfolio\object_detection\backend
python -m venv .venv
.\.venv\Scripts\Activate
```
2. Install required Python packages (example):
```powershell
pip install fastapi uvicorn ultralytics pillow python-multipart
```
If you have a `requirements.txt` you can instead run:
```powershell
pip install -r requirements.txt
```

3. Run the backend server:
```powershell
uvicorn main:app --reload --port 8000
```
- The API should be available at `http://localhost:8000`.
- The inference endpoint in the provided code is `/inference` (POST multipart/form-data with key `file`).
- CORS is enabled (`allow_origins=["*"]`) by the example, so the frontend (running on a different port) can call it.

## Frontend (Vite + React)
1. Install dependencies and run dev server:
```powershell
cd D:\portfolio\object_detection\frontend
npm install
npm run dev
```
2. Open the Vite URL (usually `http://localhost:5173`) in your browser.
3. Select `Image` or `Camera`, upload an image or allow camera, then click `Run Detection`.

Notes:
- The frontend expects backend detections to include bounding boxes in pixel coordinates: `bbox: { x_min, y_min, x_max, y_max }`. The app converts those to percent relative to the image size before rendering boxes.
- If your backend returns percentages already, you may need to adjust the conversion logic in the frontend.

## Troubleshooting
- If `npm install` fails: try removing `node_modules` and `package-lock.json`, then reinstall.
- If FastAPI raises `ValidationError` about fields, ensure the frontend and backend agree on detection field names (e.g., `class_label`, `confidence`, `bbox` keys).
- For file upload errors, ensure `python-multipart` is installed in the backend environment.

## Developer tips
- To test quickly without a running backend, the frontend contains a mock detection generator (used when no backend is available).
- If bounding boxes appear misaligned, confirm whether the frontend maps pixel bbox -> percent and that the preview component uses the displayed image dimensions (not intrinsic) when drawing overlays.

If you want, I can also:
- Add a `requirements.txt` for the backend.
- Add `@types/react` devDependencies and a TypeScript configuration for the frontend.
- Add a small script to download YOLO weights automatically (if you want to keep weights out of source control).

---
Generated README — adjust project-specific commands or dependency versions as needed.
