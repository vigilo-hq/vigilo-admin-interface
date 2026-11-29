<div align="center">

# Vigilo Admin Interface (`vigilo-admin-interface`)

Central Operational Control Room Dashboard and Camera Calibration Panel built with **React 18**, **Vite 6**, and **Tailwind CSS**.

Part of the **Vigilo** intelligent crowd flow and public safety platform. Pairs directly with [`vigilo-edge-api`](https://github.com/vigilo-hq/vigilo-edge-api) to provide station supervisors, security managers, and transit operators with complete management over registered CCTV feeds, physical spatial coordinates, and cloud synchronization diagnostics.

---

## Architecture and Core Design

The Admin Interface provides a high-efficiency dark-glass operations console designed to manage complex multi-camera CCTV networks across airport terminals, railway stations, and municipal public spaces.

</div>

<div align="left">

```
 +-------------------------------------------------------------------------+
 |             vigilo-admin-interface (React 18 + Vite 6)                  |
 |                                                                         |
 |  +---------------------+   +---------------------+   +----------------+ |
 |  | Camera Matrix Grid  |   | Camera Calibration  |   | Telemetry &    | |
 |  | (Multi-Feed View)   |   | (GPS Lat/Lon Modal) |   | Cloud Inspector| |
 |  +---------------------+   +---------------------+   +----------------+ |
 +---------------------------------------|---------------------------------+
                                         | REST / WebSocket APIs
                                         v
                      Vigilo Edge Server (http://localhost:8000)
```

</div>

<div align="center">

---

## Key Features and Capabilities

### Multi-Camera CCTV Matrix Grid
Responsive Layout: Dynamically adapts from single-camera inspection to multi-camera matrix views (1x1, 2x2, 3x3 grid) based on display resolution and active feeds.<br/>
HUD Overlays: Displays real-time pedestrian headcount, spatial density index, online/standby status, and current inference frame rate on each video card.<br/>
Reachability Ping Tester: Built-in TCP socket ping utility to verify IP camera network reachability and port status before registration.

---

### Camera Registration and GPS Coordinate Calibration
Physical Coordinates Mapping: Configure floor level, Cartesian (X, Y) station coordinates, and high-precision WGS84 GPS coordinates (Latitude and Longitude).<br/>
Public Visibility Controls: Granular toggle to approve or restrict feeds from being broadcast to passenger web and mobile devices.<br/>
Feed Parameter Calibration: Adjust confidence threshold, IOU threshold, temporal smoothing, and inference stride directly per camera.

---

### System Health and Cloud Telemetry Inspector
Server Health Telemetry: Live monitoring of edge node CPU utilization, memory allocation, active camera count, and AI pipeline latency.<br/>
Cloud Sync Inspector: Dedicated live inspector displaying the exact JSON payloads relayed over the reverse WebSocket tunnel to `vigilo-geo-server`.<br/>
Surge Warning Ticker: Centralized alert ticker displaying real-time emergency bottleneck warnings and high-density cluster hulls.

---

### Granular Remote Controls
Power-Saving Standby: Suspend video decoding and model inference on idle cameras with a single click.<br/>
Ground Thermal Heatmaps: Remotely toggle 2D perspective-scaled thermal density accumulation on live streams.<br/>
Spatial Cluster Hulls: Toggle crimson convex hull polygons (6+ people) and royal blue huddle boundaries (3-5 people).

---

## Configuration Reference

Configure the target edge API endpoint using environment variables:

| Variable | Default | Description |
| :---: | :---: | :---: |
| `VITE_EDGE_API_URL` | `http://localhost:8000` | Target URL of the local `vigilo-edge-api` service. |

<br/>

Create a `.env` file in the project root:

</div>

<div align="left">

```bash
VITE_EDGE_API_URL=http://localhost:8000
```

</div>

<div align="center">

---

## Getting Started

### Local Development

</div>

<div align="left">

```bash
# 1. Clone and navigate to repository
cd vigilo-admin-interface

# 2. Install dependencies
npm install

# 3. Start Vite development server with HMR
npm run dev
```

</div>

<div align="center">

The admin panel will launch at `http://localhost:5173`.

### Production Build

</div>

<div align="left">

```bash
# Compile optimized production bundle
npm run build

# Preview production build locally
npm run preview
```

</div>

<div align="center">

---

Part of the **[Vigilo](https://github.com/vigilo-hq)** ecosystem.

</div>
