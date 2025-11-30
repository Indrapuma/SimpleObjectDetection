from typing import List
from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from ultralytics import YOLO
from pydantic import BaseModel
from PIL import Image
import io

app = FastAPI(
    title="Object Detection API",
    description="An API for object detection using YOLOv8",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Adjust as needed for security
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
    # Add any middleware here if needed
)



model = YOLO("yolov8n.pt")  # load a pretrained model (recommended for training)
# results = model.predict(source="https://ultralytics.com/images/bus.jpg")

# print(results)  # predict on an image

class BBox(BaseModel):
    x_min: float
    y_min: float
    x_max: float
    y_max: float

class Detection(BaseModel):
    class_id: int
    class_label: str
    confidence: float
    bbox: BBox

class InferenceResponse(BaseModel):
    detections: list[Detection]

@app.get("/")
def root():
    return {"message": "Object Detection API is running."}

@app.post("/inference", response_model=InferenceResponse)
async def inference_image(file: UploadFile = File(...)):
    if file.content_type not in ["image/jpeg", "image/png", "image/jpg"]:
        raise HTTPException(status_code=400, detail="Invalid image format. Only JPEG, JPG and PNG are supported.")

    try:
        contents = await file.read()
        image = Image.open(io.BytesIO(contents)).convert("RGB")
        width_image, height_image = image.size
    except Exception as e:
        raise HTTPException(status_code=400, detail="Failed to read image file.")
    
    try:
        results = model(image)
    except Exception as e:
        raise HTTPException(status_code=500, detail="Model inference failed: {e}")
    
    detections: List[Detection] = []

    if len(results) > 0:
        result = results[0]
        boxes = result.boxes
        if boxes is not None:
            xyxy = boxes.xyxy.tolist()
            confs = boxes.conf.tolist()
            clss = boxes.cls.tolist()

            names = result.names

            for i, (bbox_coords, conf, cls_id) in enumerate(zip(xyxy, confs, clss)):
                x_min, y_min, x_max, y_max = bbox_coords

                x_min = max(0, min(x_min, width_image))
                y_min = max(0, min(y_min, height_image))
                x_max = max(0, min(x_max, width_image))
                y_max = max(0, min(y_max, height_image))
                
                label = names.get(int(cls_id), f"Class {int(cls_id)}")

                det = Detection(
                    class_id=i,
                    class_label=label,
                    confidence=conf,
                    bbox=BBox(
                        x_min=float(x_min),
                        y_min=float(y_min),
                        x_max=float(x_max),
                        y_max=float(y_max)
                    ),
                )
                detections.append(det)

    return InferenceResponse(detections=detections)