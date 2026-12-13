# Mission Telemetry Dashboard
![Live telemetry with out-of-limit values flagged in red](docs/demo.gif)
A minimal dashboard: a FastAPI backend simulates spacecraft telemetry, and a
React + TypeScript frontend polls it every second and flags out-of-limit values in red.

```
backend/   FastAPI app: GET /telemetry
frontend/  Vite + React + TS: table, usePolling hook, editable limits
```

## Run it

Requires Python 3.10+ and Node 20+. Use two terminals.

**Backend** (http://localhost:8000):

```sh
cd backend
python3 -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
uvicorn main:app --reload
```

Check it with `curl localhost:8000/telemetry` or open http://localhost:8000/docs.

**Frontend** (http://localhost:5173):

```sh
cd frontend
npm install
npm run dev
```

To point the frontend at a different backend, set `VITE_API_URL`
(e.g. `VITE_API_URL=http://192.168.1.10:8000 npm run dev`). If you change the
frontend's origin, add it to `allow_origins` in `backend/main.py`.

## Telemetry

`GET /telemetry` returns:

```json
{"battery_pct": 86.9, "temp_c": 22.4, "roll_deg": -1.3, "pitch_deg": 2.1, "yaw_deg": 14.5, "link_ok": true}
```

Each request advances the simulation one step: battery slowly drains, temperature,
roll and pitch drift randomly around a nominal value, yaw spins slowly, and the
link drops out now and then. The state is in memory, so restarting the backend resets it.

## Limits

Default limits live in `frontend/src/limits.ts`. They can also be edited live in
the table's Min/Max columns (edits are not saved across reloads). A value outside
`[min, max]` turns red; the link turns red when `link_ok` is false.

## How it was built

Built with Claude Code as an agentic coding exercise. I reviewed every file and checked that:
- the typed `Telemetry` interface matches the backend's JSON,
- the `usePolling` hook chains `setTimeout` (no overlapping requests) and, on unmount, aborts the in-flight fetch and clears the pending timer,
- CORS allows only the frontend's origin,
- a value exactly at a limit counts as in range (only values outside `[min, max]` turn red).

## Known Limitations

- Telemetry is simulated; the backend keeps its state in memory, so a restart resets it.
- The frontend polls over HTTP once per second instead of receiving a stream.
- Only the latest value is shown; there is no history or plotting.
- Limit edits in the table are not saved across reloads.