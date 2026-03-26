import random
import cv2
import uvicorn
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

import config
from core.detector import VehicleDetector
from core.zone_manager import ZoneManager
app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"],
    allow_methods=["*"],
    allow_headers=["*"],
)


def get_prediction_from_video():
    cap = cv2.VideoCapture(config.VIDEO_SOURCE)

    if not cap.isOpened():
        return {"vehicles": 0, "congestion": "NONE", "avgWait": 0,"lanes": {}}

    zone_mgr = ZoneManager()
    total_frames = int(cap.get(cv2.CAP_PROP_FRAME_COUNT) or 300)
    start_frame  = random.randint(0, max(0, total_frames - 60))
    cap.set(cv2.CAP_PROP_POS_FRAMES, start_frame)

    detector         = VehicleDetector()
    frame_count      = 0
    total_detections = 0
    sample_count     = 0
    SAMPLE_EVERY     = 5

    while frame_count < 60:
        ret, frame = cap.read()
        if not ret:
            break

        frame_count += 1
        if frame_count % SAMPLE_EVERY == 0:
            # ⚡ FIX: resize 4K frame down to 1280x720 before YOLO inference.
            # Without this, a 3840x2160 frame takes ~10x longer to process
            # and the request times out before returning any data.
            frame = cv2.resize(frame, (config.FRAME_WIDTH, config.FRAME_HEIGHT))

            detections        = detector.detect(frame)
            zone_mgr.update(detections)
            total_detections += len(detections)
            sample_count     += 1

    cap.release()

    vehicle_count = round(total_detections / sample_count) if sample_count > 0 else 0
    congestion    = "HIGH" if vehicle_count >= 50 else "MEDIUM" if vehicle_count >= 20 else "LOW"
    total_vehicles = sum(zone_mgr.cumulative_counts.values())

    return {
        "vehicles":   vehicle_count,
        "congestion": congestion,
        "avgWait":    int(vehicle_count * 0.5),
         "lanes": dict(zone_mgr.cumulative_counts)
    }


@app.get("/")
def home():
    return {"message": "ML API running"}


@app.post("/run-model")
def run_model():
    try:
        data = get_prediction_from_video()
        return {"status": "success", "data": data}
    except Exception as e:
        return {"status": "error", "message": str(e)}


if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000)