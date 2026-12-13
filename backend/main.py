"""Simulated spacecraft telemetry API."""
import random

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI(title="Mission Telemetry")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_methods=["GET"],
    allow_headers=["*"],
)

# Simulator state, mutated on every request. The handler is async, so it runs
# on the single event-loop thread and needs no lock.
state = {"battery_pct": 87.0, "temp_c": 22.0, "roll_deg": 0.0, "pitch_deg": 0.0, "yaw_deg": 0.0, "link_ok": True}


def revert(value: float, target: float, sigma: float, k: float = 0.05) -> float:
    """Random walk pulled back towards `target`, so values wander but stay plausible."""
    return value + k * (target - value) + random.gauss(0, sigma)


def step() -> None:
    s = state
    s["battery_pct"] = min(100.0, max(0.0, s["battery_pct"] - 0.02 + random.gauss(0, 0.1)))
    s["temp_c"] = revert(s["temp_c"], 22.0, 0.6)
    s["roll_deg"] = revert(s["roll_deg"], 0.0, 2.0)
    s["pitch_deg"] = revert(s["pitch_deg"], 0.0, 2.0)
    s["yaw_deg"] = (s["yaw_deg"] + 0.5 + random.gauss(0, 1.0) + 180) % 360 - 180  # slow spin, wrapped
    # Link drops ~3% of ticks and recovers ~30% of ticks once down.
    s["link_ok"] = random.random() > 0.03 if s["link_ok"] else random.random() < 0.3


@app.get("/telemetry")
async def telemetry() -> dict:
    step()
    return {k: round(v, 2) if isinstance(v, float) else v for k, v in state.items()}
