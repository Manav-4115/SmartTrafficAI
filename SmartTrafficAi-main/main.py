"""
main.py — SmartTrafficAI Entry Point
======================================
Combines:
  • YOLOv8 detection + tracking  (from FYP-ITMS)
  • Speed estimation + LOS KPIs  (from SimJam ComputerVision)
  • Adaptive signal control       (enhanced FYP-ITMS logic)
  • Emergency preemption          (new)
  • Real-time web dashboard       (new)
  • CSV export for planning       (from SimJam)

Usage:
  python main.py                  # full system
  python main.py --mode analytics # detection + analytics, no signal control
  python main.py --mode dashboard # only show dashboard (needs another instance running)
  python main.py --heatmap        # enable heatmap overlay (slower)
  python main.py --no-dashboard   # disable web dashboard
"""

import argparse
import sys
import time
import random
import threading
import cv2
import uvicorn

import config
from core.detector                     import VehicleDetector
from core.speed_estimator              import SpeedEstimator
from core.zone_manager                 import ZoneManager
from signal_control.signal_controller  import SignalController
from signal_control.emergency_handler  import EmergencyHandler
from analytics.kpi_calculator          import KPICalculator
from analytics.csv_exporter            import CSVExporter
from analytics.heatmap                 import HeatmapOverlay
from utils.visualizer                  import (draw_signal_hud, draw_speed_lines,
                                               draw_fps, draw_violation_alert)
from utils.logger                      import log
from fastapi import FastAPI

app = FastAPI()


# ─────────────────────────────────────────────────────────────────────────────
def parse_args():
    p = argparse.ArgumentParser(description="SmartTrafficAI")
    p.add_argument("--mode",         default="full",
                   choices=["full", "analytics", "dashboard"])
    p.add_argument("--heatmap",      action="store_true",
                   help="Enable heatmap overlay (CPU-intensive)")
    p.add_argument("--no-dashboard", action="store_true",
                   help="Disable web dashboard")
    p.add_argument("--source",       default=None,
                   help="Override VIDEO_SOURCE from config")
    p.add_argument("--api",          action="store_true",
                   help="Run FastAPI server instead of the main loop")  # FIX 3
    return p.parse_args()


# ─────────────────────────────────────────────────────────────────────────────
# FIX 2: replaced the frame_count % 50 placeholder with real YOLO inference
# ✅ LOAD MODEL ONLY ONCE
detector = VehicleDetector()
zone_mgr = ZoneManager()
def get_prediction_from_video():
    cap = cv2.VideoCapture(config.VIDEO_SOURCE)

    if not cap.isOpened():
        return {"vehicles": 0, "congestion": "NONE", "avgWait": 0}

    cap.set(cv2.CAP_PROP_POS_FRAMES, 0)

    from core.zone_manager import ZoneManager
    zone_mgr = ZoneManager()

    frame_count = 0

    while frame_count < 300:
        ret, frame = cap.read()
        if not ret:
            break

        frame = cv2.resize(frame, (config.FRAME_WIDTH, config.FRAME_HEIGHT))

        detections = detector.detect(frame)
        zone_mgr.update(detections)

        frame_count += 1

    cap.release()

    total_vehicles = sum(zone_mgr.cumulative_counts.values())

    congestion = "HIGH" if total_vehicles >= 50 else "MEDIUM" if total_vehicles >= 20 else "LOW"

    return {
        "vehicles": total_vehicles,
        "congestion": congestion,
        "avgWait": int(total_vehicles * 0.5),
        "lanes": zone_mgr.cumulative_counts
    }
# ── FastAPI routes ────────────────────────────────────────────────────────────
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


# ─────────────────────────────────────────────────────────────────────────────
def run_full(args):
    source = args.source if args.source else config.VIDEO_SOURCE

    # ── Open video ───────────────────────────────────────────────────────────
    cap = cv2.VideoCapture(source)
    if not cap.isOpened():
        log("Main", f"Cannot open source: {source}", "ERR")
        sys.exit(1)

    cap.set(cv2.CAP_PROP_FRAME_WIDTH,  config.FRAME_WIDTH)
    cap.set(cv2.CAP_PROP_FRAME_HEIGHT, config.FRAME_HEIGHT)
    actual_fps = cap.get(cv2.CAP_PROP_FPS) or config.FPS_TARGET
    log("Main", f"Source opened. FPS={actual_fps:.1f}", "OK")

    # ── Initialise modules ────────────────────────────────────────────────────
    detector  = VehicleDetector()
    speed_est = SpeedEstimator(fps=actual_fps)
    zone_mgr  = ZoneManager()
    kpi_calc  = KPICalculator(list(config.LANE_ZONES.keys()))
    csv_exp   = CSVExporter()
    heatmap   = HeatmapOverlay((config.FRAME_HEIGHT, config.FRAME_WIDTH)) if args.heatmap else None

    # Signal controller (only in 'full' mode)
    signal_ctrl   = None
    emerg_handler = None
    if args.mode == "full":
        signal_ctrl = SignalController(list(config.LANE_ZONES.keys()))
        signal_ctrl.start()
        emerg_handler = EmergencyHandler(zone_mgr, speed_est)
        log("Main", "Signal controller started", "OK")

    # ── Dashboard ─────────────────────────────────────────────────────────────
    # FIX 5: import dashboard eagerly so failures surface immediately,
    # not silently swallowed by the no-op lambda.
    push_update = lambda d: None   # no-op default
    if not args.no_dashboard and args.mode != "analytics":
        try:
            from dashboard.app import run_dashboard, push_update as _push
            push_update = _push
            t = threading.Thread(target=run_dashboard, daemon=True)
            t.start()
            log("Main", f"Dashboard → http://localhost:{config.DASHBOARD_PORT}", "OK")
        except ImportError as e:
            log("Main", f"Dashboard unavailable ({e}), continuing without it.", "WARN")

    # ── State ─────────────────────────────────────────────────────────────────
    frame_count          = 0
    fps_counter          = 0
    fps_time             = time.time()
    current_fps          = 0.0
    last_kpi_time        = time.time()
    violations_today     = 0
    last_violation_frame = -999
    violation_tid        = None
    violation_spd        = 0.0
    latest_kpis          = {}   # FIX 1: declared OUTSIDE the loop so it persists

    log("Main", "Processing started. Press Q to quit.", "OK")
    log("Main", f"CSV → {csv_exp.summary_path}", "INFO")

    # ── Main loop ─────────────────────────────────────────────────────────────
    while True:
        ret, frame = cap.read()
        if not ret:
            log("Main", "End of stream or read error.", "WARN")
            break

        frame_count += 1
        fps_counter += 1

        # Detection & Tracking
        detections = detector.detect(frame)

        # Speed Estimation
        speed_map = speed_est.update(detections)

        # Zone Occupancy
        occupancy = zone_mgr.update(detections)

        # Signal Adaptive Update
        signal_states = {}
        green_times   = {}
        if signal_ctrl:
            signal_ctrl.update_density(occupancy)
            signal_states = signal_ctrl.get_states()
            green_times   = signal_ctrl.get_green_times()

            # Emergency preemption
            if emerg_handler:
                emerg_lane = emerg_handler.check(detections)
                if emerg_lane:
                    signal_ctrl.trigger_emergency(emerg_lane)

        # Speed violations
        for tid, spd in speed_map.items():
            if spd > config.SPEED_LIMIT_KMPH:
                cls_name = next((d.class_name for d in detections if d.track_id == tid), "vehicle")
                zone     = next(iter(occupancy.keys()), "Unknown")
                csv_exp.export_violation(tid, zone, spd, cls_name)
                violations_today     += 1
                last_violation_frame  = frame_count
                violation_tid         = tid
                violation_spd         = spd

        # KPI Snapshot — latest_kpis persists across frames (FIX 1)
        now = time.time()
        if now - last_kpi_time >= config.ANALYTICS_INTERVAL_SEC:
            last_kpi_time = now
            latest_kpis = kpi_calc.compute_snapshot(
                zone_occupancy     = occupancy,
                cumulative_counts  = zone_mgr.cumulative_counts,
                signal_green_times = green_times or {l: config.DEFAULT_GREEN
                                                     for l in config.LANE_ZONES},
            )
            csv_exp.export_snapshot(latest_kpis)

        # FIX 4: snapshot elapsed time once so both the fps value and the
        # reset use the exact same interval.
        elapsed = time.time() - fps_time
        if elapsed >= 1.0:
            current_fps = fps_counter / elapsed
            fps_counter = 0
            fps_time    = time.time()

        # Dashboard push (every 5 frames)
        if frame_count % 5 == 0:
            push_update({
                "signal_states":    signal_states,
                "green_times":      green_times,
                "zone_occupancy":   occupancy,
                "speed_map":        {str(k): v for k, v in speed_map.items()},
                "latest_kpis":      latest_kpis,
                "cumulative":       zone_mgr.cumulative_counts,
                "fps":              round(current_fps, 1),
                "frame_count":      frame_count,
                "violations_today": violations_today,
            })

        # Draw
        if heatmap:
            heatmap.update(detections)
            frame = heatmap.render(frame)

        frame = zone_mgr.draw_zones(frame, signal_states)
        frame = detector.draw(frame, detections, speed_map)
        draw_speed_lines(frame)

        if signal_states:
            draw_signal_hud(frame, signal_states)

        draw_fps(frame, current_fps)

        if frame_count - last_violation_frame < 60 and violation_tid is not None:
            draw_violation_alert(frame, violation_tid, violation_spd)

        # Skip GUI in analytics mode
        if args.mode != "analytics":
            cv2.imshow("SmartTrafficAI", frame)
            if cv2.waitKey(1) & 0xFF == ord("q"):
                log("Main", "User quit.", "INFO")
                break

    # ── Cleanup ───────────────────────────────────────────────────────────────
    cap.release()
    cv2.destroyAllWindows()
    if signal_ctrl:
        signal_ctrl.stop()
    log("Main", f"Done. Reports saved to: {config.CSV_OUTPUT_DIR}", "OK")


# ─────────────────────────────────────────────────────────────────────────────
if __name__ == "__main__":
    args = parse_args()

    if args.mode == "dashboard":
        from dashboard.app import run_dashboard
        log("Main", f"Dashboard only → http://localhost:{config.DASHBOARD_PORT}", "OK")
        run_dashboard()
    elif args.api:
        # FIX 3: --api flag starts the FastAPI server via uvicorn
        log("Main", "Starting FastAPI server on port 8000", "OK")
        uvicorn.run(app, host="0.0.0.0", port=8000)
    else:
        run_full(args)