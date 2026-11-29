# Vigilo Admin Interface (`vigilo-admin-interface`)

Central Operational Control Room Dashboard and Camera Calibration Panel built with **React 18**, **Vite 6**, and **Tailwind CSS**.

Part of the **Vigilo** intelligent crowd flow and public safety platform. Pairs directly with [`vigilo-edge-api`](https://github.com/vigilo-hq/vigilo-edge-api) to provide station supervisors, security managers, and transit operators with complete management over registered CCTV feeds, physical spatial coordinates, and cloud synchronization diagnostics.

---

## Architecture and Core Design

The Admin Interface provides a high-efficiency dark-glass operations console designed to manage complex multi-camera CCTV networks across airport terminals, railway stations, and municipal public spaces.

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

---

## Key Features and Capabilities

### 1. Multi-Camera CCTV Matrix Grid
- **Responsive Layout**: Dynamically adapts from single-camera inspection to multi-camera matrix views (1x1, 2x2, 3x3 grid) based on display resolution and active feeds.
- **HUD Overlays**: Displays real-time pedestrian headcount, spatial density index, online/standby status, and current inference frame rate on each video card.
- **Reachability Ping Tester**: Built-in TCP socket ping utility to verify IP camera network reachability and port status before registration.

### 2. Camera Registration and GPS Coordinate Calibration
- **Physical Coordinates Mapping**: Configure physical station coordinates:
  - Floor Level (e.g. *Level 1 - Concourse*, *Platform 2*).
  - Spatial Cartesian coordinates (X, Y in meters relative to station origin).
  - Real-world WGS84 GPS Coordinates (Latitude and Longitude with high precision).
- **Public Visibility Controls**: Granular toggle to approve or restrict feeds from being broadcast to passenger web and mobile devices.
- **Feed Parameter Calibration**: Adjust confidence threshold, IOU threshold, temporal smoothing, and inference stride directly per camera.

### 3. System Health and Cloud Telemetry Inspector
- **Server Health Telemetry**: Live monitoring of edge node CPU utilization, memory allocation, active camera count, and AI pipeline latency.
- **Cloud Sync Inspector**: Dedicated live inspector displaying the exact JSON payloads relayed over the reverse WebSocket tunnel to `vigilo-geo-server`.
- **Surge Warning Ticker**: Centralized alert ticker displaying real-time emergency bottleneck warnings and high-density cluster hulls.

### 4. Granular Remote Controls
- **Power-Saving Standby**: Suspend video decoding and model inference on idle cameras with a single click.
- **Ground Thermal Heatmaps**: Remotely toggle 2D perspective-scaled thermal density accumulation on live streams.
- **Spatial Cluster Hulls**: Toggle crimson convex hull polygons (6+ people) and royal blue huddle boundaries (3-5 people).

---

## Configuration Reference

Configure the target edge API endpoint using environment variables:

| Variable | Default | Description |
|---|---|---|
| `VITE_EDGE_API_URL` | `http://localhost:8000` | Target URL of the local `vigilo-edge-api` service. |

Create a `.env` file in the project root:
```bash
VITE_EDGE_API_URL=http://localhost:8000
```

---

## Getting Started

### Prerequisites
- Node.js 18.x or 20.x+ LTS
- npm or pnpm

### Local Development
```bash
# 1. Clone and navigate to repository
cd vigilo-admin-interface

# 2. Install dependencies
npm install

# 3. Start Vite development server with HMR
npm run dev
```

The admin panel will launch at `http://localhost:5173`.

### Production Build
```bash
# Compile optimized production bundle
npm run build

# Preview production build locally
npm run preview
```

---

Part of the **[Vigilo](https://github.com/vigilo-hq)** ecosystem.
