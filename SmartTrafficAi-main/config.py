"""
SmartTrafficAI — Configuration
"""

"""
SmartTrafficAI — Configuration
"""

import os

# ─── VIDEO SOURCE ──────────────────────────────────────────────────────────────
# ✅ Paste your full video path here:
VIDEO_SOURCE = r"C:\Users\Manav\Desktop\Project\SmartTrafficAi-main\14552311-hd_1920_1080_50fps.mp4"

# ⚡ Your video is 4K (3840x2160) — resize it down so YOLO runs fast enough
# to return data before the request times out. 1280x720 is the sweet spot.
FRAME_WIDTH  = 1280
FRAME_HEIGHT = 720
FPS_TARGET   = 29   # matched to your video's actual FPS

# ─── YOLO MODEL ────────────────────────────────────────────────────────────────
YOLO_MODEL      = "yolov8n.pt"
YOLO_CONFIDENCE = 0.45
YOLO_IOU        = 0.45

VEHICLE_CLASSES = {
    2: "car",
    3: "motorcycle",
    5: "bus",
    7: "truck",
    0: "person",
}

EMERGENCY_CLASSES = [2, 5, 7]

# ─── LANE / ZONE DEFINITIONS ───────────────────────────────────────────────────
LANE_ZONES = {
    "North": [(160, 50),  (520, 50),  (520, 340), (160, 340)],
    "South": [(160, 380), (520, 380), (520, 670), (160, 670)],
    "East":  [(560, 180), (880, 180), (880, 540), (560, 540)],
    "West":  [(880, 180), (1200, 180),(1200, 540),(880, 540)],
}

COUNT_LINES = {
    "North": ("horizontal", 300),
    "South": ("horizontal", 420),
    "East":  ("vertical",   600),
    "West":  ("vertical",   880),
}

# ─── SPEED ESTIMATION ──────────────────────────────────────────────────────────
SPEED_CALIB_DISTANCE_M = 10.0
SPEED_CALIB_LINE_1_Y   = 250
SPEED_CALIB_LINE_2_Y   = 450
SPEED_LIMIT_KMPH       = 50

# ─── SIGNAL TIMING ─────────────────────────────────────────────────────────────
MIN_GREEN_SECONDS  = 10
MAX_GREEN_SECONDS  = 60
DEFAULT_GREEN      = 20
YELLOW_SECONDS     = 3
ALL_RED_SECONDS    = 2

DENSITY_THRESHOLDS = {
    "low":    (0,  5),
    "medium": (5,  15),
    "high":   (15, 999),
}

# ─── ANALYTICS & EXPORT ────────────────────────────────────────────────────────
ANALYTICS_INTERVAL_SEC = 60
CSV_OUTPUT_DIR         = "data/logs"
HEATMAP_ALPHA          = 0.4

LOS_THRESHOLDS = {
    "A": (0,   10),
    "B": (10,  20),
    "C": (20,  35),
    "D": (35,  55),
    "E": (55,  80),
    "F": (80,  9999),
}

# ─── DASHBOARD ─────────────────────────────────────────────────────────────────
DASHBOARD_HOST  = "0.0.0.0"
DASHBOARD_PORT  = 5000
DASHBOARD_DEBUG = False