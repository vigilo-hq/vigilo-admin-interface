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

## End-to-End System Data Flow Diagram (DFD)

</div>

<div align="left">

```mermaid
flowchart LR
    CAM["CCTV / RTSP / IP Cameras"]
    OP["Station Control Room Operator"]
    USER["Pedestrian / Passenger"]

    subgraph EDGE["vigilo-edge-api (On-Premise LAN)"]
        P1(["1.0 Video Ingestion & AI Pipeline\nYOLO26m + Conflux RF + Clustering"])
        D1[("D1: camera_registry.json\nCamera Config, lat/lon, is_public")]
        P2(["2.0 Edge REST & MJPEG API\nFastAPI :8000"])
        P3(["3.0 Reverse Outbound WS Bridge\nEdgeCloudBridge"])
    end

    subgraph ADMIN["vigilo-admin-interface (React 18 + Vite 6)"]
        P4(["4.0 Control Room Console\nMatrix Grid, GPS Calibration & Diagnostics"])
    end

    subgraph GEO["vigilo-geo-server (Cloud Coordinator)"]
        P5(["5.0 Edge WebSocket Gateway\nWS /ws/edge + Bearer Auth"])
        D2[("D2: GeoRegistryStore\nIn-Memory / Redis GEO Index")]
        D3[("D3: Annotated Frame Buffer\nLatest JPEG per cam_id")]
        P6(["6.0 Geofence Router & Token Gate\n500m Radius, 15m Hysteresis, HMAC"])
        P7(["7.0 Proximity Stream Relay & Reaper\n30s Idle Timeout / 5s Sweep"])
    end

    subgraph WEB["vigilo-user-interface (Next.js 16)"]
        P8(["8.0 Web Geolocation & Dashboard\nusePassengerLocation + useNearestCamera"])
    end

    subgraph APP["vigilo-user-app (Android Compose)"]
        P9(["9.0 Android GPS, Radar & Skia Player\nPassengerLocationProvider + VigiloApiClient"])
    end

    CAM -->|"Raw Video Frames"| P1
    D1 -->|"Camera Config & Visibility"| P1
    P1 -->|"Annotated Frames & Crowd Metrics"| P2
    P1 -->|"Latest Frames & 1Hz Telemetry"| P3
    P2 -->|"Persist Camera Config & lat/lon"| D1
    D1 -->|"Registered Camera Metadata"| P2

    OP -->|"Register Cam, Calibrate GPS, Toggle Power/Public"| P4
    P4 -->|"REST CRUD, Toggle, Ping & Diagnostics"| P2
    P2 -->|"Local MJPEG Feeds, Stats & Cloud WS Payloads"| P4
    P4 -->|"Multi-Cam Grid, Surge Ticker & Health"| OP

    P3 -->|"register_node, telemetry_batch, camera_updated, video_frame"| P5
    P5 -->|"start_stream / stop_stream"| P3
    P5 -->|"Upsert Camera State & Geo Index"| D2
    P5 -->|"Store Decoded JPEG Frames"| D3

    D2 -->|"Eligible Nearby Cameras"| P6
    P6 -->|"Mark stream_requested & Heartbeat"| D2
    P6 -->|"Trigger start_stream on Match"| P5
    P7 -->|"Verify Geofence/Token & Touch Heartbeat"| D2
    D3 -->|"Fresh JPEG Bytes"| P7
    P7 -->|"Idle Timeout Triggers stop_stream"| P5

    USER -->|"Browser GPS (watchPosition)"| P8
    P8 -->|"GET /api/geo/cameras & /nearest-camera (lat, lon, radius_m)"| P6
    P6 -->|"Nearby Cameras, Telemetry & 60s stream_token"| P8
    P8 -->|"GET /stream & POST /heartbeat (lat, lon, token)"| P7
    P7 -->|"Proximity-Verified MJPEG (or 403 Denied)"| P8
    P8 -->|"Live Video, Surge Meter / Out-of-Range Shield"| USER

    USER -->|"Android GPS / Network Location"| P9
    P9 -->|"GET /api/cameras & /nearest-camera (lat, lon, radius_m)"| P6
    P6 -->|"Nearby Cameras, Distance & 60s stream_token"| P9
    P9 -->|"GET /stream & POST /heartbeat (lat, lon, token)"| P7
    P7 -->|"Proximity-Verified MJPEG (or 403 Denied)"| P9
    P9 -->|"Hardware Canvas Feed, Navigator & Directory"| USER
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
